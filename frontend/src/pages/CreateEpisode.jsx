import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';

const DEFAULT_DISCUSSION_COUNT = 5;

const buildDefaultAgenda = (discussionCount) => {
  const discussions = Array.from({ length: discussionCount }, (_, i) => ({
    kind: 'discussion',
    label: `Discussion ${i + 1}`,
    value: '',
    durationSeconds: 120
  }));

  return [
    { kind: 'welcome', label: 'Welcome Message', value: '', durationSeconds: 120 },
    { kind: 'ice-breaker', label: 'Ice Breaker', value: '', durationSeconds: 120 },
    { kind: 'show-topic', label: 'Show Topic', value: '', durationSeconds: 120 },
    ...discussions,
    { kind: 'conclusion', label: 'Conclusion - Final Thoughts', value: '', durationSeconds: 120 },
    { kind: 'ending', label: 'Ending', value: '', durationSeconds: 120 }
  ];
};

const extractTopics = (section) => {
  if (!section) return [];
  const segmentKeys = Object.keys(section).sort();
  const topics = [];

  segmentKeys.forEach(key => {
    const segment = section[key];
    if (segment?.topics?.length) {
        segment.topics.forEach(topic => {
          if (typeof topic === 'string') {
            topics.push({ text: topic, durationSeconds: 120 });
            return;
          }
          topics.push({
            text: topic?.text || '',
            durationSeconds: Number(topic?.durationSeconds ?? topic?.duration ?? 120)
          });
        });
      }
    });

    return topics;
};

const buildAgendaFromEpisode = (episode, fallbackDiscussionCount) => {
  const introTopics = extractTopics(episode.intro);
  const discussionTopics = extractTopics(episode.mainContent);
  const outroTopics = extractTopics(episode.outro);
  const discussions = discussionTopics.length > 0
    ? discussionTopics
    : Array.from({ length: fallbackDiscussionCount }, () => ({ text: '', durationSeconds: 120 }));

  const agenda = buildDefaultAgenda(discussions.length);
  const setValue = (kind, value, durationSeconds) => {
    const item = agenda.find(entry => entry.kind === kind);
    if (item) {
      item.value = value || '';
      item.durationSeconds = Number(durationSeconds ?? item.durationSeconds ?? 120);
    }
  };

  setValue('welcome', introTopics[0]?.text, introTopics[0]?.durationSeconds);
  setValue('ice-breaker', introTopics[1]?.text, introTopics[1]?.durationSeconds);
  setValue('show-topic', introTopics[2]?.text, introTopics[2]?.durationSeconds);
  discussions.forEach((entry, index) => {
    const item = agenda.find(entry => entry.kind === 'discussion' && entry.label === `Discussion ${index + 1}`);
    if (item) {
      item.value = entry?.text || '';
      item.durationSeconds = Number(entry?.durationSeconds ?? item.durationSeconds ?? 120);
    }
  });
  setValue('conclusion', outroTopics[0]?.text, outroTopics[0]?.durationSeconds);
  setValue('ending', outroTopics[1]?.text, outroTopics[1]?.durationSeconds);

  return agenda;
};

const CreateEpisode = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    metadata: {
      episodeTitle: '',
      episodeNumber: '',
      date: new Date().toISOString().split('T')[0]
    }
  });
  const [agendaItems, setAgendaItems] = useState(() => buildDefaultAgenda(DEFAULT_DISCUSSION_COUNT));

  useEffect(() => {
    if (id) loadEpisode();
  }, [id]);

  const loadEpisode = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/episodes/${id}`);
      setFormData(prev => ({
        ...prev,
        metadata: data.data.metadata || prev.metadata
      }));
      setAgendaItems(buildAgendaFromEpisode(data.data, DEFAULT_DISCUSSION_COUNT));
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to load episode';
      setError(errorMessage);
      console.error('Error loading episode:', err);
    } finally {
      setLoading(false);
    }
  };

  const buildSegment = (topics) => ({
    name: '',
    topics: topics.map(topic => ({
      text: topic?.text || '',
      host: '',
      durationSeconds: Number(topic?.durationSeconds ?? 120)
    })),
    transition: ''
  });

  const buildEpisodePayload = () => {
    const getItem = (kind) => agendaItems.find(item => item.kind === kind);
    const getTopic = (kind) => {
      const item = getItem(kind);
      return {
        text: item?.value || '',
        durationSeconds: Number(item?.durationSeconds ?? 120)
      };
    };
    const discussionValues = agendaItems
      .filter(item => item.kind === 'discussion')
      .map(item => ({
        text: item.value || '',
        durationSeconds: Number(item.durationSeconds ?? 120)
      }));

    return {
      metadata: formData.metadata,
      intro: {
        segment01: buildSegment([
          getTopic('welcome'),
          getTopic('ice-breaker'),
          getTopic('show-topic')
        ])
      },
      mainContent: {
        segment01: buildSegment(discussionValues)
      },
      outro: {
        segment01: buildSegment([
          getTopic('conclusion'),
          getTopic('ending')
        ])
      }
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = buildEpisodePayload();
      if (id) {
        await api.put(`/episodes/${id}`, payload);
      } else {
        await api.post('/episodes', payload);
      }
      navigate('/episodes');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save episode');
    } finally {
      setLoading(false);
    }
  };

  const addDiscussion = () => {
    setAgendaItems(prev => {
      const count = prev.filter(item => item.kind === 'discussion').length;
      const nextItem = {
        kind: 'discussion',
        label: `Discussion ${count + 1}`,
        value: '',
        durationSeconds: 120
      };
      const insertIndex = prev.findIndex(item => item.kind === 'conclusion');
      if (insertIndex === -1) {
        return [...prev, nextItem];
      }
      return [...prev.slice(0, insertIndex), nextItem, ...prev.slice(insertIndex)];
    });
  };

  const updateAgendaItem = (index, value) => {
    setAgendaItems(prev => {
      const next = [...prev];
      next[index] = { ...next[index], value };
      return next;
    });
  };

  const updateAgendaDuration = (index, minutesValue) => {
    const minutes = Number(minutesValue);
    const seconds = Number.isFinite(minutes) ? Math.max(0, Math.round(minutes * 60)) : 0;
    setAgendaItems(prev => {
      const next = [...prev];
      next[index] = { ...next[index], durationSeconds: seconds };
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-bg-primary py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">
          {id ? 'Edit Episode' : 'Create Episode'}
        </h1>

        {error && (
          <div className="bg-red-900 border border-red-700 p-4 rounded mb-4">
            <p className="font-bold mb-2">Error</p>
            <p>{error}</p>
            {id && (
              <button
                onClick={loadEpisode}
                className="btn btn-secondary mt-3"
                disabled={loading}
              >
                {loading ? 'Retrying...' : 'Retry Loading Episode'}
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Metadata</h2>
            <div className="space-y-4">
              <div>
                <label className="block mb-2">Episode Title</label>
                <input
                  type="text"
                  className="input"
                  value={formData.metadata.episodeTitle}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    metadata: { ...prev.metadata, episodeTitle: e.target.value }
                  }))}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2">Episode Number</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.metadata.episodeNumber}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      metadata: { ...prev.metadata, episodeNumber: e.target.value }
                    }))}
                    required
                  />
                </div>
                <div>
                  <label className="block mb-2">Date</label>
                  <input
                    type="date"
                    className="input"
                    value={formData.metadata.date}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      metadata: { ...prev.metadata, date: e.target.value }
                    }))}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Run of Show</h2>
              <button
                type="button"
                onClick={addDiscussion}
                className="btn btn-secondary"
              >
                + Add Discussion
              </button>
            </div>
            <div className="space-y-4">
              {agendaItems.map((item, index) => (
                <div key={`${item.kind}-${item.label}`} className="space-y-2">
                  <label className="block text-sm text-gray-300">{item.label}</label>
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_160px] gap-3">
                    <textarea
                      className="input h-20"
                      placeholder={item.label}
                      value={item.value}
                      onChange={(e) => updateAgendaItem(index, e.target.value)}
                    />
                    <div>
                      <label className="block text-xs text-gray-400 mb-2">Minutes</label>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        className="input"
                        value={Number.isFinite(item.durationSeconds) ? item.durationSeconds / 60 : 0}
                        onChange={(e) => updateAgendaDuration(index, e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Episode'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/episodes')}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEpisode;

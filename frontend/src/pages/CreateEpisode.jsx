import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';

const CreateEpisode = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hosts, setHosts] = useState(['Phillip', 'Drew', 'Orson']); // Default hosts

  const [formData, setFormData] = useState({
    metadata: {
      episodeTitle: '',
      episodeNumber: '',
      date: new Date().toISOString().split('T')[0]
    },
    intro: {},
    mainContent: {},
    outro: {}
  });

  useEffect(() => {
    if (id) loadEpisode();
  }, [id]);

  const loadEpisode = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/episodes/${id}`);
      // Convert old format to new format if needed
      const convertedData = convertLegacyFormat(data.data);
      setFormData(convertedData);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to load episode';
      setError(errorMessage);
      console.error('Error loading episode:', err);
      // Don't crash the app - let the user try again or go back
    } finally {
      setLoading(false);
    }
  };

  // Convert legacy format (topics as strings) to new format (topics as objects)
  const convertLegacyFormat = (data) => {
    const converted = { ...data };
    ['intro', 'mainContent', 'outro'].forEach(section => {
      if (converted[section]) {
        Object.keys(converted[section]).forEach(segmentKey => {
          const segment = converted[section][segmentKey];
          if (segment.topics && segment.topics.length > 0 && typeof segment.topics[0] === 'string') {
            segment.topics = segment.topics.map(topic => ({ text: topic, host: '' }));
          }
          if (!segment.name) {
            segment.name = segmentKey;
          }
        });
      }
    });
    return converted;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (id) {
        await api.put(`/episodes/${id}`, formData);
      } else {
        await api.post('/episodes', formData);
      }
      navigate('/episodes');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save episode');
    } finally {
      setLoading(false);
    }
  };

  const addSegment = (section) => {
    const segmentKeys = Object.keys(formData[section]);
    const nextNum = segmentKeys.length + 1;
    const newKey = `segment${String(nextNum).padStart(2, '0')}`;

    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [newKey]: {
          name: '',
          topics: [{ text: '', host: '' }],
          transition: ''
        }
      }
    }));
  };

  const removeSegment = (section, segmentKey) => {
    setFormData(prev => {
      const newSection = { ...prev[section] };
      delete newSection[segmentKey];
      return {
        ...prev,
        [section]: newSection
      };
    });
  };

  const updateSegmentName = (section, segmentKey, name) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [segmentKey]: {
          ...prev[section][segmentKey],
          name
        }
      }
    }));
  };

  const updateSegmentTransition = (section, segmentKey, transition) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [segmentKey]: {
          ...prev[section][segmentKey],
          transition
        }
      }
    }));
  };

  const addTopic = (section, segmentKey) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [segmentKey]: {
          ...prev[section][segmentKey],
          topics: [...prev[section][segmentKey].topics, { text: '', host: '' }]
        }
      }
    }));
  };

  const removeTopic = (section, segmentKey, topicIndex) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [segmentKey]: {
          ...prev[section][segmentKey],
          topics: prev[section][segmentKey].topics.filter((_, i) => i !== topicIndex)
        }
      }
    }));
  };

  const updateTopic = (section, segmentKey, topicIndex, field, value) => {
    setFormData(prev => {
      const newTopics = [...prev[section][segmentKey].topics];
      newTopics[topicIndex] = { ...newTopics[topicIndex], [field]: value };
      return {
        ...prev,
        [section]: {
          ...prev[section],
          [segmentKey]: {
            ...prev[section][segmentKey],
            topics: newTopics
          }
        }
      };
    });
  };

  const renderSection = (sectionName, sectionLabel) => {
    const section = formData[sectionName];
    const segmentKeys = Object.keys(section);

    return (
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{sectionLabel}</h2>
          <button
            type="button"
            onClick={() => addSegment(sectionName)}
            className="btn btn-secondary"
          >
            + Add Segment
          </button>
        </div>

        {segmentKeys.length === 0 ? (
          <p className="text-gray-400 text-center py-4">
            No segments yet. Click "Add Segment" to create one.
          </p>
        ) : (
          <div className="space-y-6">
            {segmentKeys.map(segmentKey => (
              <div key={segmentKey} className="border border-gray-700 rounded p-4">
                <div className="flex justify-between items-center mb-4">
                  <input
                    type="text"
                    className="input flex-1 mr-4"
                    placeholder="Segment Name (e.g., Opening, Main Discussion)"
                    value={section[segmentKey].name}
                    onChange={(e) => updateSegmentName(sectionName, segmentKey, e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeSegment(sectionName, segmentKey)}
                    className="btn btn-danger"
                  >
                    Remove Segment
                  </button>
                </div>

                <div className="space-y-3 mb-4">
                  {section[segmentKey].topics.map((topic, topicIndex) => (
                    <div key={topicIndex} className="flex gap-2">
                      <input
                        type="text"
                        className="input flex-1"
                        placeholder={`Topic ${topicIndex + 1}`}
                        value={topic.text}
                        onChange={(e) => updateTopic(sectionName, segmentKey, topicIndex, 'text', e.target.value)}
                      />
                      <select
                        className="input w-40"
                        value={topic.host}
                        onChange={(e) => updateTopic(sectionName, segmentKey, topicIndex, 'host', e.target.value)}
                      >
                        <option value="">No Host</option>
                        {hosts.map(host => (
                          <option key={host} value={host}>{host}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => removeTopic(sectionName, segmentKey, topicIndex)}
                        className="btn btn-danger"
                        disabled={section[segmentKey].topics.length === 1}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => addTopic(sectionName, segmentKey)}
                  className="btn btn-secondary mb-4"
                >
                  + Add Topic
                </button>

                <textarea
                  className="input h-20"
                  placeholder="Transition text..."
                  value={section[segmentKey].transition}
                  onChange={(e) => updateSegmentTransition(sectionName, segmentKey, e.target.value)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    );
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

          {renderSection('intro', 'Intro')}
          {renderSection('mainContent', 'Main Content')}
          {renderSection('outro', 'Outro')}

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

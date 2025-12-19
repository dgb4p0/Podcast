import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';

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
    },
    intro: {
      segment01: {
        topics: [''],
        transition: ''
      }
    },
    mainContent: {},
    outro: {}
  });

  useEffect(() => {
    if (id) loadEpisode();
  }, [id]);

  const loadEpisode = async () => {
    try {
      const { data } = await api.get(`/episodes/${id}`);
      setFormData(data.data);
    } catch (err) {
      setError('Failed to load episode');
    }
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

  const addTopic = (section, segment) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [segment]: {
          ...prev[section][segment],
          topics: [...(prev[section][segment]?.topics || []), '']
        }
      }
    }));
  };

  const updateTopic = (section, segment, index, value) => {
    const newTopics = [...formData[section][segment].topics];
    newTopics[index] = value;
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [segment]: {
          ...prev[section][segment],
          topics: newTopics
        }
      }
    }));
  };

  return (
    <div className="min-h-screen bg-bg-primary py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">
          {id ? 'Edit Episode' : 'Create Episode'}
        </h1>

        {error && <div className="bg-red-900 p-4 rounded mb-4">{error}</div>}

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
            <h2 className="text-xl font-bold mb-4">Intro</h2>
            <div className="space-y-4">
              {formData.intro.segment01.topics.map((topic, index) => (
                <input
                  key={index}
                  type="text"
                  className="input"
                  placeholder={`Topic ${index + 1}`}
                  value={topic}
                  onChange={(e) => updateTopic('intro', 'segment01', index, e.target.value)}
                />
              ))}
              <button
                type="button"
                onClick={() => addTopic('intro', 'segment01')}
                className="btn btn-secondary"
              >
                + Add Topic
              </button>
              <textarea
                className="input h-24"
                placeholder="Transition text..."
                value={formData.intro.segment01.transition}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  intro: {
                    segment01: {
                      ...prev.intro.segment01,
                      transition: e.target.value
                    }
                  }
                }))}
              />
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

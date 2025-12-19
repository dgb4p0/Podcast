import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const EditEpisodeList = () => {
  const navigate = useNavigate();
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEpisodes();
  }, []);

  const loadEpisodes = async () => {
    try {
      const { data } = await api.get('/episodes');
      setEpisodes(data.data.episodes);
    } catch (err) {
      console.error('Failed to load episodes');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this episode?')) return;

    try {
      await api.delete(`/episodes/${id}`);
      loadEpisodes();
    } catch (err) {
      alert('Failed to delete episode');
    }
  };

  const handleExport = async (id) => {
    try {
      const response = await api.get(`/episodes/${id}/export`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `episode-${id}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to export episode');
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-bg-primary py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Episode Rundowns</h1>
          <div className="flex gap-4">
            <button onClick={() => navigate('/create-episode')} className="btn btn-primary">
              + Create New
            </button>
            <button onClick={() => navigate('/')} className="btn btn-secondary">
              Back to Dashboard
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {episodes.map((episode) => (
            <div key={episode.id} className="card flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">
                  Episode #{episode.episode_number}: {episode.episode_title}
                </h3>
                <p className="text-gray-400">Date: {new Date(episode.episode_date).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/edit-episode/${episode.id}`)}
                  className="btn btn-primary"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleExport(episode.id)}
                  className="btn btn-secondary"
                >
                  Export
                </button>
                <button
                  onClick={() => handleDelete(episode.id)}
                  className="btn btn-danger"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}

          {episodes.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              No episodes found. Create your first episode!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditEpisodeList;

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';
import api from '../utils/api';

const EditEpisodeList = () => {
  const navigate = useNavigate();
  const { error: showError, success } = useNotification();
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadEpisodes();
  }, []);

  const loadEpisodes = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/episodes');
      setEpisodes(data.data.episodes);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to load episodes';
      setError(errorMessage);
      console.error('Failed to load episodes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this episode?')) return;

    try {
      await api.delete(`/episodes/${id}`);
      success('Episode deleted successfully');
      loadEpisodes();
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to delete episode';
      showError(errorMessage);
      console.error('Delete error:', err);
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
      success('Episode exported successfully');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to export episode';
      showError(errorMessage);
      console.error('Export error:', err);
    }
  };

  const formatDuration = (seconds) => {
    const totalSeconds = Number(seconds);
    if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '';
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const addSection = (lines, title, section) => {
    if (!section || Object.keys(section).length === 0) return;
    lines.push('');
    lines.push(title);
    lines.push('-'.repeat(title.length));
    Object.keys(section).forEach((key) => {
      const segment = section[key] || {};
      const segmentName = (segment.name || key || 'Segment').toString().trim();
      lines.push('');
      lines.push(`Segment: ${segmentName}`);
      const topics = Array.isArray(segment.topics) ? segment.topics : [];
      if (topics.length === 0) {
        lines.push('  (no topics)');
      } else {
        topics.forEach((topic, idx) => {
          if (typeof topic === 'string') {
            const text = topic.trim();
            if (text) lines.push(`  ${idx + 1}. ${text}`);
            return;
          }
          const text = (topic?.text || '').toString().trim();
          if (!text) return;
          const parts = [];
          const host = (topic?.host || '').toString().trim();
          if (host) parts.push(`Host: ${host}`);
          const duration = formatDuration(topic?.durationSeconds ?? topic?.duration);
          if (duration) parts.push(`Time: ${duration}`);
          const meta = parts.length ? ` (${parts.join(', ')})` : '';
          lines.push(`  ${idx + 1}. ${text}${meta}`);
        });
      }
      const transition = (segment.transition || '').toString().trim();
      if (transition) {
        lines.push(`  Transition: ${transition}`);
      }
    });
  };

  const handleExportReadable = async (id) => {
    try {
      const { data } = await api.get(`/episodes/${id}`);
      const episode = data.data;
      const title = (episode?.metadata?.episodeTitle || 'Untitled').toString().trim();
      const number = (episode?.metadata?.episodeNumber || '').toString().trim();
      const date = (episode?.metadata?.date || '').toString().trim();
      const lines = [];

      lines.push(`Episode ${number ? `#${number}: ` : ''}${title}`);
      if (date) lines.push(`Date: ${new Date(date).toLocaleDateString()}`);

      addSection(lines, 'INTRO', episode?.intro);
      addSection(lines, 'MAIN CONTENT', episode?.mainContent);
      addSection(lines, 'OUTRO', episode?.outro);

      const text = lines.join('\n');
      const blob = new Blob([text], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `episode-${number || id}.txt`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      success('Readable episode downloaded');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to download readable episode';
      showError(errorMessage);
      console.error('Readable export error:', err);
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
            <button onClick={() => navigate('/import')} className="btn btn-primary">
              📁 Import
            </button>
            <button onClick={() => navigate('/')} className="btn btn-secondary">
              Back to Dashboard
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-900 border border-red-700 p-4 rounded mb-6">
            <p className="font-bold mb-2">Error</p>
            <p className="mb-3">{error}</p>
            <button
              onClick={loadEpisodes}
              className="btn btn-secondary"
            >
              Retry
            </button>
          </div>
        )}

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
                  onClick={() => handleExportReadable(episode.id)}
                  className="btn btn-secondary"
                >
                  Download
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

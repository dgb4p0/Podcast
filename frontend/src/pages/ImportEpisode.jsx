import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const ImportEpisode = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/json') {
      setFile(selectedFile);
      setError('');
    } else {
      setError('Please select a valid JSON file');
      setFile(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      await api.post('/episodes/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate('/episodes');
    } catch (err) {
      setError(err.response?.data?.message || 'Import failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary py-8">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">Import Episode Rundown</h1>

        {error && <div className="bg-red-900 p-4 rounded mb-4">{error}</div>}

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="border-2 border-dashed border-gray-600 rounded-lg p-12 text-center">
              <input
                type="file"
                accept="application/json"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <div className="text-6xl mb-4">📁</div>
                <p className="text-xl mb-2">
                  {file ? file.name : 'Click to select JSON file'}
                </p>
                <p className="text-gray-400">or drag and drop</p>
              </label>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!file || loading}
              >
                {loading ? 'Importing...' : 'Import Episode'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ImportEpisode;

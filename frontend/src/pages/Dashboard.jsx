import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const tiles = [
    {
      title: 'Launch MindSync',
      description: 'Start the teleprompter application',
      icon: '🎬',
      path: '/mindsync',
      color: 'bg-primary hover:bg-primary-hover text-black'
    },
    {
      title: 'Create Episode',
      description: 'Create a new episode rundown',
      icon: '➕',
      path: '/create-episode',
      color: 'bg-green-600 hover:bg-green-700 text-black'
    },
    {
      title: 'Edit Episodes',
      description: 'Manage existing episodes',
      icon: '✏️',
      path: '/episodes',
      color: 'bg-red-300 hover:bg-red-400 text-black'
    },
    {
      title: 'Import JSON',
      description: 'Import episode from file',
      icon: '📁',
      path: '/import',
      color: 'bg-orange-400 hover:bg-orange-500 text-black'
    }
  ];

  return (
    <div className="min-h-screen bg-bg-primary">
      <header className="bg-bg-secondary shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold">MindSync Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-400">Welcome, {user?.username}</span>
            <button onClick={logout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tiles.map((tile) => (
            <button
              key={tile.path}
              onClick={() => navigate(tile.path)}
              className={`${tile.color} rounded-lg p-8 text-left transition-all hover:scale-105 shadow-lg`}
            >
              <div className="text-6xl mb-4">{tile.icon}</div>
              <h2 className="text-2xl font-bold mb-2">{tile.title}</h2>
              <p className="text-black opacity-80">{tile.description}</p>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

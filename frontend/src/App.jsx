import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ErrorBoundary from './components/ErrorBoundary';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import CreateEpisode from './pages/CreateEpisode';
import EditEpisodeList from './pages/EditEpisodeList';
import ImportEpisode from './pages/ImportEpisode';
import MindSyncApp from './pages/MindSyncApp';
import Spinner from './components/Spinner';

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <NotificationProvider>
          <BrowserRouter>
            <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-episode"
              element={
                <ProtectedRoute>
                  <CreateEpisode />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-episode/:id"
              element={
                <ProtectedRoute>
                  <CreateEpisode />
                </ProtectedRoute>
              }
            />
            <Route
              path="/episodes"
              element={
                <ProtectedRoute>
                  <EditEpisodeList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/import"
              element={
                <ProtectedRoute>
                  <ImportEpisode />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mindsync"
              element={
                <ProtectedRoute>
                  <MindSyncApp />
                </ProtectedRoute>
              }
            />
            </Routes>
          </BrowserRouter>
        </NotificationProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;

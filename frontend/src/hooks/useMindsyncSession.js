import { useState, useEffect, useRef, useCallback } from 'react';
import api from '../utils/api';

/**
 * Custom hook for managing real-time MindSync collaboration sessions
 * Uses Server-Sent Events (SSE) for real-time updates
 */
export const useMindsyncSession = (sessionId) => {
  const [session, setSession] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [currentState, setCurrentState] = useState(null);
  const [episodeData, setEpisodeData] = useState(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);

  const eventSourceRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  /**
   * Connect to SSE stream
   */
  const connect = useCallback(() => {
    if (!sessionId) return;

    // Close existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    console.log(`Connecting to session: ${sessionId}`);

    const eventSource = new EventSource(
      `${import.meta.env.VITE_API_URL || '/api'}/sessions/${sessionId}/stream`,
      { withCredentials: true }
    );

    eventSource.onopen = () => {
      console.log('SSE connection opened');
      setConnected(true);
      setError(null);
      reconnectAttempts.current = 0;
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        handleServerMessage(data);
      } catch (err) {
        console.error('Error parsing SSE message:', err);
      }
    };

    eventSource.onerror = (err) => {
      console.error('SSE error:', err);
      setConnected(false);
      eventSource.close();

      // Attempt to reconnect with exponential backoff
      if (reconnectAttempts.current < maxReconnectAttempts) {
        reconnectAttempts.current++;
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
        console.log(`Reconnecting in ${delay}ms (attempt ${reconnectAttempts.current})`);

        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, delay);
      } else {
        setError('Failed to connect to session after multiple attempts');
      }
    };

    eventSourceRef.current = eventSource;
  }, [sessionId]);

  /**
   * Handle messages from server
   */
  const handleServerMessage = (data) => {
    switch (data.type) {
      case 'initial-state':
        console.log('Received initial state:', data);
        setSession(data.session);
        setCurrentState(data.state);
        setEpisodeData(data.episodeData);
        setParticipants(data.session.participants || []);
        break;

      case 'user-joined':
        console.log('User joined:', data.user.username);
        setParticipants(data.participants);
        break;

      case 'user-left':
        console.log('User left:', data.user.username);
        setParticipants(data.participants);
        break;

      case 'state-update':
        console.log('State updated by:', data.updatedBy);
        setCurrentState(data.state);
        break;

      case 'status-change':
        console.log('Session status changed to:', data.status);
        setSession(prev => ({ ...prev, status: data.status }));
        break;

      case 'session-ended':
        console.log('Session ended:', data.message);
        setError(data.message);
        disconnect();
        break;

      default:
        console.log('Unknown message type:', data.type);
    }
  };

  /**
   * Disconnect from SSE stream
   */
  const disconnect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    setConnected(false);
  }, []);

  /**
   * Update session state (teleprompter position, etc.)
   */
  const updateState = useCallback(async (newState) => {
    if (!sessionId) return;

    try {
      await api.post(`/sessions/${sessionId}/update`, {
        state: newState
      });

      // Optimistically update local state
      setCurrentState(prev => ({ ...prev, ...newState }));
    } catch (err) {
      console.error('Error updating state:', err);
      setError(err.response?.data?.message || 'Failed to update state');
    }
  }, [sessionId]);

  /**
   * Start the session
   */
  const startSession = useCallback(async () => {
    if (!sessionId) return;

    try {
      await api.post(`/sessions/${sessionId}/start`);
    } catch (err) {
      console.error('Error starting session:', err);
      setError(err.response?.data?.message || 'Failed to start session');
    }
  }, [sessionId]);

  /**
   * End the session
   */
  const endSession = useCallback(async () => {
    if (!sessionId) return;

    try {
      await api.post(`/sessions/${sessionId}/end`);
      disconnect();
    } catch (err) {
      console.error('Error ending session:', err);
      setError(err.response?.data?.message || 'Failed to end session');
    }
  }, [sessionId, disconnect]);

  /**
   * Connect on mount, disconnect on unmount
   */
  useEffect(() => {
    if (sessionId) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [sessionId, connect, disconnect]);

  return {
    // Session info
    session,
    participants,
    currentState,
    episodeData,
    connected,
    error,

    // Actions
    updateState,
    startSession,
    endSession,
    reconnect: connect,

    // Helpers
    isWaiting: session?.status === 'waiting',
    isActive: session?.status === 'active',
    isCompleted: session?.status === 'completed',
    participantCount: participants.length
  };
};

/**
 * Hook for creating a new session
 */
export const useCreateSession = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createSession = async (episodeId, vdoFeeds) => {
    setLoading(true);
    setError(null);

    try {
      const { data } = await api.post('/sessions/create', { episodeId, vdoFeeds });
      return data.data; // Returns session info
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to create session';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    createSession,
    loading,
    error
  };
};

/**
 * Hook for listing active sessions for an episode
 */
export const useEpisodeSessions = (episodeId) => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadSessions = useCallback(async () => {
    if (!episodeId) return;

    setLoading(true);
    setError(null);

    try {
      const { data } = await api.get(`/sessions/episode/${episodeId}`);
      setSessions(data.data);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to load sessions';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [episodeId]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  return {
    sessions,
    loading,
    error,
    refresh: loadSessions
  };
};

export default useMindsyncSession;

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useMindsyncSession, useCreateSession, useEpisodeSessions } from '../hooks/useMindsyncSession';

const MindSyncApp = () => {
  const navigate = useNavigate();
  const [episodes, setEpisodes] = useState([]);
  const [selectedEpisode, setSelectedEpisode] = useState(null);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [currentTopicIndex, setCurrentTopicIndex] = useState(0);
  const [showingTransition, setShowingTransition] = useState(false);
  const [vdoFeeds, setVdoFeeds] = useState({ feed1: '', feed2: '', feed3: '' });
  const [showFeedModal, setShowFeedModal] = useState(null);
  const [timer, setTimer] = useState({ duration: 120, remaining: 120, isRunning: false });
  const [feedsMuted, setFeedsMuted] = useState(() => {
    const saved = localStorage.getItem('mindsync_feeds_muted');
    return saved ? JSON.parse(saved) : true;
  });

  // Session management state
  const [sessionId, setSessionId] = useState(null);
  const [showSessionModal, setShowSessionModal] = useState(false);

  // Session hooks
  const { createSession, loading: creatingSession } = useCreateSession();
  const { sessions: activeSessions, refresh: refreshSessions } = useEpisodeSessions(selectedEpisode?.id);
  const {
    session,
    participants,
    currentState: sessionState,
    connected,
    updateState: updateSessionState,
    startSession,
    endSession
  } = useMindsyncSession(sessionId);

  useEffect(() => {
    loadEpisodes();
    loadSettings();
  }, []);

  // Load episode from session when joining
  useEffect(() => {
    if (session && session.episodeData) {
      // Force load the episode from session data
      setSelectedEpisode({
        id: session.episodeId,
        ...session.episodeData
      });
    }
  }, [session]);

  // Sync session state to local state when it changes
  useEffect(() => {
    if (sessionState && sessionId) {
      // Sync navigation position
      setCurrentSegmentIndex(sessionState.segmentIndex || 0);
      setCurrentTopicIndex(sessionState.topicIndex || 0);
      setShowingTransition(sessionState.showingTransition || false);

      // Sync timer state (duration, remaining, running)
      if (sessionState.timerDuration !== undefined) {
        setTimer({
          duration: sessionState.timerDuration,
          remaining: sessionState.timerRemaining !== undefined ? sessionState.timerRemaining : sessionState.timerDuration,
          isRunning: sessionState.timerRunning || false
        });
      } else if (sessionState.timerRunning !== undefined) {
        setTimer(prev => ({ ...prev, isRunning: sessionState.timerRunning }));
      }

      // Sync video feeds
      if (sessionState.vdoFeeds) {
        setVdoFeeds(sessionState.vdoFeeds);
      }
    }
  }, [sessionState, sessionId]);

  const loadEpisodes = async () => {
    try {
      const { data } = await api.get('/episodes');
      setEpisodes(data.data.episodes);
    } catch (err) {
      console.error('Failed to load episodes');
    }
  };

  const loadSettings = async () => {
    try {
      const { data } = await api.get('/settings');
      setVdoFeeds(data.data.vdoFeeds);
    } catch (err) {
      console.error('Failed to load settings');
    }
  };

  const loadEpisode = async (id) => {
    try {
      const { data } = await api.get(`/episodes/${id}`);
      setSelectedEpisode(data.data);
      setCurrentSegmentIndex(0);
      setCurrentTopicIndex(0);
      setShowingTransition(false);
    } catch (err) {
      console.error('Failed to load episode');
    }
  };

  const getAllSegments = () => {
    if (!selectedEpisode) return [];
    const segments = [];

    const processSegments = (sectionObj, sectionName) => {
      Object.keys(sectionObj).forEach(key => {
        const segment = sectionObj[key];
        // Convert topics to include both text and host
        const topics = segment.topics ? segment.topics.map(t => {
          if (typeof t === 'string') {
            return { text: t, host: '', durationSeconds: 120 };
          }
          return {
            text: t?.text || '',
            host: t?.host || '',
            durationSeconds: Number(t?.durationSeconds ?? t?.duration ?? 120)
          };
        }) : [];

        segments.push({
          section: sectionName,
          key,
          name: segment.name || key,
          topics,
          transition: segment.transition
        });
      });
    };

    if (selectedEpisode.intro) {
      processSegments(selectedEpisode.intro, 'INTRO');
    }

    if (selectedEpisode.mainContent) {
      processSegments(selectedEpisode.mainContent, 'MAIN CONTENT');
    }

    if (selectedEpisode.outro) {
      processSegments(selectedEpisode.outro, 'OUTRO');
    }

    return segments;
  };

  const segments = getAllSegments();
  const currentSegment = segments[currentSegmentIndex];
  const currentTopicCount = currentSegment?.topics?.length || 0;
  const currentTopic = currentSegment?.topics?.[currentTopicIndex];
  const totalPositions = segments.reduce((sum, segment) => {
    const topicCount = segment?.topics?.length || 0;
    const transitionCount = segment?.transition ? 1 : 0;
    return sum + topicCount + transitionCount;
  }, 0);

  const getTopicText = (topic) => {
    if (!topic) return '';
    return typeof topic === 'string' ? topic : topic.text || '';
  };

  const getTextForPosition = (segmentIndex, topicIndex, isTransition) => {
    const segment = segments[segmentIndex];
    if (!segment) return '';
    return isTransition ? (segment.transition || '') : getTopicText(segment.topics?.[topicIndex]);
  };

  const hasTextForPosition = (segmentIndex, topicIndex, isTransition) => {
    return getTextForPosition(segmentIndex, topicIndex, isTransition).trim().length > 0;
  };

  const getCurrentText = () => {
    if (showingTransition) {
      return currentSegment?.transition || '';
    }
    return getTopicText(currentTopic);
  };

  const getNextText = () => {
    if (!currentSegment || !totalPositions) return '';
    const nextPosition = findNextPositionWithText(currentSegmentIndex, currentTopicIndex, showingTransition);
    if (!nextPosition.hasNext) return '';
    return getTextForPosition(nextPosition.segmentIndex, nextPosition.topicIndex, nextPosition.showingTransition);
  };

  const nextText = getNextText();
  const currentText = getCurrentText();
  const hasCurrentText = currentText.trim().length > 0;

  const applyPosition = (position) => {
    setCurrentSegmentIndex(position.segmentIndex);
    setCurrentTopicIndex(position.topicIndex);
    setShowingTransition(position.showingTransition);
  };

  function findNextPositionWithText(segmentIndex, topicIndex, isTransition) {
    let position = { segmentIndex, topicIndex, showingTransition: isTransition };
    let steps = 0;

    while (steps < totalPositions) {
      const next = getNextPosition(position.segmentIndex, position.topicIndex, position.showingTransition);
      if (!next.hasNext) return next;
      if (hasTextForPosition(next.segmentIndex, next.topicIndex, next.showingTransition)) return next;
      position = next;
      steps += 1;
    }

    return { segmentIndex, topicIndex, showingTransition: isTransition, hasNext: false };
  }

  function findPrevPositionWithText(segmentIndex, topicIndex, isTransition) {
    let position = { segmentIndex, topicIndex, showingTransition: isTransition };
    let steps = 0;

    while (steps < totalPositions) {
      const prev = getPrevPosition(position.segmentIndex, position.topicIndex, position.showingTransition);
      if (!prev.hasPrev) return prev;
      if (hasTextForPosition(prev.segmentIndex, prev.topicIndex, prev.showingTransition)) return prev;
      position = prev;
      steps += 1;
    }

    return { segmentIndex, topicIndex, showingTransition: isTransition, hasPrev: false };
  }

  function findFirstPositionWithText() {
    if (!segments.length) {
      return { segmentIndex: 0, topicIndex: 0, showingTransition: false, hasNext: false };
    }
    if (hasTextForPosition(0, 0, false)) {
      return { segmentIndex: 0, topicIndex: 0, showingTransition: false, hasNext: true };
    }
    return findNextPositionWithText(0, 0, false);
  }

  function getNextPosition(segmentIndex, topicIndex, isTransition) {
    let newSegmentIndex = segmentIndex;
    let newTopicIndex = topicIndex;
    let newShowingTransition = isTransition;
    const segment = segments[segmentIndex];
    const topicCount = segment?.topics?.length || 0;

    if (isTransition) {
      if (segmentIndex < segments.length - 1) {
        newSegmentIndex = segmentIndex + 1;
        newTopicIndex = 0;
        newShowingTransition = false;
      }
    } else {
      if (topicIndex < topicCount - 1) {
        newTopicIndex = topicIndex + 1;
      } else if (segment?.transition) {
        newShowingTransition = true;
      } else if (segmentIndex < segments.length - 1) {
        newSegmentIndex = segmentIndex + 1;
        newTopicIndex = 0;
        newShowingTransition = false;
      }
    }

    const hasNext = newSegmentIndex !== segmentIndex || newTopicIndex !== topicIndex || newShowingTransition !== isTransition;
    return {
      segmentIndex: newSegmentIndex,
      topicIndex: newTopicIndex,
      showingTransition: newShowingTransition,
      hasNext
    };
  }

  function getPrevPosition(segmentIndex, topicIndex, isTransition) {
    let newSegmentIndex = segmentIndex;
    let newTopicIndex = topicIndex;
    let newShowingTransition = isTransition;
    const segment = segments[segmentIndex];
    const topicCount = segment?.topics?.length || 0;

    if (isTransition) {
      newShowingTransition = false;
      newTopicIndex = topicCount - 1;
    } else if (topicIndex > 0) {
      newTopicIndex = topicIndex - 1;
    } else if (segmentIndex > 0) {
      newSegmentIndex = segmentIndex - 1;
      const prevSegment = segments[segmentIndex - 1];
      if (prevSegment?.transition) {
        newShowingTransition = true;
      } else {
        newTopicIndex = prevSegment.topics.length - 1;
        newShowingTransition = false;
      }
    }

    const hasPrev = newSegmentIndex !== segmentIndex || newTopicIndex !== topicIndex || newShowingTransition !== isTransition;
    return {
      segmentIndex: newSegmentIndex,
      topicIndex: newTopicIndex,
      showingTransition: newShowingTransition,
      hasPrev
    };
  }

  const getDurationForPosition = (segmentIndex, topicIndex, isTransition) => {
    if (isTransition) return 0;
    const segment = segments[segmentIndex];
    const topic = segment?.topics?.[topicIndex];
    return Number(topic?.durationSeconds ?? 120);
  };

  const syncTimerForPosition = (segmentIndex, topicIndex, isTransition, shouldRun) => {
    const nextDuration = getDurationForPosition(segmentIndex, topicIndex, isTransition);
    setTimer({ duration: nextDuration, remaining: nextDuration, isRunning: shouldRun });
    if (sessionId && updateSessionState) {
      updateSessionState({
        timerDuration: nextDuration,
        timerRemaining: nextDuration,
        timerRunning: shouldRun
      });
    }
  };

  useEffect(() => {
    if (!selectedEpisode) return;
    if (timer.isRunning) return;
    const duration = getDurationForPosition(currentSegmentIndex, currentTopicIndex, showingTransition);
    setTimer(prev => {
      if (prev.isRunning) return prev;
      if (prev.duration === duration && prev.remaining === duration) return prev;
      return { duration, remaining: duration, isRunning: false };
    });
  }, [selectedEpisode, currentSegmentIndex, currentTopicIndex, showingTransition, segments.length, timer.isRunning]);

  useEffect(() => {
    let interval;
    if (timer.isRunning && timer.remaining > 0) {
      interval = setInterval(() => {
        setTimer(prev => ({ ...prev, remaining: prev.remaining - 1 }));
      }, 1000);
    } else if (timer.remaining === 0 && timer.isRunning) {
      setTimer(prev => ({ ...prev, isRunning: false }));
      if (sessionId && updateSessionState) {
        updateSessionState({
          timerRunning: false,
          timerRemaining: 0
        });
      }
    }
    return () => clearInterval(interval);
  }, [timer.isRunning, timer.remaining, currentSegmentIndex, currentTopicIndex, showingTransition, segments.length]);

  useEffect(() => {
    if (!selectedEpisode || !currentSegment) return;
    if (hasCurrentText) return;
    const nextPosition = findNextPositionWithText(currentSegmentIndex, currentTopicIndex, showingTransition);
    if (!nextPosition.hasNext) return;

    applyPosition(nextPosition);
    if (sessionId && updateSessionState) {
      updateSessionState({
        segmentIndex: nextPosition.segmentIndex,
        topicIndex: nextPosition.topicIndex,
        showingTransition: nextPosition.showingTransition
      });
    }
  }, [
    selectedEpisode,
    currentSegment,
    currentSegmentIndex,
    currentTopicIndex,
    showingTransition,
    hasCurrentText,
    totalPositions,
    sessionId,
    updateSessionState
  ]);

  const nextSegment = () => {
    const nextPosition = findNextPositionWithText(currentSegmentIndex, currentTopicIndex, showingTransition);
    if (!nextPosition.hasNext) return;
    applyPosition(nextPosition);

    if (sessionId && updateSessionState) {
      updateSessionState({
        segmentIndex: nextPosition.segmentIndex,
        topicIndex: nextPosition.topicIndex,
        showingTransition: nextPosition.showingTransition
      });
    }

    syncTimerForPosition(nextPosition.segmentIndex, nextPosition.topicIndex, nextPosition.showingTransition, true);
  };

  const prevSegment = () => {
    const prevPosition = findPrevPositionWithText(currentSegmentIndex, currentTopicIndex, showingTransition);
    if (!prevPosition.hasPrev) return;
    applyPosition(prevPosition);

    if (sessionId && updateSessionState) {
      updateSessionState({
        segmentIndex: prevPosition.segmentIndex,
        topicIndex: prevPosition.topicIndex,
        showingTransition: prevPosition.showingTransition
      });
    }

    if (timer.isRunning) {
      syncTimerForPosition(prevPosition.segmentIndex, prevPosition.topicIndex, prevPosition.showingTransition, true);
    }
  };

  const restartSegments = () => {
    const firstPosition = findFirstPositionWithText();
    applyPosition(firstPosition);

    if (sessionId && updateSessionState) {
      updateSessionState({
        segmentIndex: firstPosition.segmentIndex,
        topicIndex: firstPosition.topicIndex,
        showingTransition: firstPosition.showingTransition
      });
    }
    if (timer.isRunning) {
      syncTimerForPosition(firstPosition.segmentIndex, firstPosition.topicIndex, firstPosition.showingTransition, true);
    }
  };

  const toggleTimer = () => {
    setTimer(prev => {
      const newRunning = !prev.isRunning;
      const nextDuration = getDurationForPosition(currentSegmentIndex, currentTopicIndex, showingTransition);
      const nextRemaining = newRunning ? nextDuration : prev.remaining;

      // Broadcast to session if active
      if (sessionId && updateSessionState) {
        updateSessionState({
          timerRunning: newRunning,
          timerDuration: nextDuration,
          timerRemaining: nextRemaining
        });
      }

      return { duration: nextDuration, remaining: nextRemaining, isRunning: newRunning };
    });
  };

  const getTimerColor = () => {
    if (timer.remaining <= 5) return 'timer-red';
    if (timer.remaining <= 30) return 'timer-yellow';
    return 'timer-green';
  };

  const getTeleprompterBoxColor = () => {
    if (!timer.isRunning) return '#2ee86c';
    if (timer.remaining <= 5) return '#ff3b30';
    if (timer.remaining <= 30) return '#ffd60a';
    return '#2ee86c';
  };

  const getTeleprompterFontSize = (text) => {
    const length = (text || '').length;
    if (length <= 140) return 'clamp(1.2rem, 3.33vw, 3rem)';
    if (length <= 220) return 'clamp(1rem, 2.8vw, 2.33rem)';
    if (length <= 320) return 'clamp(0.87rem, 2.4vw, 2rem)';
    return 'clamp(0.73rem, 2vw, 1.67rem)';
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const saveFeed = async (feedNum) => {
    try {
      await api.put('/settings', { vdoFeeds: { [`feed${feedNum}`]: vdoFeeds[`feed${feedNum}`] } });
      setShowFeedModal(null);

      // Broadcast feed changes to session if active
      if (sessionId && updateSessionState) {
        updateSessionState({ vdoFeeds });
      }
    } catch (err) {
      alert('Failed to save feed');
    }
  };

  const toggleFeedsMute = () => {
    const newMuted = !feedsMuted;
    setFeedsMuted(newMuted);
    localStorage.setItem('mindsync_feeds_muted', JSON.stringify(newMuted));
  };

  // Session handling functions
  const handleCreateSession = async () => {
    if (!selectedEpisode) {
      alert('Please select an episode first');
      return;
    }

    try {
      const newSession = await createSession(selectedEpisode.id, vdoFeeds);
      setSessionId(newSession.sessionId);
      setShowSessionModal(false);
    } catch (err) {
      alert('Failed to create session: ' + err.message);
    }
  };

  const handleJoinSession = (session) => {
    setSessionId(session.sessionId);
    setShowSessionModal(false);
  };

  const handleLeaveSession = () => {
    if (sessionId && endSession) {
      endSession();
    }
    setSessionId(null);
  };

  const handleStartCollaboration = () => {
    if (!selectedEpisode) {
      alert('Please select an episode first');
      return;
    }

    refreshSessions();
    setShowSessionModal(true);
  };

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === 'ArrowLeft') prevSegment();
      if (e.key === 'ArrowRight') nextSegment();
      if (e.key === 'r' || e.key === 'R') restartSegments();
      if (e.key === ' ') { e.preventDefault(); toggleTimer(); }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentSegmentIndex, currentTopicIndex, showingTransition, segments.length]);

  return (
    <div className="h-screen bg-bg-primary flex flex-col overflow-hidden">
      {/* Video Feeds */}
      <div className="bg-bg-secondary p-2 md:p-4 grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4 flex-shrink-0">
        {[1, 2, 3].map(num => (
          <div key={num} className="aspect-video bg-black rounded relative">
            {vdoFeeds[`feed${num}`] ? (
              <iframe
                src={`${vdoFeeds[`feed${num}`]}&quality=0&bitrate=2000${feedsMuted ? '&muted=1' : ''}`}
                className="w-full h-full rounded"
                allow="camera;microphone;display-capture;autoplay"
                allowFullScreen
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                No Feed {num}
              </div>
            )}
            <button
              onClick={() => setShowFeedModal(num)}
              className="absolute top-2 right-2 btn btn-primary btn-sm"
            >
              Configure
            </button>
          </div>
        ))}
      </div>

      {/* Session Status Bar */}
      {sessionId && (
        <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border-b-2 border-blue-500/50 p-3 flex-shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className={`inline-block w-2 h-2 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
              <span className="text-sm font-semibold text-blue-300">
                {connected ? 'Live Session' : 'Disconnected'}
              </span>
              <span className="text-xs text-gray-400">•</span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-400">Participants:</span>
                {participants.map((p, i) => (
                  <span key={i} className="text-sm bg-blue-500/20 px-2 py-1 rounded border border-blue-500/30">
                    {p.username}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={handleLeaveSession}
              className="btn btn-danger btn-sm text-xs"
            >
              Leave Session
            </button>
          </div>
        </div>
      )}

      {/* Menu Bar */}
      <div className="bg-bg-secondary p-2 md:p-4 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-2 md:gap-4 flex-shrink-0">
        <div className="flex gap-2 w-full md:w-auto">
          <select
            className="input text-sm md:text-base"
            value={selectedEpisode?.id || ''}
            onChange={(e) => loadEpisode(e.target.value)}
          >
            <option value="">Select Episode...</option>
            {episodes.map(ep => (
              <option key={ep.id} value={ep.id}>
                Episode #{ep.episode_number}: {ep.episode_title}
              </option>
            ))}
          </select>
          <button
            onClick={handleStartCollaboration}
            className="btn btn-primary text-xs md:text-sm whitespace-nowrap"
          >
            👥 Collaborate
          </button>
          <button
            onClick={toggleFeedsMute}
            className={`btn text-xs md:text-sm whitespace-nowrap ${feedsMuted ? 'btn-secondary' : 'btn-primary'}`}
            title={feedsMuted ? 'Unmute video feeds' : 'Mute video feeds'}
          >
            {feedsMuted ? '🔇 Unmute' : '🔊 Mute'}
          </button>
        </div>

        <div className="flex gap-2 justify-center md:justify-start">
          <button
            onClick={prevSegment}
            className="btn btn-secondary text-xs md:text-base px-2 md:px-4"
            disabled={currentSegmentIndex === 0 && currentTopicIndex === 0 && !showingTransition}
          >
            <span className="hidden md:inline">◄ Prev</span>
            <span className="md:hidden">◄</span>
          </button>
          <button
            onClick={nextSegment}
            className="btn btn-secondary text-xs md:text-base px-2 md:px-4"
            disabled={currentSegmentIndex >= segments.length - 1 && !currentSegment?.transition && currentTopicIndex >= currentTopicCount - 1}
          >
            <span className="hidden md:inline">Next ►</span>
            <span className="md:hidden">►</span>
          </button>
          <button onClick={restartSegments} className="btn btn-secondary text-xs md:text-base px-2 md:px-4">
            <span className="hidden md:inline">⟲ Restart</span>
            <span className="md:hidden">⟲</span>
          </button>
        </div>

        <button onClick={() => navigate('/')} className="btn btn-secondary">
          Exit
        </button>
      </div>

      {/* Teleprompter */}
      <div className={`flex-1 p-4 md:p-6 overflow-hidden transition-all duration-1000 ${getTimerColor()} relative`}>
        {selectedEpisode && (
          <div className="absolute top-4 right-4 z-10">
            <button
              onClick={() => {
                if (timer.remaining === 0) {
                  nextSegment();
                  return;
                }
                toggleTimer();
              }}
              className={`btn px-5 md:px-7 py-4 md:py-5 text-base md:text-lg ${timer.remaining === 0 ? 'bg-[#ffd60a] text-black' : 'btn-primary'}`}
            >
              <div className="text-xs md:text-sm uppercase tracking-wide">
                {timer.remaining === 0 ? 'Next' : timer.isRunning ? 'Stop' : 'Start'}
              </div>
              <div className="text-2xl md:text-4xl font-bold">
                {formatTime(timer.remaining)}
              </div>
            </button>
          </div>
        )}
        {selectedEpisode ? (
          <div className="h-full flex flex-col justify-center items-center text-center">
            {currentSegment ? (
              <>
                {hasCurrentText && (
                  <div
                    className="w-full max-w-5xl p-5 md:p-8 rounded-2xl"
                    style={{ backgroundColor: getTeleprompterBoxColor() }}
                  >
                    <p
                      className="text-black font-bold leading-relaxed teleprompter-primary"
                      style={{ fontSize: getTeleprompterFontSize(currentText) }}
                    >
                      {currentText}
                    </p>
                  </div>
                )}
                {nextText && (
                  <div className="text-white opacity-80 teleprompter-secondary mt-3 md:mt-5">
                    {nextText}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center text-gray-500 text-lg md:text-2xl mt-10 md:mt-20">
                Select an episode to begin
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-gray-500 text-lg md:text-2xl mt-10 md:mt-20">
            Select an episode to begin
          </div>
        )}
      </div>

      {/* Session Modal */}
      {/* Session Modal */}
      {showSessionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-3xl font-bold mb-6 text-center bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Real-Time Collaboration
            </h2>

            {activeSessions && activeSessions.length > 0 && (
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-3 text-blue-300">Active Sessions</h3>
                <div className="space-y-2">
                  {activeSessions.map((s) => (
                    <div key={s.sessionId} className="bg-bg-secondary p-4 rounded-lg border border-blue-500/30 hover:border-blue-500/60 transition-colors">
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm font-semibold text-gray-300">
                              {s.participantCount} participant{s.participantCount !== 1 ? 's' : ''}
                            </span>
                            <span className="text-xs text-gray-500">•</span>
                            <span className="text-xs text-gray-500">
                              Created by {s.createdBy.username}
                            </span>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            {s.participants.map((p, i) => (
                              <span key={i} className="text-xs bg-blue-500/20 px-2 py-1 rounded">
                                {p.username}
                              </span>
                            ))}
                          </div>
                        </div>
                        <button
                          onClick={() => handleJoinSession(s)}
                          className="btn btn-primary"
                        >
                          Join
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-gray-700 pt-6">
              <h3 className="text-xl font-semibold mb-3 text-purple-300">Create New Session</h3>
              <p className="text-sm text-gray-400 mb-4">
                Start a new collaborative session. Other hosts can join to sync the teleprompter in real-time.
              </p>
              <button
                onClick={handleCreateSession}
                disabled={creatingSession}
                className="btn btn-primary w-full mb-3"
              >
                {creatingSession ? 'Creating...' : '+ Create Session'}
              </button>
            </div>

            <div className="border-t border-gray-700 pt-6 mt-6">
              <h3 className="text-xl font-semibold mb-3 text-gray-300">Solo Mode</h3>
              <p className="text-sm text-gray-400 mb-4">
                Continue without collaboration. You can start a session later.
              </p>
              <button
                onClick={() => setShowSessionModal(false)}
                className="btn btn-secondary w-full"
              >
                Continue Solo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Feed Configuration Modal */}
      {showFeedModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="card max-w-lg w-full">
            <h2 className="text-2xl font-bold mb-4">Configure Feed {showFeedModal}</h2>
            <input
              type="text"
              className="input mb-4"
              placeholder="VDO.Ninja URL"
              value={vdoFeeds[`feed${showFeedModal}`] || ''}
              onChange={(e) => setVdoFeeds(prev => ({
                ...prev,
                [`feed${showFeedModal}`]: e.target.value
              }))}
            />
            <div className="flex gap-2">
              <button onClick={() => saveFeed(showFeedModal)} className="btn btn-primary">
                Save
              </button>
              <button onClick={() => setShowFeedModal(null)} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .timer-green,
        .timer-yellow,
        .timer-orange,
        .timer-red {
          background: #1a1a1a;
        }
        .timer-red {
          animation: none;
        }
        .teleprompter-primary {
          word-break: break-word;
        }
        .teleprompter-secondary {
          font-size: clamp(1rem, 2.5vw, 2.25rem);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default MindSyncApp;

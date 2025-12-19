import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const MindSyncApp = () => {
  const navigate = useNavigate();
  const [episodes, setEpisodes] = useState([]);
  const [selectedEpisode, setSelectedEpisode] = useState(null);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [currentTopicIndex, setCurrentTopicIndex] = useState(0);
  const [showingTransition, setShowingTransition] = useState(false);
  const [vdoFeeds, setVdoFeeds] = useState({ feed1: '', feed2: '', feed3: '' });
  const [showFeedModal, setShowFeedModal] = useState(null);
  const [timer, setTimer] = useState({ duration: 900, remaining: 900, isRunning: false });

  useEffect(() => {
    loadEpisodes();
    loadSettings();
  }, []);

  useEffect(() => {
    let interval;
    if (timer.isRunning && timer.remaining > 0) {
      interval = setInterval(() => {
        setTimer(prev => ({ ...prev, remaining: prev.remaining - 1 }));
      }, 1000);
    } else if (timer.remaining === 0) {
      setTimer(prev => ({ ...prev, isRunning: false }));
    }
    return () => clearInterval(interval);
  }, [timer.isRunning, timer.remaining]);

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
        const topics = segment.topics ? segment.topics.map(t =>
          typeof t === 'string' ? { text: t, host: '' } : t
        ) : [];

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

  const getHostColors = (host) => {
    const colors = {
      'Phillip': {
        bg: 'bg-orange-900/50',
        border: 'border-orange-500',
        text: 'text-orange-300',
        label: 'text-orange-400'
      },
      'Drew': {
        bg: 'bg-blue-900/50',
        border: 'border-blue-500',
        text: 'text-blue-300',
        label: 'text-blue-400'
      },
      'Orson': {
        bg: 'bg-purple-900/50',
        border: 'border-purple-500',
        text: 'text-purple-300',
        label: 'text-purple-400'
      }
    };

    // Default to dark gray for no host
    return colors[host] || {
      bg: 'bg-gray-800/50',
      border: 'border-gray-600',
      text: 'text-gray-300',
      label: 'text-gray-400'
    };
  };

  const nextSegment = () => {
    if (showingTransition) {
      // Move to next segment
      if (currentSegmentIndex < segments.length - 1) {
        setCurrentSegmentIndex(currentSegmentIndex + 1);
        setCurrentTopicIndex(0);
        setShowingTransition(false);
      }
    } else {
      // Move to next topic or transition
      if (currentTopicIndex < currentTopicCount - 1) {
        setCurrentTopicIndex(currentTopicIndex + 1);
      } else if (currentSegment?.transition) {
        setShowingTransition(true);
      } else if (currentSegmentIndex < segments.length - 1) {
        setCurrentSegmentIndex(currentSegmentIndex + 1);
        setCurrentTopicIndex(0);
        setShowingTransition(false);
      }
    }
  };

  const prevSegment = () => {
    if (showingTransition) {
      // Go back to last topic of current segment
      setShowingTransition(false);
      setCurrentTopicIndex(currentTopicCount - 1);
    } else if (currentTopicIndex > 0) {
      // Go to previous topic
      setCurrentTopicIndex(currentTopicIndex - 1);
    } else if (currentSegmentIndex > 0) {
      // Go to previous segment's transition or last topic
      setCurrentSegmentIndex(currentSegmentIndex - 1);
      const prevSegment = segments[currentSegmentIndex - 1];
      if (prevSegment?.transition) {
        setShowingTransition(true);
      } else {
        setCurrentTopicIndex(prevSegment.topics.length - 1);
        setShowingTransition(false);
      }
    }
  };

  const restartSegments = () => {
    setCurrentSegmentIndex(0);
    setCurrentTopicIndex(0);
    setShowingTransition(false);
  };

  const setTimerPreset = (minutes) => {
    const seconds = minutes * 60;
    setTimer({ duration: seconds, remaining: seconds, isRunning: true });
  };

  const toggleTimer = () => {
    setTimer(prev => ({ ...prev, isRunning: !prev.isRunning }));
  };

  const getTimerColor = () => {
    const percent = (timer.remaining / timer.duration) * 100;
    if (percent >= 50) return 'timer-green';
    if (percent >= 25) return 'timer-yellow';
    if (percent >= 5) return 'timer-orange';
    return 'timer-red';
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
    } catch (err) {
      alert('Failed to save feed');
    }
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
    <div className="min-h-screen bg-bg-primary flex flex-col">
      {/* Video Feeds */}
      <div className="bg-bg-secondary p-2 md:p-4 grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4">
        {[1, 2, 3].map(num => (
          <div key={num} className="aspect-video bg-black rounded relative">
            {vdoFeeds[`feed${num}`] ? (
              <iframe
                src={`${vdoFeeds[`feed${num}`]}&quality=0&bitrate=2000`}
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

      {/* Menu Bar */}
      <div className="bg-bg-secondary p-2 md:p-4 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-2 md:gap-4">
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
        </div>

        <div className="flex gap-2 justify-center md:justify-start">
          <button onClick={prevSegment} className="btn btn-secondary text-xs md:text-base px-2 md:px-4" disabled={currentSegmentIndex === 0}>
            <span className="hidden md:inline">◄ Prev</span>
            <span className="md:hidden">◄</span>
          </button>
          <button onClick={nextSegment} className="btn btn-secondary text-xs md:text-base px-2 md:px-4" disabled={currentSegmentIndex >= segments.length - 1}>
            <span className="hidden md:inline">Next ►</span>
            <span className="md:hidden">►</span>
          </button>
          <button onClick={restartSegments} className="btn btn-secondary text-xs md:text-base px-2 md:px-4">
            <span className="hidden md:inline">⟲ Restart</span>
            <span className="md:hidden">⟲</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <button onClick={toggleTimer} className="btn btn-primary text-sm md:text-base whitespace-nowrap">
            {timer.isRunning ? 'Pause' : 'Start'}: {formatTime(timer.remaining)}
          </button>
          <div className="flex gap-1 md:gap-2 justify-center">
            {[5, 10, 15, 20, 25, 30].map(mins => (
              <button
                key={mins}
                onClick={() => setTimerPreset(mins)}
                className="btn btn-secondary text-xs md:text-base px-2 md:px-4"
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>

        <button onClick={() => navigate('/')} className="btn btn-secondary">
          Exit
        </button>
      </div>

      {/* Teleprompter */}
      <div className={`flex-1 p-4 md:p-8 overflow-auto transition-all duration-1000 ${getTimerColor()}`}>
        {selectedEpisode ? (
          <div className="h-full flex flex-col">
            {/* Header Bar - Episode Title (left) and Segment (right) */}
            <div className="flex justify-between items-start mb-4">
              <div className="text-lg md:text-xl text-gray-400">
                Episode #{selectedEpisode.metadata.episodeNumber}: {selectedEpisode.metadata.episodeTitle}
              </div>
              {currentSegment && (
                <div className="text-lg md:text-xl font-semibold text-blue-400">
                  {currentSegment.section}{currentSegment.name && currentSegment.name !== currentSegment.key ? ` - ${currentSegment.name}` : ''}
                </div>
              )}
            </div>

            {currentSegment && (
              <div className="flex-1 flex flex-col justify-center items-center text-center">
                {/* Topic or Transition Display */}
                {showingTransition ? (
                  <div className="bg-gradient-to-r from-orange-900/50 via-blue-900/50 to-purple-900/50 p-6 md:p-12 rounded-2xl border-4 border-gradient w-full" style={{ borderImage: 'linear-gradient(to right, #f97316, #3b82f6, #a855f7) 1' }}>
                    <p className="text-xl md:text-2xl text-gray-300 mb-4">
                      Transition
                    </p>
                    <p className="text-3xl md:text-6xl font-bold italic text-white leading-relaxed">
                      "{currentSegment.transition}"
                    </p>
                  </div>
                ) : currentTopic ? (
                  <div className={`${getHostColors(currentTopic.host).bg} p-6 md:p-12 rounded-2xl border-4 ${getHostColors(currentTopic.host).border} w-full`}>
                    <div className="flex items-center justify-center gap-3 mb-4 md:mb-6">
                      <p className={`text-lg md:text-2xl ${getHostColors(currentTopic.host).label}`}>
                        Topic {currentTopicIndex + 1} of {currentTopicCount}
                      </p>
                      {currentTopic.host && (
                        <>
                          <span className="text-gray-500">•</span>
                          <p className={`text-lg md:text-2xl font-semibold ${getHostColors(currentTopic.host).label}`}>
                            {currentTopic.host}
                          </p>
                        </>
                      )}
                    </div>
                    <p className="text-4xl md:text-7xl font-bold text-white leading-relaxed">
                      {currentTopic.text}
                    </p>
                  </div>
                ) : null}

                {/* Progress Indicator */}
                <div className="mt-6 md:mt-8 text-gray-400 text-base md:text-xl">
                  Segment {currentSegmentIndex + 1} of {segments.length}
                  {!showingTransition && ` • Topic ${currentTopicIndex + 1} of ${currentTopicCount}`}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-gray-500 text-lg md:text-2xl mt-10 md:mt-20">
            Select an episode to begin
          </div>
        )}
      </div>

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
        .timer-green {
          background: linear-gradient(135deg, #1a1a1a 0%, #0a3a0a 100%);
          box-shadow: 0 0 20px rgba(0, 255, 0, 0.1);
        }
        .timer-yellow {
          background: linear-gradient(135deg, #1a1a1a 0%, #3a3a0a 100%);
          box-shadow: 0 0 20px rgba(255, 255, 0, 0.15);
        }
        .timer-orange {
          background: linear-gradient(135deg, #1a1a1a 0%, #3a1a0a 100%);
          box-shadow: 0 0 20px rgba(255, 165, 0, 0.2);
        }
        .timer-red {
          background: linear-gradient(135deg, #1a1a1a 0%, #3a0a0a 100%);
          box-shadow: 0 0 20px rgba(255, 0, 0, 0.25);
          animation: pulse-red 2s infinite;
        }
        @keyframes pulse-red {
          0%, 100% { box-shadow: 0 0 20px rgba(255, 0, 0, 0.25); }
          50% { box-shadow: 0 0 30px rgba(255, 0, 0, 0.4); }
        }
      `}</style>
    </div>
  );
};

export default MindSyncApp;

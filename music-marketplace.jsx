import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Heart, Search, Wallet, Music, TrendingUp, User, DollarSign } from 'lucide-react';

// Mock music data
const mockMusic = [
  {
    id: 1,
    title: "Midnight Dreams",
    artist: "Luna Martinez",
    artistId: "luna_m",
    genre: "Electronic",
    duration: 245,
    streamPrice: 0.05,
    plays: 12847,
    cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=400&h=400&fit=crop",
    audio: "sample1.mp3",
    earnings: 642.35
  },
  {
    id: 2,
    title: "Urban Pulse",
    artist: "DJ Nexus",
    artistId: "dj_nexus",
    genre: "Hip Hop",
    duration: 198,
    streamPrice: 0.03,
    plays: 28392,
    cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop",
    audio: "sample2.mp3",
    earnings: 851.76
  },
  {
    id: 3,
    title: "Acoustic Sunrise",
    artist: "River Stone",
    artistId: "river_stone",
    genre: "Folk",
    duration: 267,
    streamPrice: 0.04,
    plays: 8521,
    cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop",
    audio: "sample3.mp3",
    earnings: 340.84
  },
  {
    id: 4,
    title: "Neon Nights",
    artist: "Synthwave Sally",
    artistId: "synth_sally",
    genre: "Synthwave",
    duration: 312,
    streamPrice: 0.06,
    plays: 19284,
    cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop",
    audio: "sample4.mp3",
    earnings: 1157.04
  },
  {
    id: 5,
    title: "Jazz Cafe Vibes",
    artist: "The Smooth Trio",
    artistId: "smooth_trio",
    genre: "Jazz",
    duration: 289,
    streamPrice: 0.07,
    plays: 6394,
    cover: "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=400&h=400&fit=crop",
    audio: "sample5.mp3",
    earnings: 447.58
  },
  {
    id: 6,
    title: "Bass Drop Symphony",
    artist: "Luna Martinez",
    artistId: "luna_m",
    genre: "Dubstep",
    duration: 223,
    streamPrice: 0.05,
    plays: 15293,
    cover: "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400&h=400&fit=crop",
    audio: "sample6.mp3",
    earnings: 764.65
  }
];

const MusicMarketplace = () => {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [walletBalance, setWalletBalance] = useState(25.50);
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState('discover'); // discover, library, artist
  const [selectedArtist, setSelectedArtist] = useState(null);
  const [likedTracks, setLikedTracks] = useState(new Set());
  const audioRef = useRef(null);

  const filteredMusic = mockMusic.filter(track => 
    track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    track.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
    track.genre.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const playTrack = async (track) => {
    // Simulate payment transaction
    if (walletBalance >= track.streamPrice) {
      setWalletBalance(prev => +(prev - track.streamPrice).toFixed(2));
      setCurrentTrack(track);
      setIsPlaying(true);
      setCurrentTime(0);
    } else {
      alert('Insufficient USDC balance. Please top up your wallet.');
    }
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleLike = (trackId) => {
    setLikedTracks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(trackId)) {
        newSet.delete(trackId);
      } else {
        newSet.add(trackId);
      }
      return newSet;
    });
  };

  const viewArtistProfile = (artistId) => {
    const artist = mockMusic.find(track => track.artistId === artistId);
    setSelectedArtist(artistId);
    setView('artist');
  };

  const artistTracks = selectedArtist ? mockMusic.filter(t => t.artistId === selectedArtist) : [];
  const artistTotalEarnings = artistTracks.reduce((sum, track) => sum + track.earnings, 0);
  const artistTotalPlays = artistTracks.reduce((sum, track) => sum + track.plays, 0);

  // Simulate time progression
  useEffect(() => {
    let interval;
    if (isPlaying && currentTrack) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= currentTrack.duration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentTrack]);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      color: '#fff',
      fontFamily: '"Darker Grotesque", system-ui, sans-serif',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated background elements */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '5%',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(255,0,128,0.15) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(60px)',
        animation: 'float 8s ease-in-out infinite'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '15%',
        right: '10%',
        width: '400px',
        height: '400px',
        background: 'radial-gradient(circle, rgba(0,255,255,0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(80px)',
        animation: 'float 10s ease-in-out infinite reverse'
      }} />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Darker+Grotesque:wght@400;500;600;700;800;900&family=Space+Mono:wght@400;700&display=swap');
        
        @keyframes float {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-30px) scale(1.05); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 0.8; }
          50% { opacity: 1; }
        }
        
        @keyframes slideIn {
          from { transform: translateX(-20px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        
        .track-card {
          animation: slideIn 0.4s ease-out forwards;
        }
        
        .track-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 40px rgba(255,0,128,0.3);
        }
        
        .nav-btn {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .nav-btn:hover {
          transform: scale(1.05);
          background: rgba(255,255,255,0.15);
        }
        
        .play-btn {
          transition: all 0.2s ease;
        }
        
        .play-btn:hover {
          transform: scale(1.1);
          box-shadow: 0 0 20px rgba(255,0,128,0.5);
        }
      `}</style>

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <header style={{
          padding: '24px 48px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(10px)',
          background: 'rgba(0,0,0,0.3)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: 'linear-gradient(135deg, #ff0080 0%, #ff8c00 100%)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(255,0,128,0.4)'
            }}>
              <Music size={28} />
            </div>
            <h1 style={{
              fontSize: '32px',
              fontWeight: '900',
              margin: 0,
              letterSpacing: '-0.5px',
              background: 'linear-gradient(135deg, #ff0080 0%, #ff8c00 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>STREAMFI</h1>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px'
          }}>
            <div style={{
              background: 'rgba(255,255,255,0.1)',
              padding: '12px 24px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              border: '1px solid rgba(255,255,255,0.2)',
              backdropFilter: 'blur(10px)'
            }}>
              <Wallet size={20} />
              <span style={{ fontFamily: 'Space Mono', fontWeight: '700', fontSize: '18px' }}>
                ${walletBalance.toFixed(2)} USDC
              </span>
            </div>
            <button style={{
              background: 'linear-gradient(135deg, #ff0080 0%, #ff8c00 100%)',
              border: 'none',
              padding: '12px 28px',
              borderRadius: '12px',
              color: '#fff',
              fontWeight: '700',
              fontSize: '15px',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(255,0,128,0.4)',
              fontFamily: 'inherit'
            }}>
              Top Up
            </button>
          </div>
        </header>

        {/* Navigation */}
        <div style={{
          padding: '32px 48px',
          display: 'flex',
          gap: '16px'
        }}>
          {['discover', 'library', 'trending'].map(tab => (
            <button
              key={tab}
              onClick={() => setView(tab)}
              className="nav-btn"
              style={{
                background: view === tab ? 'rgba(255,0,128,0.2)' : 'rgba(255,255,255,0.05)',
                border: view === tab ? '1px solid rgba(255,0,128,0.5)' : '1px solid rgba(255,255,255,0.1)',
                padding: '12px 24px',
                borderRadius: '12px',
                color: '#fff',
                fontWeight: view === tab ? '700' : '500',
                fontSize: '16px',
                cursor: 'pointer',
                textTransform: 'capitalize',
                fontFamily: 'inherit'
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{ padding: '0 48px 32px' }}>
          <div style={{
            position: 'relative',
            maxWidth: '600px'
          }}>
            <Search style={{
              position: 'absolute',
              left: '20px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'rgba(255,255,255,0.5)'
            }} size={20} />
            <input
              type="text"
              placeholder="Search tracks, artists, genres..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '16px 20px 16px 52px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '16px',
                fontFamily: 'inherit',
                outline: 'none'
              }}
            />
          </div>
        </div>

        {/* Content Area */}
        {view === 'artist' && selectedArtist ? (
          <div style={{ padding: '0 48px 120px' }}>
            <button
              onClick={() => setView('discover')}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
                padding: '8px 16px',
                borderRadius: '8px',
                color: '#fff',
                cursor: 'pointer',
                marginBottom: '24px',
                fontFamily: 'inherit'
              }}
            >
              ← Back
            </button>
            
            {/* Artist Header */}
            <div style={{
              background: 'rgba(255,255,255,0.05)',
              borderRadius: '20px',
              padding: '40px',
              marginBottom: '40px',
              border: '1px solid rgba(255,255,255,0.1)',
              backdropFilter: 'blur(10px)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #ff0080 0%, #ff8c00 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '48px',
                  fontWeight: '900'
                }}>
                  {artistTracks[0]?.artist.charAt(0)}
                </div>
                <div>
                  <h2 style={{ fontSize: '42px', fontWeight: '900', margin: '0 0 12px 0' }}>
                    {artistTracks[0]?.artist}
                  </h2>
                  <div style={{ display: 'flex', gap: '32px', fontSize: '16px', color: 'rgba(255,255,255,0.7)' }}>
                    <div>
                      <div style={{ fontSize: '28px', fontWeight: '800', color: '#fff', fontFamily: 'Space Mono' }}>
                        ${artistTotalEarnings.toFixed(2)}
                      </div>
                      <div>Total Earnings</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '28px', fontWeight: '800', color: '#fff', fontFamily: 'Space Mono' }}>
                        {artistTotalPlays.toLocaleString()}
                      </div>
                      <div>Total Streams</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '28px', fontWeight: '800', color: '#fff', fontFamily: 'Space Mono' }}>
                        {artistTracks.length}
                      </div>
                      <div>Tracks</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Artist Tracks */}
            <h3 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '24px' }}>Tracks</h3>
            <div style={{ display: 'grid', gap: '16px' }}>
              {artistTracks.map((track, idx) => (
                <div
                  key={track.id}
                  className="track-card"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    borderRadius: '16px',
                    padding: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '20px',
                    border: '1px solid rgba(255,255,255,0.1)',
                    transition: 'all 0.3s ease',
                    animationDelay: `${idx * 0.05}s`
                  }}
                >
                  <img
                    src={track.cover}
                    alt={track.title}
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '12px',
                      objectFit: 'cover'
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '18px', fontWeight: '700', marginBottom: '4px' }}>
                      {track.title}
                    </div>
                    <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)' }}>
                      {track.genre} · {track.plays.toLocaleString()} streams
                    </div>
                  </div>
                  <div style={{
                    fontFamily: 'Space Mono',
                    fontSize: '16px',
                    fontWeight: '700',
                    color: '#00ff88'
                  }}>
                    ${track.streamPrice} USDC
                  </div>
                  <button
                    className="play-btn"
                    onClick={() => playTrack(track)}
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #ff0080 0%, #ff8c00 100%)',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 4px 16px rgba(255,0,128,0.3)'
                    }}
                  >
                    <Play size={20} fill="#fff" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ padding: '0 48px 120px' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '24px'
            }}>
              {filteredMusic.map((track, idx) => (
                <div
                  key={track.id}
                  className="track-card"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    borderRadius: '20px',
                    padding: '20px',
                    border: '1px solid rgba(255,255,255,0.1)',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer',
                    backdropFilter: 'blur(10px)',
                    animationDelay: `${idx * 0.05}s`
                  }}
                >
                  <div style={{ position: 'relative', marginBottom: '16px' }}>
                    <img
                      src={track.cover}
                      alt={track.title}
                      style={{
                        width: '100%',
                        aspectRatio: '1',
                        borderRadius: '16px',
                        objectFit: 'cover'
                      }}
                    />
                    <button
                      className="play-btn"
                      onClick={() => playTrack(track)}
                      style={{
                        position: 'absolute',
                        bottom: '12px',
                        right: '12px',
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #ff0080 0%, #ff8c00 100%)',
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 8px 24px rgba(255,0,128,0.5)'
                      }}
                    >
                      <Play size={24} fill="#fff" />
                    </button>
                  </div>

                  <h3 style={{
                    fontSize: '20px',
                    fontWeight: '700',
                    margin: '0 0 8px 0',
                    letterSpacing: '-0.3px'
                  }}>
                    {track.title}
                  </h3>

                  <div
                    onClick={() => viewArtistProfile(track.artistId)}
                    style={{
                      fontSize: '15px',
                      color: 'rgba(255,255,255,0.7)',
                      marginBottom: '12px',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                      textDecorationColor: 'rgba(255,255,255,0.3)'
                    }}
                  >
                    {track.artist}
                  </div>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: '12px',
                    borderTop: '1px solid rgba(255,255,255,0.1)'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <span style={{
                        fontSize: '13px',
                        padding: '4px 10px',
                        background: 'rgba(255,255,255,0.1)',
                        borderRadius: '6px',
                        color: 'rgba(255,255,255,0.8)'
                      }}>
                        {track.genre}
                      </span>
                      <button
                        onClick={() => toggleLike(track.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '4px'
                        }}
                      >
                        <Heart
                          size={18}
                          fill={likedTracks.has(track.id) ? '#ff0080' : 'none'}
                          color={likedTracks.has(track.id) ? '#ff0080' : 'rgba(255,255,255,0.5)'}
                        />
                      </button>
                    </div>
                    <div style={{
                      fontFamily: 'Space Mono',
                      fontSize: '15px',
                      fontWeight: '700',
                      color: '#00ff88'
                    }}>
                      ${track.streamPrice}
                    </div>
                  </div>

                  <div style={{
                    fontSize: '13px',
                    color: 'rgba(255,255,255,0.5)',
                    marginTop: '8px'
                  }}>
                    {track.plays.toLocaleString()} streams
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Player Bar */}
        {currentTrack && (
          <div style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            background: 'rgba(15, 12, 41, 0.95)',
            backdropFilter: 'blur(20px)',
            padding: '20px 48px',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
            zIndex: 1000,
            boxShadow: '0 -4px 24px rgba(0,0,0,0.3)'
          }}>
            <img
              src={currentTrack.cover}
              alt={currentTrack.title}
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '12px',
                objectFit: 'cover'
              }}
            />

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: '18px',
                fontWeight: '700',
                marginBottom: '4px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {currentTrack.title}
              </div>
              <div style={{
                fontSize: '14px',
                color: 'rgba(255,255,255,0.6)'
              }}>
                {currentTrack.artist}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <button style={{
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#fff'
              }}>
                <SkipBack size={20} />
              </button>

              <button
                onClick={togglePlay}
                style={{
                  background: 'linear-gradient(135deg, #ff0080 0%, #ff8c00 100%)',
                  border: 'none',
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 4px 16px rgba(255,0,128,0.4)'
                }}
              >
                {isPlaying ? <Pause size={24} fill="#fff" /> : <Play size={24} fill="#fff" />}
              </button>

              <button style={{
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#fff'
              }}>
                <SkipForward size={20} />
              </button>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              minWidth: '200px'
            }}>
              <span style={{ fontFamily: 'Space Mono', fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>
                {formatTime(currentTime)}
              </span>
              <div style={{
                flex: 1,
                height: '6px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '3px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${(currentTime / currentTrack.duration) * 100}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #ff0080 0%, #ff8c00 100%)',
                  borderRadius: '3px',
                  transition: 'width 0.3s ease'
                }} />
              </div>
              <span style={{ fontFamily: 'Space Mono', fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>
                {formatTime(currentTrack.duration)}
              </span>
            </div>

            <div style={{
              padding: '8px 16px',
              background: 'rgba(0,255,136,0.1)',
              borderRadius: '8px',
              fontFamily: 'Space Mono',
              fontSize: '14px',
              fontWeight: '700',
              color: '#00ff88',
              border: '1px solid rgba(0,255,136,0.3)'
            }}>
              Paid: ${currentTrack.streamPrice}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MusicMarketplace;

'use client'
import { useState, useRef, useEffect } from 'react'

export default function CyberMusicApp() {
  const [tracks, setTracks] = useState([])
  const [currentTrack, setCurrentTrack] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [isCrawling, setIsCrawling] = useState(false)
  const [crawlStatus, setCrawlStatus] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)
  const [error, setError] = useState('')
  const audioRef = useRef(null)

  const genres = ['all', 'electronic', 'lofi', 'ambient', 'jazz', 'elevator', 'funny']

  // Load initial tracks
  useEffect(() => {
    loadTracks()
  }, [])

  const loadTracks = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/crawl')
      const tracksData = await response.json()
      setTracks(tracksData)
      updateLastUpdated()
    } catch (err) {
      setError('Failed to load music library')
    } finally {
      setIsLoading(false)
    }
  }

  const startCrawl = async () => {
    try {
      setIsCrawling(true)
      setCrawlStatus('🔄 Scanning the web for new music...')
      
      const response = await fetch('/api/crawl?action=crawl')
      const result = await response.json()
      
      if (result.tracks) {
        setTracks(result.tracks)
        setCrawlStatus(`✅ Found ${result.newTracks} new tracks! Total: ${result.totalTracks}`)
        updateLastUpdated()
      } else {
        setCrawlStatus(result.message)
      }
      
      setTimeout(() => setCrawlStatus(''), 5000)
      
    } catch (err) {
      setCrawlStatus('❌ Crawl failed: ' + err.message)
    } finally {
      setIsCrawling(false)
    }
  }

  const updateLastUpdated = () => {
    setLastUpdated(new Date().toLocaleTimeString())
  }

  const filteredTracks = tracks.filter(track => {
    const matchesSearch = track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         track.artist.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesGenre = selectedGenre === 'all' || track.genre === selectedGenre
    return matchesSearch && matchesGenre
  })

  const playTrack = (track) => {
    setCurrentTrack(track)
    setIsPlaying(true)
    setProgress(0)
    
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play().catch(err => {
          setError('Failed to play track. Please try another one.')
        })
      }
    }, 100)
  }

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play().catch(err => {
          setError('Failed to play track')
        })
      }
      setIsPlaying(!isPlaying)
    }
  }

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const currentTime = audioRef.current.currentTime
      const duration = audioRef.current.duration
      setProgress((currentTime / duration) * 100)
    }
  }

  const handleAudioEnd = () => {
    setIsPlaying(false)
    setProgress(0)
  }

  const getGenreColor = (genre) => {
    const colors = {
      electronic: '#ff00ff',
      lofi: '#00ffff',
      ambient: '#00ff00',
      jazz: '#ff6600',
      elevator: '#ffff00',
      funny: '#ff00cc',
      all: '#ffffff'
    }
    return colors[genre] || '#ffffff'
  }

  return (
    <div className="cyber-container">
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 className="cyber-text" style={{ 
          fontSize: '4rem', 
          background: 'linear-gradient(135deg, #ff00ff, #00ffff, #ffff00)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: '900',
          marginBottom: '20px'
        }}>
          NEONSTREAM
        </h1>
        
        <div className="marquee-cyber">
          <marquee behavior="scroll" direction="left" scrollamount="6">
            🚀 LIVE MUSIC CRAWLER • {tracks.length} TRACKS • FREE LEGAL MUSIC • {lastUpdated ? `LAST SYNC: ${lastUpdated}` : 'SYNCING...'} 🚀
          </marquee>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="stats-bar-cyber">
        <div className="crawl-stats">
          <div className="stat-card">
            <div className="stat-number">{tracks.length}</div>
            <div className="stat-label">TOTAL TRACKS</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{new Set(tracks.map(t => t.source)).size}</div>
            <div className="stat-label">MUSIC SOURCES</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{isCrawling ? '🔄' : '✅'}</div>
            <div className="stat-label">CRAWL STATUS</div>
          </div>
        </div>
        
        <button 
          className="cyber-button"
          onClick={startCrawl}
          disabled={isCrawling}
          style={{
            background: isCrawling 
              ? 'linear-gradient(135deg, #666, #999)' 
              : 'linear-gradient(135deg, #00ff00, #00cc00)'
          }}
        >
          {isCrawling ? '🔄 CRAWLING...' : '🚀 CRAWL NEW MUSIC'}
        </button>
      </div>

      {crawlStatus && (
        <div className="crawl-status">
          <strong>{crawlStatus}</strong>
        </div>
      )}

      {/* Search and Filters */}
      <div style={{ textAlign: 'center', margin: '30px 0' }}>
        <input
          type="text"
          className="cyber-input"
          placeholder="🔍 SEARCH TRACKS OR ARTISTS..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        
        <div className="genre-tags-cyber">
          {genres.map(genre => (
            <div
              key={genre}
              className={`genre-tag-cyber ${selectedGenre === genre ? 'active' : ''}`}
              onClick={() => setSelectedGenre(genre)}
              style={{
                borderColor: getGenreColor(genre),
                background: selectedGenre === genre ? getGenreColor(genre) : 'transparent',
                color: selectedGenre === genre ? '#000' : getGenreColor(genre)
              }}
            >
              {genre.toUpperCase()}
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="error-cyber">
          {error}
          <button 
            onClick={() => setError('')} 
            className="cyber-button"
            style={{ marginLeft: '15px', padding: '8px 15px' }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Music Player */}
      {currentTrack && (
        <div className="music-player-cyber">
          <h3 className="cyber-text" style={{ color: '#ffff00', marginBottom: '20px', textAlign: 'center' }}>
            🎧 NOW PLAYING: <span style={{ color: '#ff00ff' }}>{currentTrack.title}</span> - <span style={{ color: '#00ffff' }}>{currentTrack.artist}</span>
          </h3>
          <div className="progress-bar-cyber">
            <div 
              className="progress-fill-cyber" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <button className="cyber-button" onClick={togglePlay}>
              {isPlaying ? '⏸️ PAUSE' : '▶️ PLAY'}
            </button>
            <button className="cyber-button" onClick={() => {
              if (audioRef.current) {
                audioRef.current.pause()
                audioRef.current.currentTime = 0
              }
              setIsPlaying(false)
              setProgress(0)
            }}>
              ⏹️ STOP
            </button>
            <div style={{ marginTop: '15px', color: '#00ff00', fontSize: '14px' }}>
              ⏱️ {currentTrack.duration} • 📁 {currentTrack.source} • 🎵 {currentTrack.genre.toUpperCase()} • ⭐ {currentTrack.popularity}%
            </div>
          </div>
          <audio
            ref={audioRef}
            src={currentTrack.url}
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleAudioEnd}
            onError={() => setError('Failed to load audio track')}
          />
        </div>
      )}

      {/* Track List */}
      <div>
        <h2 className="cyber-text" style={{ 
          fontSize: '2.5rem', 
          color: '#00ffff',
          marginBottom: '30px',
          textAlign: 'center'
        }}>
          LIVE MUSIC LIBRARY ({filteredTracks.length} TRACKS)
        </h2>
        
        {isLoading ? (
          <div className="loading-cyber">
            <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🌀</div>
            INITIALIZING CYBER CRAWLER...
          </div>
        ) : (
          <ul className="track-list-cyber">
            {filteredTracks.map(track => (
              <li
                key={track.id}
                className={`track-item-cyber ${currentTrack?.id === track.id ? 'playing' : ''}`}
                onClick={() => playTrack(track)}
              >
                <div className="track-artwork-cyber">
                  🎵
                </div>
                <div className="track-info-cyber">
                  <div className="track-title-cyber">{track.title}</div>
                  <div className="track-artist-cyber">🎤 {track.artist}</div>
                  <div className="track-meta-cyber">
                    <span>⏱️ {track.duration}</span>
                    <span>📁 {track.source}</span>
                    <span style={{ color: getGenreColor(track.genre) }}>
                      🎵 {track.genre.toUpperCase()}
                    </span>
                    <span>⭐ {track.popularity}%</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Footer */}
      <div style={{ 
        textAlign: 'center', 
        marginTop: '50px',
        padding: '30px',
        background: 'rgba(0, 0, 0, 0.6)',
        border: '2px solid #ff00ff',
        borderRadius: '15px'
      }}>
        <p className="cyber-text" style={{ color: '#ffff00', fontSize: '1.3rem' }}>
          💿 CYBER CRAWLER ACTIVE • 100% LEGAL MUSIC 💿
        </p>
        <p style={{ color: '#00ff00', fontSize: '14px', marginTop: '15px' }}>
          Real-time web crawling from: FreeMusicArchive • Incompetech • Royalty-Free Sources
        </p>
      </div>
    </div>
  )
}
// src/pages/Homepage.js
import React, { useState, useEffect, useRef } from "react";
import { FiSearch, FiMusic, FiHeart, FiPlay, FiPause, FiX, FiMenu } from "react-icons/fi";



function HomePage() {
    const [menuOpen, setMenuOpen] = useState(false); 
  const [tracks, setTracks] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentlyPlaying, setCurrentlyPlaying] = useState(null);
  const [activeTab, setActiveTab] = useState("songs");
  const [favorites, setFavorites] = useState(new Set());
  const audioRef = useRef(null);

  // Dark Orange Color Scheme
  const colors = {
    primary: '#ff7700',
    primaryDark: '#e65c00',
    primaryLight: '#ff9833',
    secondary: '#2d3748',
    accent: '#4a5568',
    background: '#1a202c',
    card: '#2d3748',
    text: '#e2e8f0',
    textSecondary: '#a0aec0'
  };

  // Stop any currently playing audio
  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setCurrentlyPlaying(null);
  };

  // Play track preview
  const playTrackPreview = (previewUrl, trackId) => {
    stopAudio();

    if (previewUrl) {
      if (currentlyPlaying === trackId) {
        setCurrentlyPlaying(null);
        return;
      }

      const audio = new Audio(previewUrl);
      audioRef.current = audio;
      
      audio.play()
        .then(() => setCurrentlyPlaying(trackId))
        .catch(err => console.error('Audio play failed:', err));

      audio.onended = () => {
        setCurrentlyPlaying(null);
        audioRef.current = null;
      };

      audio.onerror = () => {
        setCurrentlyPlaying(null);
        audioRef.current = null;
      };
    }
  };

  // Toggle favorites
  const toggleFavorite = (trackId, e) => {
    e.stopPropagation();
    const newFavorites = new Set(favorites);
    if (newFavorites.has(trackId)) {
      newFavorites.delete(trackId);
    } else {
      newFavorites.add(trackId);
    }
    setFavorites(newFavorites);
  };

  // Search iTunes API
  const searchMusic = async (query) => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    stopAudio();
    
    try {
      const [songsResponse, albumsResponse] = await Promise.all([
        fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=20`),
        fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=album&limit=12`)
      ]);

      const songsData = await songsResponse.json();
      const albumsData = await albumsResponse.json();
      
      setTracks(songsData.results || []);
      setAlbums(albumsData.results || []);
      
      if (!songsData.results?.length && !albumsData.results?.length) {
        setError("No results found. Try different keywords like 'pop', 'rock', or artist names!");
      }
      
    } catch (err) {
      setError("Failed to search. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  // Get featured music
  const getFeaturedMusic = async () => {
    try {
      const responses = await Promise.all([
        fetch('https://itunes.apple.com/search?term=top+2024&media=music&entity=album&limit=6'),
        fetch('https://itunes.apple.com/search?term=popular&media=music&entity=album&limit=6')
      ]);
      
      const data = await Promise.all(responses.map(res => res.json()));
      const allAlbums = data.flatMap(d => d.results || []);
      
      const uniqueAlbums = allAlbums.filter((album, index, self) =>
        index === self.findIndex(a => a.collectionId === album.collectionId)
      ).slice(0, 8);
      
      setAlbums(uniqueAlbums);
    } catch (err) {
      console.error("Featured music error:", err);
    }
  };

  useEffect(() => {
    getFeaturedMusic();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    searchMusic(searchQuery);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setTracks([]);
    setError(null);
    stopAudio();
  };

  const formatDuration = (milliseconds) => {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const filteredTracks = activeTab === "favorites" 
    ? tracks.filter(track => favorites.has(track.trackId))
    : tracks;

  return (
    <div style={{
      minHeight: '100vh',
      background: colors.background,
      color: colors.text,
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      padding: '0',
      margin: '0'
    }}>
      {/* Header */}
      {/* Header */}
{/* Header */}
{/* Header */}
<header
  style={{
    background: colors.secondary,
    padding: "1rem",
    borderBottom: `2px solid ${colors.primary}`,
    position: "sticky",
    top: 0,
    zIndex: 100,
  }}
>
  <div
    style={{
      maxWidth: "1200px",
      margin: "0 auto",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}
  >
    {/* Logo */}
    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <div
        style={{
          background: colors.primary,
          padding: "0.5rem",
          borderRadius: "10px",
          fontSize: "1.2rem",
        }}
      >
        🎵
      </div>
      <h1
        style={{
          fontSize: "1.8rem",
          fontWeight: 800,
          color: colors.primary,
          margin: 0,
        }}
      >
        BeatSphere
      </h1>
    </div>

    {/* Hamburger (mobile only) */}
    <button
      onClick={() => setMenuOpen(!menuOpen)}
      className="mobile-menu-btn"
      aria-label="Toggle menu"
      style={{
        display: "block",
        background: "none",
        border: "none",
        color: colors.text,
        fontSize: "1.8rem",
        cursor: "pointer",
      }}
    >
      {menuOpen ? <FiX /> : <FiMenu />}
    </button>

    {/* Desktop Menubar with search */}
    <nav
      className="desktop-nav"
      style={{
        display: "flex",
        gap: "1.5rem",
        alignItems: "center",
      }}
    >
      {/* Desktop search */}
      <form
        onSubmit={handleSearch}
        style={{
          display: "flex",
          gap: "0.5rem",
          maxWidth: "400px",
          position: "relative",
        }}
      >
        <div style={{ position: "relative", flex: 1 }}>
          <FiSearch
            style={{
              position: "absolute",
              left: "1rem",
              top: "50%",
              transform: "translateY(-50%)",
              color: colors.textSecondary,
              fontSize: "1.1rem",
            }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            style={{
              width: "100%",
              padding: "0.6rem 2.5rem 0.6rem 3rem",
              borderRadius: "25px",
              border: `2px solid ${colors.accent}`,
              background: colors.card,
              color: colors.text,
              fontSize: "1rem",
              outline: "none",
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              style={{
                position: "absolute",
                right: "1rem",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                color: colors.textSecondary,
                cursor: "pointer",
                fontSize: "1.1rem",
              }}
            >
              <FiX />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "0.6rem 1rem",
            background: colors.primary,
            border: "none",
            borderRadius: "25px",
            color: "white",
            fontWeight: "600",
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? "..." : "Go"}
        </button>
      </form>
    </nav>
  </div>

  {/* Mobile Search Overlay Only */}
  {menuOpen && (
    <>
      {/* Semi-transparent overlay */}
      <div
        onClick={() => setMenuOpen(false)}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.5)",
          zIndex: 998,
        }}
      />

      {/* Floating search bar */}
      <div
        style={{
          position: "fixed",
          top: "1rem",
          left: "50%",
          transform: "translateX(-50%)",
          width: "90%",
          maxWidth: "400px",
          zIndex: 999,
        }}
      >
        <form
          onSubmit={handleSearch}
          style={{
            display: "flex",
            gap: "0.5rem",
          }}
        >
          <div style={{ position: "relative", flex: 1 }}>
            <FiSearch
              style={{
                position: "absolute",
                left: "1rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: colors.textSecondary,
                fontSize: "1.1rem",
              }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              style={{
                width: "100%",
                padding: "0.6rem 2.5rem 0.6rem 3rem",
                borderRadius: "25px",
                border: `2px solid ${colors.accent}`,
                background: colors.card,
                color: colors.text,
                fontSize: "1rem",
                outline: "none",
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={clearSearch}
                style={{
                  position: "absolute",
                  right: "1rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: colors.textSecondary,
                  cursor: "pointer",
                  fontSize: "1.1rem",
                }}
              >
                <FiX />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "0.6rem 1rem",
              background: colors.primary,
              border: "none",
              borderRadius: "25px",
              color: "white",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "..." : "Go"}
          </button>
        </form>
      </div>
    </>
  )}

  {/* Responsive CSS */}
  <style>{`
    @media (max-width: 768px) {
      .desktop-nav { display: none !important; }
      .mobile-menu-btn { display: block !important; }
    }
    @media (min-width: 769px) {
      .mobile-menu-btn { display: none !important; }
    }
  `}</style>
</header>







      {/* Main Content */}
      <main style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem',
        paddingBottom: '4rem'
      }}>
        {/* Hero Section */}
        {!tracks.length && !loading && !error && (
          <div style={{
            textAlign: 'center',
            padding: '3rem 1rem',
            background: colors.card,
            borderRadius: '15px',
            marginBottom: '2rem'
          }}>
            <div style={{ 
              fontSize: '3rem', 
              marginBottom: '1rem',
              color: colors.primary 
            }}>🎧</div>
            <h2 style={{
              fontSize: '1.8rem',
              marginBottom: '1rem',
              color: colors.text
            }}>
              Discover Music Instantly
            </h2>
            <p style={{
              fontSize: '1rem',
              color: colors.textSecondary,
              marginBottom: '2rem',
              maxWidth: '500px',
              margin: '0 auto'
            }}>
              Search for your favorite artists, songs, or albums. No login required.
            </p>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div style={{
            background: 'linear-gradient(135deg, #e53e3e 0%, #c53030 100%)',
            padding: '1rem',
            borderRadius: '10px',
            marginBottom: '2rem',
            textAlign: 'center',
            border: `1px solid #e53e3e`
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Tabs */}
        {(tracks.length > 0 || albums.length > 0) && (
          <div style={{
            display: 'flex',
            gap: '0.5rem',
            marginBottom: '2rem',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={() => setActiveTab("songs")}
              style={{
                padding: '0.7rem 1.2rem',
                background: activeTab === "songs" ? colors.primary : colors.card,
                border: 'none',
                borderRadius: '20px',
                color: 'white',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '0.9rem'
              }}
            >
              🎵 Songs ({tracks.length})
            </button>
            <button
              onClick={() => setActiveTab("albums")}
              style={{
                padding: '0.7rem 1.2rem',
                background: activeTab === "albums" ? colors.primary : colors.card,
                border: 'none',
                borderRadius: '20px',
                color: 'white',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '0.9rem'
              }}
            >
              💿 Albums ({albums.length})
            </button>
            <button
              onClick={() => setActiveTab("favorites")}
              style={{
                padding: '0.7rem 1.2rem',
                background: activeTab === "favorites" ? colors.primary : colors.card,
                border: 'none',
                borderRadius: '20px',
                color: 'white',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '0.9rem'
              }}
            >
              ❤️ Favorites ({favorites.size})
            </button>
          </div>
        )}

        {/* Results Grid */}
        {/* CSS for mobile-only margin */}
<style>
{`
  .track-card {
    margin-right: 0;
  }

  @media (max-width: 350px) {
    .track-card {
      margin-right: 38px;
    }
  }
`}
</style>

<div style={{
  display: 'grid',
  gap: '1rem',
  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))'
}}>

  {/* Songs */}
  {activeTab === "songs" && tracks.map((track) => (
    <div key={track.trackId} className="track-card" style={{
      background: colors.card,
      borderRadius: '12px',
      padding: '1rem',
      border: `1px solid ${colors.accent}`,
      transition: 'all 0.2s ease',
      cursor: 'pointer'
    }}>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <img 
          src={track.artworkUrl100?.replace('100x100', '150x150')} 
          alt={track.trackName}
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '8px',
            objectFit: 'cover'
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ 
            margin: '0 0 0.3rem 0', 
            fontSize: '0.95rem',
            color: colors.text,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}>
            {track.trackName}
          </h3>
          <p style={{ 
            margin: '0 0 0.3rem 0', 
            color: colors.textSecondary, 
            fontSize: '0.85rem',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}>
            {track.artistName}
          </p>
          <p style={{ 
            margin: 0, 
            color: colors.textSecondary, 
            fontSize: '0.8rem' 
          }}>
            {formatDuration(track.trackTimeMillis)}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.3rem', flexDirection: 'column' }}>
          <button
            onClick={() => playTrackPreview(track.previewUrl, track.trackId)}
            style={{
              padding: '0.4rem',
              background: currentlyPlaying === track.trackId ? colors.primaryDark : colors.primary,
              border: 'none',
              borderRadius: '6px',
              color: 'white',
              cursor: 'pointer',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {currentlyPlaying === track.trackId ? <FiPause size={14} /> : <FiPlay size={14} />}
          </button>
          <button
            onClick={(e) => toggleFavorite(track.trackId, e)}
            style={{
              padding: '0.4rem',
              background: favorites.has(track.trackId) ? colors.primary : colors.accent,
              border: 'none',
              borderRadius: '6px',
              color: 'white',
              cursor: 'pointer',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <FiHeart size={14} />
          </button>
        </div>
      </div>
    </div>
  ))}

  {/* Albums */}
  {activeTab === "albums" && albums.map((album) => (
    <div key={album.collectionId} className="track-card" style={{
      background: colors.card,
      borderRadius: '12px',
      padding: '1rem',
      border: `1px solid ${colors.accent}`,
      textAlign: 'center'
    }}>
      <img 
        src={album.artworkUrl100?.replace('100x100', '200x200')} 
        alt={album.collectionName}
        style={{
          width: '100%',
          height: '150px',
          borderRadius: '8px',
          objectFit: 'cover',
          marginBottom: '0.8rem'
        }}
      />
      <h3 style={{ 
        margin: '0 0 0.3rem 0', 
        fontSize: '0.95rem',
        color: colors.text,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
      }}>
        {album.collectionName}
      </h3>
      <p style={{ 
        margin: '0 0 0.5rem 0', 
        color: colors.textSecondary, 
        fontSize: '0.85rem',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
      }}>
        {album.artistName}
      </p>
      <p style={{ 
        margin: 0, 
        color: colors.textSecondary, 
        fontSize: '0.8rem' 
      }}>
        {album.trackCount} tracks • {album.primaryGenreName}
      </p>
    </div>
  ))}

  {/* Favorites */}
  {activeTab === "favorites" && filteredTracks.map((track) => (
    <div key={track.trackId} className="track-card" style={{
      background: colors.card,
      borderRadius: '12px',
      padding: '1rem',
      border: `2px solid ${colors.primary}`,
      transition: 'all 0.2s ease'
    }}>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <img 
          src={track.artworkUrl100?.replace('100x100', '150x150')} 
          alt={track.trackName}
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '8px',
            objectFit: 'cover'
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ 
            margin: '0 0 0.3rem 0', 
            fontSize: '0.95rem',
            color: colors.text,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}>
            {track.trackName}
          </h3>
          <p style={{ 
            margin: '0 0 0.3rem 0', 
            color: colors.textSecondary, 
            fontSize: '0.85rem' 
          }}>
            {track.artistName}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.3rem', flexDirection: 'column' }}>
          <button
            onClick={() => playTrackPreview(track.previewUrl, track.trackId)}
            style={{
              padding: '0.4rem',
              background: currentlyPlaying === track.trackId ? colors.primaryDark : colors.primary,
              border: 'none',
              borderRadius: '6px',
              color: 'white',
              cursor: 'pointer',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {currentlyPlaying === track.trackId ? <FiPause size={14} /> : <FiPlay size={14} />}
          </button>
          <button
            onClick={(e) => toggleFavorite(track.trackId, e)}
            style={{
              padding: '0.4rem',
              background: colors.primaryDark,
              border: 'none',
              borderRadius: '6px',
              color: 'white',
              cursor: 'pointer',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <FiHeart size={14} />
          </button>
        </div>
      </div>
    </div>
  ))}

</div>


        {/* Loading Animation */}
        {loading && (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            color: colors.textSecondary
          }}>
            <div style={{
              fontSize: '2rem',
              marginBottom: '1rem',
              animation: 'pulse 1.5s infinite',
              color: colors.primary
            }}>
              🎵
            </div>
            <p>Searching for music...</p>
          </div>
        )}

        {/* Empty States */}
        {!loading && activeTab === "favorites" && favorites.size === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            color: colors.textSecondary
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>❤️</div>
            <p>No favorites yet. Click the heart icon to add songs to your favorites!</p>
          </div>
        )}
      </main>

      {/* Global Styles */}
      <style>
        {`
          @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
          }
          
          * {
            box-sizing: border-box;
          }
          
          body {
            margin: 0;
            padding: 0;
            background: ${colors.background};
          }
          
          input::placeholder {
            color: ${colors.textSecondary};
          }
          
          input:focus {
            outline: none;
            border-color: ${colors.primary} !important;
          }
        `}
      </style>
    </div>
  );
}

export default HomePage;
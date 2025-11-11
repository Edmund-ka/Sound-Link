/**
 * Comprehensive list of music genres for user selection
 */
export const MUSIC_GENRES = [
  { id: 'pop', name: 'Pop', emoji: '🎤' },
  { id: 'rock', name: 'Rock', emoji: '🎸' },
  { id: 'hip-hop', name: 'Hip Hop', emoji: '🎧' },
  { id: 'r&b', name: 'R&B', emoji: '🎵' },
  { id: 'country', name: 'Country', emoji: '🤠' },
  { id: 'jazz', name: 'Jazz', emoji: '🎷' },
  { id: 'electronic', name: 'Electronic', emoji: '🎹' },
  { id: 'dance', name: 'Dance', emoji: '💃' },
  { id: 'indie', name: 'Indie', emoji: '🎨' },
  { id: 'alternative', name: 'Alternative', emoji: '🎭' },
  { id: 'classical', name: 'Classical', emoji: '🎻' },
  { id: 'metal', name: 'Metal', emoji: '🤘' },
  { id: 'reggae', name: 'Reggae', emoji: '🌴' },
  { id: 'latin', name: 'Latin', emoji: '🎺' },
  { id: 'soul', name: 'Soul', emoji: '💫' },
  { id: 'funk', name: 'Funk', emoji: '🕺' },
  { id: 'blues', name: 'Blues', emoji: '🎼' },
  { id: 'folk', name: 'Folk', emoji: '🪕' },
  { id: 'punk', name: 'Punk', emoji: '⚡' },
  { id: 'disco', name: 'Disco', emoji: '✨' },
  { id: 'house', name: 'House', emoji: '🏠' },
  { id: 'techno', name: 'Techno', emoji: '🔊' },
  { id: 'trap', name: 'Trap', emoji: '🔥' },
  { id: 'dubstep', name: 'Dubstep', emoji: '🌊' },
  { id: 'edm', name: 'EDM', emoji: '🎆' },
  { id: 'k-pop', name: 'K-Pop', emoji: '🇰🇷' },
  { id: 'afrobeats', name: 'Afrobeats', emoji: '🌍' },
  { id: 'gospel', name: 'Gospel', emoji: '🙏' },
  { id: 'opera', name: 'Opera', emoji: '🎭' },
  { id: 'ambient', name: 'Ambient', emoji: '🌙' },
];

/**
 * Normalize Spotify genre names to match our genre list
 * @param {string} spotifyGenre - Raw Spotify genre string
 * @returns {string|null} Normalized genre ID or null
 */
export const normalizeSpotifyGenre = (spotifyGenre) => {
  if (!spotifyGenre) return null;
  
  const genre = spotifyGenre.toLowerCase().trim();
  
  // Direct matches
  const directMatch = MUSIC_GENRES.find(g => genre.includes(g.id.toLowerCase()));
  if (directMatch) return directMatch.id;
  
  // Special mappings
  const mappings = {
    'rap': 'hip-hop',
    'hiphop': 'hip-hop',
    'rhythm and blues': 'r&b',
    'rnb': 'r&b',
    'country music': 'country',
    'edm': 'electronic',
    'electro': 'electronic',
    'electronic dance': 'electronic',
    'alternative rock': 'alternative',
    'alt': 'alternative',
    'heavy metal': 'metal',
    'hard rock': 'metal',
    'classic rock': 'rock',
    'rock and roll': 'rock',
    'indie rock': 'indie',
    'indie pop': 'indie',
    'k-pop': 'k-pop',
    'kpop': 'k-pop',
    'afrobeat': 'afrobeats',
    'latin pop': 'latin',
    'reggaeton': 'latin',
    'salsa': 'latin',
    'bachata': 'latin',
  };
  
  for (const [key, value] of Object.entries(mappings)) {
    if (genre.includes(key)) {
      return value;
    }
  }
  
  return null;
};

/**
 * Extract and normalize genres from Spotify data
 * @param {Array<string>} spotifyGenres - Array of Spotify genre strings
 * @returns {Array<string>} Array of normalized genre IDs
 */
export const extractNormalizedGenres = (spotifyGenres = []) => {
  if (!Array.isArray(spotifyGenres)) return [];
  
  const normalizedSet = new Set();
  
  spotifyGenres.forEach(spotifyGenre => {
    const normalized = normalizeSpotifyGenre(spotifyGenre);
    if (normalized) {
      normalizedSet.add(normalized);
    }
  });
  
  return Array.from(normalizedSet);
};


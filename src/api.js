export const API_BASE = 'https://imdbapi.dev';
export const FALLBACK_API = 'https://api.tvmaze.com';
export const PAGE_SIZE = 50;

const cache = new Map();

export function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}

function transformTVMaze(show) {
  if (!show) return null;
  return {
    id: `tv_${show.id}`,
    imdbId: show.externals?.imdb || null,
    title: show.name || 'Unknown',
    year: show.premiered ? parseInt(show.premiered) : null,
    rating: show.rating?.average ? parseFloat(show.rating.average).toFixed(1) : null,
    genres: show.genres || [],
    type: show.type === 'Animation' ? 'animation' :
          (show.type === 'Reality' || show.type === 'Talk Show') ? 'tvSeries' :
          show.genres?.includes('Video Game') ? 'videoGame' : 'tvSeries',
    image: show.image?.medium || show.image?.original || null,
    summary: show.summary ? show.summary.replace(/<[^>]*>/g, '') : 'No description available.',
    language: show.language || 'English',
    status: show.status || 'Unknown',
    network: show.network?.name || show.webChannel?.name || 'Unknown',
    runtime: show.runtime || show.averageRuntime || null,
  };
}

function transformIMDb(item) {
  return {
    id: item.id || item.imdb_id || `imdb_${Math.random()}`,
    imdbId: item.id || item.imdb_id,
    title: item.title || item.primaryTitle || 'Unknown',
    year: item.year || item.startYear || null,
    rating: item.rating?.aggregate || item.averageRating || null,
    genres: item.genres || item.genre || [],
    type: item.type || item.titleType || 'movie',
    image: item.primaryImage?.url || item.image || null,
    summary: item.description || item.plot || 'No description available.',
    language: item.language || null,
    status: item.status || null,
    network: item.network || null,
    runtime: item.runtimeMinutes || item.runtime || null,
  };
}

const MOCK_TITLES = ['The Dark Knight', 'Breaking Bad', 'Game of Thrones', 'Inception',
  'The Witcher', 'Stranger Things', 'The Crown', 'Dune', 'Avatar', 'Interstellar',
  'Oppenheimer', 'Succession', 'The Boys', 'House of the Dragon', 'Squid Game',
  'Money Heist', 'Narcos', 'Mindhunter', 'Chernobyl', 'True Detective'];
const MOCK_GENRES = [['Drama'], ['Action', 'Thriller'], ['Sci-Fi'], ['Crime'], ['Mystery']];
const MOCK_TYPES = ['movie', 'tvSeries', 'movie', 'tvSeries', 'tvSeries'];

export function getMockItems(page, type = 'all') {
  return Array.from({ length: PAGE_SIZE }, (_, i) => {
    const idx = (page - 1) * PAGE_SIZE + i;
    const typeVal = type !== 'all' ? type : MOCK_TYPES[idx % MOCK_TYPES.length];
    
    const seed = `${typeVal}_${idx + 100}`;
    const imgUrl = `https://picsum.photos/seed/${seed}/400/600`;

    return {
      id: `mock_${typeVal}_${idx}`,
      title: `${MOCK_TITLES[idx % MOCK_TITLES.length]}${page > 1 ? ` (${2000 + (idx % 24)})` : ''}`,
      year: 2000 + (idx % 24),
      rating: (6 + Math.random() * 3).toFixed(1),
      genres: MOCK_GENRES[idx % MOCK_GENRES.length],
      type: typeVal,
      image: imgUrl,
      summary: 'A critically acclaimed production that captivates audiences with its compelling narrative and outstanding performances.',
      language: 'English',
      status: 'Ended',
      network: typeVal === 'videoGame' ? 'PlayStation' : 'HBO',
      runtime: 45 + (idx % 60),
    };
  });
}

export const API = {
  async fetchPage(page, type = 'all') {
    const key = `page_${page}_${type}`;
    if (cache.has(key)) return cache.get(key);
 
    try {
      const typeParam = type !== 'all' ? `&type=${type}` : '';
      const r = await fetch(`${API_BASE}/v1/titles?page=${page}&limit=${PAGE_SIZE}${typeParam}`, { signal: AbortSignal.timeout(6000) });
      if (r.ok) {
        const data = await r.json();
        const items = (data.results || data.titles || data || []).map(transformIMDb);
        if (items.length) { cache.set(key, items); return items; }
      }
    } catch {}
 
    if (type === 'all' || type === 'tvSeries') {
      try {
        const tvPage = Math.floor(((page - 1) * PAGE_SIZE) / 250);
        const tvKey = `tvmaze_${tvPage}`;
        let shows;
        if (cache.has(tvKey)) {
          shows = cache.get(tvKey);
        } else {
          const r = await fetch(`${FALLBACK_API}/shows?page=${tvPage}`, { signal: AbortSignal.timeout(8000) });
          if (!r.ok) throw new Error();
          shows = (await r.json()).map(transformTVMaze);
          cache.set(tvKey, shows);
        }
        const offset = ((page - 1) * PAGE_SIZE) % 250;
        const slice = shows.slice(offset, offset + PAGE_SIZE);
        if (slice.length) {
          const result = slice.length >= PAGE_SIZE ? slice : [...slice, ...getMockItems(page, type).slice(0, PAGE_SIZE - slice.length)];
          cache.set(key, result);
          return result;
        }
      } catch {}
    }
 
    const mock = getMockItems(page, type);
    cache.set(key, mock);
    return mock;
  },
 
  async search(query) {
    const key = `search_${query}`;
    if (cache.has(key)) return cache.get(key);
 
    try {
      const r = await fetch(`${API_BASE}/v1/search?query=${encodeURIComponent(query)}&limit=30`, { signal: AbortSignal.timeout(6000) });
      if (r.ok) {
        const data = await r.json();
        const items = (data.results || data || []).map(transformIMDb);
        if (items.length) { cache.set(key, items); return items; }
      }
    } catch {}
 
    try {
      const r = await fetch(`${FALLBACK_API}/search/shows?q=${encodeURIComponent(query)}`, { signal: AbortSignal.timeout(6000) });
      if (r.ok) {
        const data = await r.json();
        const items = data.map(d => transformTVMaze(d.show)).filter(Boolean);
        cache.set(key, items);
        return items;
      }
    } catch {}
 
    return getMockItems(1).filter(m =>
      m.title.toLowerCase().includes(query.toLowerCase()) ||
      String(m.year).includes(query) ||
      m.id.includes(query)
    );
  },
 
  async fetchById(id) {
    const key = `title_${id}`;
    if (cache.has(key)) return cache.get(key);
    try {
      const r = await fetch(`${API_BASE}/v1/title/${id}`, { signal: AbortSignal.timeout(5000) });
      if (r.ok) { const d = await r.json(); cache.set(key, transformIMDb(d)); return cache.get(key); }
    } catch {}
    return null;
  }
};

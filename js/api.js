// ===================== Ticketmaster Discovery API =====================
// 1. Зареєструйся безкоштовно: https://developer.ticketmaster.com/
// 2. My Apps → скопіюй "Consumer Key"
// 3. Встав його сюди замість рядка нижче
export const API_KEY = 'ВСТАВ_СВІЙ_КЛЮЧ_ТУТ';

const BASE_URL = 'https://app.ticketmaster.com/discovery/v2';
export const PER_PAGE = 20;

export function hasApiKey() {
  return API_KEY && !API_KEY.startsWith('ВСТАВ');
}

// Список подій (пошук + країна + сторінка)
export async function fetchEvents({ keyword = '', countryCode = '', page = 0 } = {}) {
  const params = new URLSearchParams({
    apikey: API_KEY,
    size: PER_PAGE,
    page,
    sort: 'date,asc',
  });
  if (keyword) params.append('keyword', keyword);
  if (countryCode) params.append('countryCode', countryCode);

  const response = await fetch(`${BASE_URL}/events.json?${params}`);

  if (!response.ok) {
    throw new Error(`Помилка сервера: ${response.status}`);
  }

  const data = await response.json();

  return {
    events: data._embedded?.events ?? [],
    totalPages: data.page?.totalPages ?? 0,
  };
}

// Одна подія за id (для модалки)
export async function fetchEventById(id) {
  const response = await fetch(`${BASE_URL}/events/${id}.json?apikey=${API_KEY}`);
  if (!response.ok) {
    throw new Error(`Помилка сервера: ${response.status}`);
  }
  return response.json();
}

import { getCorsHeaders, isDisallowedOrigin } from './_cors.js';

export const config = { runtime: 'edge' };
const CACHE_CONTROL = 'public, max-age=300, s-maxage=900, stale-while-revalidate=300, stale-if-error=1800';

export default async function handler(req) {
  const cors = getCorsHeaders(req);
  if (isDisallowedOrigin(req)) return new Response(JSON.stringify({ error: 'Origin not allowed' }), { status: 403, headers: { 'Content-Type': 'application/json', ...cors } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'GET') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { 'Content-Type': 'application/json', ...cors, Allow: 'GET, OPTIONS' } });
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return new Response(JSON.stringify({ error: 'Google Weather API is not configured' }), { status: 503, headers: { 'Content-Type': 'application/json', ...cors, 'Cache-Control': 'no-store' } });
  const url = new URL(req.url);
  const lat = Number(url.searchParams.get('lat'));
  const lon = Number(url.searchParams.get('lon'));
  const days = Math.min(10, Math.max(1, Number(url.searchParams.get('days') || 5)));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return new Response(JSON.stringify({ error: 'lat and lon must be valid coordinates' }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const params = new URLSearchParams({ key, 'location.latitude': String(lat), 'location.longitude': String(lon), days: String(days), pageSize: String(days), unitsSystem: 'METRIC' });
  const upstream = await fetch(`https://weather.googleapis.com/v1/forecast/days:lookup?${params}`, { headers: { 'User-Agent': 'WorldMonitor/1.0 weather forecast' } });
  if (!upstream.ok) return new Response(JSON.stringify({ error: 'Google Weather API request failed' }), { status: upstream.status >= 500 ? 502 : upstream.status, headers: { 'Content-Type': 'application/json', ...cors, 'Cache-Control': 'no-store' } });
  const data = await upstream.json();
  return new Response(JSON.stringify({ source: 'Google Weather API / WeatherNext', fetchedAt: new Date().toISOString(), ...data }), { status: 200, headers: { 'Content-Type': 'application/json', ...cors, 'Cache-Control': CACHE_CONTROL } });
}

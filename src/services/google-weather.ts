import { toApiUrl } from '@/services/runtime';

export interface GoogleWeatherForecastDay {
  interval?: { startTime?: string; endTime?: string };
  displayDate?: { year?: number; month?: number; day?: number };
  daytimeForecast?: { weatherCondition?: { description?: { text?: string }; iconBaseUri?: string } };
  nighttimeForecast?: { weatherCondition?: { description?: { text?: string }; iconBaseUri?: string } };
  maxTemperature?: { degrees?: number; unit?: string };
  minTemperature?: { degrees?: number; unit?: string };
  precipitation?: { probability?: { percent?: number }; qpf?: { quantity?: number; unit?: string } };
  wind?: { daytime?: { speed?: { value?: number; unit?: string }; direction?: { degrees?: number } } };
}

export interface GoogleWeatherForecast {
  source: string;
  fetchedAt: string;
  forecastDays: GoogleWeatherForecastDay[];
  timeZone?: { id?: string };
}

export async function fetchGoogleWeatherForecast(lat: number, lon: number, days = 5): Promise<GoogleWeatherForecast> {
  const params = new URLSearchParams({ lat: String(lat), lon: String(lon), days: String(Math.min(10, Math.max(1, days))) });
  const response = await fetch(toApiUrl(`/api/weather-forecast?${params}`), { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Google weather forecast failed: ${response.status}`);
  return response.json() as Promise<GoogleWeatherForecast>;
}

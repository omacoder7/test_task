import type { WeatherData, Location } from '@/types/weather';

const API_BASE_URL = 'https://api.openweathermap.org/data/2.5';

export class WeatherApiService {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getWeatherByCoords(lat: number, lon: number): Promise<WeatherData> {
    const response = await fetch(
      `${API_BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`
    );
    if (!response.ok) {
      throw new Error(`Failed to fetch weather: ${response.statusText}`);
    }
    return await response.json();
  }

  async getWeatherByCityName(cityName: string): Promise<WeatherData> {
    const response = await fetch(
      `${API_BASE_URL}/weather?q=${encodeURIComponent(cityName)}&appid=${this.apiKey}&units=metric`
    );
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || `Failed to fetch weather for ${cityName}`);
    }
    return await response.json();
  }

  async searchCity(query: string): Promise<Location[]> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/weather?q=${encodeURIComponent(query)}&appid=${this.apiKey}`
      );
      if (!response.ok) {
        return [];
      }
      const data: WeatherData = await response.json();
      return [{
        id: `city-${data.id}`,
        name: data.name,
        country: data.sys.country,
        lat: data.coord.lat,
        lon: data.coord.lon
      }];
    } catch (error) {
      return [];
    }
  }

  getWeatherIconUrl(iconCode: string): string {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  }

  getWindDirection(degrees: number): string {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
  }

  getWeatherDescription(weather: WeatherData): string {
    const conditions = weather.weather.map(w => w.description).join(', ');
    const windSpeed = weather.wind.speed;
    let windDescription = '';
    
    if (windSpeed < 0.5) {
      windDescription = 'Calm';
    } else if (windSpeed < 3.3) {
      windDescription = 'Light breeze';
    } else if (windSpeed < 5.5) {
      windDescription = 'Gentle breeze';
    } else if (windSpeed < 7.9) {
      windDescription = 'Moderate breeze';
    } else if (windSpeed < 10.7) {
      windDescription = 'Fresh breeze';
    } else {
      windDescription = 'Strong breeze';
    }
    
    return `${conditions}. ${windDescription}.`;
  }
}


import type { WeatherWidgetConfig } from '@/types/weather';

const STORAGE_KEY = 'weather-widget-config';

export class StorageService {
  saveConfig(config: WeatherWidgetConfig): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch (error) {
      console.error('Failed to save config to localStorage:', error);
    }
  }

  loadConfig(): WeatherWidgetConfig | null {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return null;
      return JSON.parse(data);
    } catch (error) {
      console.error('Failed to load config from localStorage:', error);
      return null;
    }
  }

  clearConfig(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear config from localStorage:', error);
    }
  }
}


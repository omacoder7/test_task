<template>
  <div class="weather-widget">
    <div class="weather-widget__header">
      <button
        @click="showSettings = !showSettings"
        class="weather-widget__settings-btn"
        aria-label="Toggle settings"
      >
        ⚙️
      </button>
    </div>

    <WeatherSettings
      v-if="showSettings"
      :locations="locations"
      :api-service="apiService"
      @close="showSettings = false"
      @remove="handleRemoveLocation"
      @add="handleAddLocation"
      @reorder="handleReorderLocations"
      class="weather-widget__settings"
    />

    <div v-if="!showSettings" class="weather-widget__content">
      <div v-if="!apiKey" class="weather-widget__error">
        <p><strong>Error:</strong> API key is not configured. Please provide an API key from OpenWeatherMap.</p>
        <p>Usage: <code>&lt;weather-widget api-key="YOUR_API_KEY"&gt;&lt;/weather-widget&gt;</code></p>
      </div>
      <div v-else-if="locations.length === 0" class="weather-widget__empty">
        <p>No locations added. Please add a location in settings.</p>
      </div>
      <template v-else>
        <WeatherCard
          v-for="location in locations"
          :key="location.id"
          :location="location"
          :weather-data="weatherDataMap[location.id] || null"
          :api-service="apiService"
        />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import type { WeatherData, Location, WeatherWidgetConfig } from '@/types/weather';
import { WeatherApiService } from '@/services/weatherApi';
import { StorageService } from '@/services/storage';
import { GeolocationService } from '@/services/geolocation';
import WeatherCard from './WeatherCard.vue';
import WeatherSettings from './WeatherSettings.vue';

interface Props {
  apiKey?: string;
}

const props = withDefaults(defineProps<Props>(), {
  apiKey: ''
});

const showSettings = ref(false);
const locations = ref<Location[]>([]);
const weatherDataMap = ref<Record<string, WeatherData>>({});
const isLoading = ref(false);

const apiService = new WeatherApiService(props.apiKey);
const storageService = new StorageService();
const geolocationService = new GeolocationService();

const loadConfig = () => {
  const saved = storageService.loadConfig();
  if (saved && saved.locations.length > 0) {
    locations.value = saved.locations;
    return true;
  }
  return false;
};

const saveConfig = () => {
  const config: WeatherWidgetConfig = {
    locations: locations.value,
    apiKey: props.apiKey
  };
  storageService.saveConfig(config);
};

const fetchWeatherForLocation = async (location: Location) => {
  try {
    let data: WeatherData;
    
    if (location.lat !== undefined && location.lon !== undefined) {
      data = await apiService.getWeatherByCoords(location.lat, location.lon);
    } else {
      data = await apiService.getWeatherByCityName(
        `${location.name},${location.country}`
      );
      // Update location with coordinates from API
      location.lat = data.coord.lat;
      location.lon = data.coord.lon;
    }
    
    weatherDataMap.value[location.id] = data;
  } catch (error) {
    console.error(`Failed to fetch weather for ${location.name}:`, error);
  }
};

const fetchWeatherForAllLocations = async () => {
  isLoading.value = true;
  try {
    await Promise.all(
      locations.value.map(location => fetchWeatherForLocation(location))
    );
    saveConfig();
  } finally {
    isLoading.value = false;
  }
};

const handleAddLocation = (location: Location) => {
  locations.value.push(location);
  saveConfig();
  fetchWeatherForLocation(location);
};

const handleRemoveLocation = (id: string) => {
  locations.value = locations.value.filter(loc => loc.id !== id);
  delete weatherDataMap.value[id];
  saveConfig();
};

const handleReorderLocations = (newOrder: Location[]) => {
  locations.value = newOrder;
  saveConfig();
};

const initializeWithGeolocation = async () => {
  try {
    const coords = await geolocationService.getCurrentPosition();
    const weatherData = await apiService.getWeatherByCoords(
      coords.latitude,
      coords.longitude
    );
    
    const location: Location = {
      id: `geo-${Date.now()}`,
      name: weatherData.name,
      country: weatherData.sys.country,
      lat: coords.latitude,
      lon: coords.longitude
    };
    
    locations.value = [location];
    weatherDataMap.value[location.id] = weatherData;
    saveConfig();
  } catch (error) {
    console.error('Failed to get geolocation:', error);
    // Fallback to default locations if geolocation fails
    if (locations.value.length === 0) {
      // You can add default locations here if needed
    }
  }
};

watch(() => props.apiKey, (newKey) => {
  if (newKey) {
    // Update API service with new key
    (apiService as any).apiKey = newKey;
  }
});

onMounted(async () => {
  if (!props.apiKey) {
    console.warn('Weather Widget: API key is not provided');
    return;
  }

  const hasConfig = loadConfig();
  
  if (hasConfig && locations.value.length > 0) {
    await fetchWeatherForAllLocations();
  } else {
    await initializeWithGeolocation();
  }
  
  // Refresh weather data every 5 minutes
  setInterval(() => {
    if (locations.value.length > 0 && props.apiKey) {
      fetchWeatherForAllLocations();
    }
  }, 5 * 60 * 1000);
});
</script>

<style lang="scss" scoped>
.weather-widget {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
  background: #f5f5f5;
  border-radius: 12px;
  position: relative;

  &__header {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 16px;
  }

  &__settings-btn {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    padding: 8px;
    border-radius: 4px;
    transition: background 0.2s;

    &:hover {
      background: rgba(0, 0, 0, 0.05);
    }
  }

  &__settings {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 10;
    background: #f5f5f5;
    border-radius: 12px;
  }

  &__content {
    display: flex;
    flex-direction: column;
  }

  &__empty {
    text-align: center;
    padding: 40px 20px;
    color: #999;
  }

  &__error {
    background: #ffebee;
    border: 1px solid #f44336;
    border-radius: 4px;
    padding: 16px;
    color: #c62828;
    
    p {
      margin: 8px 0;
      
      &:first-child {
        margin-top: 0;
      }
      
      &:last-child {
        margin-bottom: 0;
      }
    }
    
    code {
      background: rgba(0, 0, 0, 0.1);
      padding: 2px 6px;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
      font-size: 0.9em;
    }
  }
}
</style>


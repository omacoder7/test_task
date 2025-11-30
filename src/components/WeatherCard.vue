<template>
  <div class="weather-card" v-if="weatherData">
    <div class="weather-card__header">
      <h2 class="weather-card__city">{{ location.name }}, {{ location.country }}</h2>
    </div>
    <div class="weather-card__content">
      <div class="weather-card__main">
        <img 
          v-if="weatherData.weather[0]?.icon"
          :src="weatherIconUrl" 
          :alt="weatherData.weather[0]?.description"
          class="weather-card__icon"
        />
        <div class="weather-card__temperature">
          {{ Math.round(weatherData.main.temp) }}°C
        </div>
      </div>
      <div class="weather-card__details">
        <div class="weather-card__feels-like">
          Feels like {{ Math.round(weatherData.main.feels_like) }}°C.
        </div>
        <div class="weather-card__description">
          {{ weatherDescription }}
        </div>
        <div class="weather-card__info">
          <div class="weather-card__wind">
            <span class="weather-card__wind-icon" :style="windIconStyle">→</span>
            {{ weatherData.wind.speed.toFixed(1) }}m/s {{ windDirection }}
          </div>
          <div class="weather-card__pressure">
            <span class="weather-card__pressure-icon">✓</span>
            {{ weatherData.main.pressure }}hPa
          </div>
        </div>
        <div class="weather-card__additional">
          <div class="weather-card__humidity">
            Humidity: {{ weatherData.main.humidity }}%
          </div>
          <div class="weather-card__dew-point">
            Dew point: {{ Math.round(weatherData.main.temp_min) }}°C
          </div>
          <div class="weather-card__visibility">
            Visibility: {{ (weatherData.visibility / 1000).toFixed(1) }}km
          </div>
        </div>
      </div>
    </div>
  </div>
  <div v-else class="weather-card weather-card--loading">
    <div class="weather-card__spinner">Loading...</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { WeatherData, Location } from '@/types/weather';
import { WeatherApiService } from '@/services/weatherApi';

interface Props {
  location: Location;
  weatherData: WeatherData | null;
  apiService: WeatherApiService;
}

const props = defineProps<Props>();

const weatherIconUrl = computed(() => {
  if (!props.weatherData?.weather[0]?.icon) return '';
  return props.apiService.getWeatherIconUrl(props.weatherData.weather[0].icon);
});

const weatherDescription = computed(() => {
  if (!props.weatherData) return '';
  return props.apiService.getWeatherDescription(props.weatherData);
});

const windDirection = computed(() => {
  if (!props.weatherData) return '';
  return props.apiService.getWindDirection(props.weatherData.wind.deg);
});

const windIconStyle = computed(() => {
  if (!props.weatherData) return {};
  const rotation = props.weatherData.wind.deg - 90;
  return {
    transform: `rotate(${rotation}deg)`,
    display: 'inline-block'
  };
});
</script>

<style lang="scss" scoped>
.weather-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  min-height: 200px;

  &__header {
    margin-bottom: 16px;
  }

  &__city {
    font-size: 18px;
    font-weight: 600;
    color: #333;
    margin: 0;
  }

  &__content {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  &__main {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &__icon {
    width: 64px;
    height: 64px;
  }

  &__temperature {
    font-size: 48px;
    font-weight: 300;
    color: #333;
  }

  &__details {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__feels-like {
    color: #666;
    font-size: 14px;
  }

  &__description {
    color: #666;
    font-size: 14px;
    text-transform: capitalize;
  }

  &__info {
    display: flex;
    gap: 24px;
    margin-top: 8px;
  }

  &__wind,
  &__pressure {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #666;
    font-size: 14px;
  }

  &__wind-icon {
    font-size: 16px;
    color: #333;
  }

  &__pressure-icon {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #4CAF50;
    color: white;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: bold;
  }

  &__additional {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 12px;
    color: #666;
    font-size: 14px;
  }

  &--loading {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__spinner {
    color: #999;
  }
}
</style>


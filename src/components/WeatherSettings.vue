<template>
  <div class="weather-settings">
    <div class="weather-settings__header">
      <h2 class="weather-settings__title">Settings</h2>
      <button 
        @click="$emit('close')" 
        class="weather-settings__close"
        aria-label="Close settings"
      >
        ×
      </button>
    </div>

    <div class="weather-settings__locations">
      <div
        v-for="(location, index) in locations"
        :key="location.id"
        class="weather-settings__location-item"
        draggable="true"
        @dragstart="handleDragStart($event, index)"
        @dragover.prevent="handleDragOver($event, index)"
        @drop="handleDrop($event, index)"
        @dragend="handleDragEnd"
      >
        <span class="weather-settings__drag-handle">☰</span>
        <span class="weather-settings__location-name">
          {{ location.name }}, {{ location.country }}
        </span>
        <button
          @click="$emit('remove', location.id)"
          class="weather-settings__delete"
          aria-label="Remove location"
        >
          🗑️
        </button>
      </div>
    </div>

    <div class="weather-settings__add">
      <label class="weather-settings__label">Add Location:</label>
      <div class="weather-settings__input-group">
        <input
          v-model="newLocationInput"
          @keyup.enter="handleAddLocation"
          @input="clearError"
          type="text"
          class="weather-settings__input"
          placeholder="Enter city name"
          :disabled="isSearching"
        />
        <button
          @click="handleAddLocation"
          class="weather-settings__add-btn"
          :disabled="!newLocationInput.trim() || isSearching"
          aria-label="Add location"
        >
          ↲
        </button>
      </div>
      <div v-if="error" class="weather-settings__error">{{ error }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { Location } from '@/types/weather';
import { WeatherApiService } from '@/services/weatherApi';

interface Props {
  locations: Location[];
  apiService: WeatherApiService;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  close: [];
  remove: [id: string];
  add: [location: Location];
  reorder: [newOrder: Location[]];
}>();

const newLocationInput = ref('');
const error = ref('');
const isSearching = ref(false);
const draggedIndex = ref<number | null>(null);

const handleAddLocation = async () => {
  const cityName = newLocationInput.value.trim();
  if (!cityName) return;

  isSearching.value = true;
  error.value = '';

  try {
    const results = await props.apiService.searchCity(cityName);
    if (results.length === 0) {
      error.value = 'City not found. Please try another name.';
      return;
    }

    const location = results[0];
    const exists = props.locations.some(loc => 
      loc.name === location.name && loc.country === location.country
    );

    if (exists) {
      error.value = 'This city is already in the list.';
      return;
    }

    emit('add', location);
    newLocationInput.value = '';
  } catch (err) {
    error.value = 'Failed to add location. Please try again.';
    console.error('Error adding location:', err);
  } finally {
    isSearching.value = false;
  }
};

const clearError = () => {
  error.value = '';
};

const handleDragStart = (event: DragEvent, index: number) => {
  draggedIndex.value = index;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/html', '');
  }
  if (event.target instanceof HTMLElement) {
    event.target.style.opacity = '0.5';
  }
};

const handleDragOver = (event: DragEvent, index: number) => {
  if (draggedIndex.value === null || draggedIndex.value === index) return;
  
  event.preventDefault();
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move';
  }
};

const handleDrop = (event: DragEvent, dropIndex: number) => {
  event.preventDefault();
  
  if (draggedIndex.value === null || draggedIndex.value === dropIndex) {
    draggedIndex.value = null;
    return;
  }

  const newOrder = [...props.locations];
  const draggedItem = newOrder[draggedIndex.value];
  newOrder.splice(draggedIndex.value, 1);
  newOrder.splice(dropIndex, 0, draggedItem);

  emit('reorder', newOrder);
  draggedIndex.value = null;
};

const handleDragEnd = (event: DragEvent) => {
  if (event.target instanceof HTMLElement) {
    event.target.style.opacity = '1';
  }
  draggedIndex.value = null;
};
</script>

<style lang="scss" scoped>
.weather-settings {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  max-width: 500px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  &__title {
    font-size: 20px;
    font-weight: 600;
    color: #333;
    margin: 0;
  }

  &__close {
    background: none;
    border: none;
    font-size: 28px;
    color: #666;
    cursor: pointer;
    padding: 0;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
    transition: color 0.2s;

    &:hover {
      color: #333;
    }
  }

  &__locations {
    margin-bottom: 24px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__location-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    background: #f5f5f5;
    border-radius: 4px;
    cursor: move;
    transition: background 0.2s;

    &:hover {
      background: #e8e8e8;
    }
  }

  &__drag-handle {
    font-size: 18px;
    color: #999;
    cursor: grab;

    &:active {
      cursor: grabbing;
    }
  }

  &__location-name {
    flex: 1;
    color: #333;
    font-size: 14px;
  }

  &__delete {
    background: none;
    border: none;
    font-size: 16px;
    cursor: pointer;
    padding: 4px;
    opacity: 0.6;
    transition: opacity 0.2s;

    &:hover {
      opacity: 1;
    }
  }

  &__add {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__label {
    font-weight: 500;
    color: #333;
    font-size: 14px;
  }

  &__input-group {
    display: flex;
    gap: 8px;
  }

  &__input {
    flex: 1;
    padding: 10px;
    border: 2px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
    transition: border-color 0.2s;

    &:focus {
      outline: none;
      border-color: #4CAF50;
    }

    &:disabled {
      background: #f5f5f5;
      cursor: not-allowed;
    }
  }

  &__add-btn {
    padding: 10px 16px;
    background: #4CAF50;
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 18px;
    cursor: pointer;
    transition: background 0.2s;

    &:hover:not(:disabled) {
      background: #45a049;
    }

    &:disabled {
      background: #ccc;
      cursor: not-allowed;
    }
  }

  &__error {
    color: #f44336;
    font-size: 12px;
    margin-top: -4px;
  }
}
</style>


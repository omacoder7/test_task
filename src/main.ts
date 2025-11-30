import { createApp } from 'vue';
import WeatherWidget from './components/WeatherWidget.vue';
import './styles/main.scss';

// Get API key from data attribute or environment
function getApiKey(): string {
  // Try to get from script tag data attribute
  const scripts = document.getElementsByTagName('script');
  for (let i = 0; i < scripts.length; i++) {
    const script = scripts[i] as HTMLScriptElement;
    if (script.dataset?.apiKey) {
      return script.dataset.apiKey;
    }
  }
  
  // Try to get from global variable
  if ((window as any).WEATHER_WIDGET_API_KEY) {
    return (window as any).WEATHER_WIDGET_API_KEY;
  }
  
  // Try to get from process.env (injected by Webpack DefinePlugin)
  if (typeof process !== 'undefined' && (process as any).env?.WEATHER_WIDGET_API_KEY) {
    return (process as any).env.WEATHER_WIDGET_API_KEY;
  }
  
  return '';
}

// Register as Web Component
class WeatherWidgetElement extends HTMLElement {
  private app: any = null;

  connectedCallback() {
    const apiKey = this.getAttribute('api-key') || getApiKey();
    
    // Create container inside the element
    const container = document.createElement('div');
    this.appendChild(container);
    
    // Mount Vue app
    this.app = createApp(WeatherWidget, { apiKey });
    this.app.mount(container);
  }

  disconnectedCallback() {
    if (this.app) {
      this.app.unmount();
      this.app = null;
    }
  }
}

// Register custom element
if (!customElements.get('weather-widget')) {
  customElements.define('weather-widget', WeatherWidgetElement);
}

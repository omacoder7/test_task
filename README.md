# Weather Widget

Weather widget for embedding on websites. Built with Vue.js, TypeScript, SCSS, and Webpack.

## Features

- 🌍 Display weather for multiple cities
- ⚙️ Configure city list through interface
- 🔄 Drag and drop cities to change order
- ➕ Add new cities
- 🗑️ Remove cities
- 💾 Save configuration to localStorage
- 📍 Automatic user location detection on first launch
- 🔄 Automatic data refresh every 5 minutes

## Technologies

- Vue.js 3
- TypeScript
- SCSS
- Webpack
- OpenWeatherMap API

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd test_task
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the project root (optional, for development):
```
WEATHER_WIDGET_API_KEY=your_api_key_here
```

4. Start the dev server:
```bash
npm run dev
```

5. Build for production:
```bash
npm run build
```

## Usage

### Getting API Key

1. Register at [OpenWeatherMap](https://openweathermap.org/api)
2. Get a free API key
3. Use it when connecting the widget

### Embedding Widget on Website

Add the following code to your HTML page:

```html
<weather-widget api-key="YOUR_API_KEY_HERE"></weather-widget>
<script type="text/javascript" src="path/to/weather-widget.js"></script>
```

### Alternative Method (via script data-attribute)

```html
<weather-widget></weather-widget>
<script 
  type="text/javascript" 
  src="path/to/weather-widget.js"
  data-api-key="YOUR_API_KEY_HERE">
</script>
```

### Via Global Variable

```html
<script>
  window.WEATHER_WIDGET_API_KEY = 'YOUR_API_KEY_HERE';
</script>
<weather-widget></weather-widget>
<script type="text/javascript" src="path/to/weather-widget.js"></script>
```

## Project Structure

```
test_task/
├── src/
│   ├── components/          # Vue components
│   │   ├── WeatherCard.vue      # Weather card for a city
│   │   ├── WeatherSettings.vue  # Settings panel
│   │   └── WeatherWidget.vue    # Main component
│   ├── services/            # Services
│   │   ├── weatherApi.ts        # OpenWeather API integration
│   │   ├── storage.ts           # localStorage handling
│   │   └── geolocation.ts       # Geolocation
│   ├── types/               # TypeScript types
│   │   └── weather.ts
│   ├── styles/              # Styles
│   │   └── main.scss
│   ├── main.ts              # Entry point
│   └── vue-shims.d.ts       # TypeScript declarations for Vue
├── public/
│   └── index.html           # Demo page
├── webpack.config.js        # Webpack configuration
├── tsconfig.json            # TypeScript configuration
├── .babelrc                 # Babel configuration
└── package.json
```

## Functionality

### Weather Display

- Current temperature
- "Feels like" temperature
- Weather conditions description
- Wind speed and direction
- Atmospheric pressure
- Humidity
- Dew point
- Visibility

### Settings

- Click the ⚙️ button in the top right corner to open the settings panel
- In settings you can:
  - Remove a city (🗑️ button)
  - Change city order (drag by the ☰ icon)
  - Add a new city (input field + ↲ button)

### Auto-save

All settings are automatically saved to the browser's localStorage and restored on the next visit.

## Development

### Scripts

- `npm run dev` - start dev server with hot-reload
- `npm run build` - build for production
- `npm run watch` - build in watch mode

### API Key Configuration for Development

You can use one of the following methods:
1. Create a `.env` file with `WEATHER_WIDGET_API_KEY` variable
2. Pass via script tag data-attribute
3. Use global variable `window.WEATHER_WIDGET_API_KEY`

## License

MIT

import axios from "axios"; // Use Axios as requested
import { WeatherData, AQIData, ForecastItem, Location } from "./types";

// 1. Helper to convert degrees to compass direction
const getWindDirection = (deg: number): string => {
  const directions = [
    "N",
    "NNE",
    "NE",
    "ENE",
    "E",
    "ESE",
    "SE",
    "SSE",
    "S",
    "SSW",
    "SW",
    "WSW",
    "W",
    "WNW",
    "NW",
    "NNW",
  ];
  const index = Math.round(deg / 22.5) % 16;
  return directions[index];
};

export const fetchDashboardData = async (lat: number, lon: number) => {
  try {
    const [weatherRes, forecastRes, aqiRes] = await Promise.all([
      axios.get(
        `https://server-one-clover.vercel.app/api/fetchCurrentWeather?lat=${lat}&lon=${lon}`
      ),
      axios.get(
        `https://server-one-clover.vercel.app/api/fetchWeatherForecast?lat=${lat}&lon=${lon}`
      ),
      axios.get(
        `https://server-one-clover.vercel.app/api/fetchAqi?lat=${lat}&lon=${lon}`
      ),
    ]);

    // Process Full Forecast (No Slice!)
    const forecast: ForecastItem[] = forecastRes.data.list.map((item: any) => ({
      dt: item.dt, // Keep ID for keys
      time: new Date(item.dt * 1000).toLocaleString("en-US", {
        weekday: "short",
        hour: "numeric",
      }),
      temp: Math.round(item.main.temp - 273.15), // Convert Kelvin to Celsius and round
      iconCode: item.weather[0].icon,
      description: item.weather[0].description,
    }));

    // Process Weather
    const weather: WeatherData = {
      temp: Math.round(weatherRes.data.main.temp),
      humidity: weatherRes.data.main.humidity, // Already in JSON
      pressure: weatherRes.data.main.pressure, // NEW: from main.pressure
      visibility: weatherRes.data.visibility / 1000, // NEW: Convert meters to km
      clouds: weatherRes.data.clouds.all, // NEW: from clouds.all
      windSpeed: weatherRes.data.wind.speed,
      windDeg: weatherRes.data.wind.deg,
      windDir: getWindDirection(weatherRes.data.wind.deg), // NEW: Converted text
      condition: weatherRes.data.weather[0].main,
      description: weatherRes.data.weather[0].description,
      iconCode: weatherRes.data.weather[0].icon,
      forecast: forecast,
    };

    // Process AQI
    const rawAQI = aqiRes.data.list[0];
    const components = rawAQI.components;
    const aqiIndex = rawAQI.main.aqi;

    let riskLevel: AQIData["riskLevel"] = "Low";
    if (aqiIndex === 3) riskLevel = "Moderate";
    if (aqiIndex >= 4) riskLevel = "High";

    const estMicroplastics = Math.floor(
      components.pm2_5 * 3 + weather.windSpeed * 5
    );

    const aqi: AQIData = {
      aqi: aqiIndex,
      pm25: components.pm2_5,
      pm10: components.pm10,
      no2: components.no2,
      so2: components.so2,
      microplastics: estMicroplastics,
      riskLevel: riskLevel,
    };

    return { weather, aqi };
  } catch (error) {
    console.error("Data Fetch Error:", error);
    throw error;
  }
};

// --- 2. New Geocoding Function ---
export const searchLocation = async (query: string): Promise<Location[]> => {
  // Mocking the OpenRouteService structure you provided in Result.json
  // You can replace the URL with: https://api.openrouteservice.org/geocode/search
  if (!query || query.length < 3) return [];

  try {
    // If you don't have a key yet, we can return [] or use a free alternative like OpenMeteo
    // return axios.get(`https://geocoding-api.open-meteo.com/v1/search?name=${query}`)...

    // Assuming you have the OpenRoute/Geo key:
    const res = await axios.get(
      `https://server-one-clover.vercel.app/api/fetchGeocoding?search=${query}`
    );

    return res.data.features.map((f: any) => ({
      name: f.properties.label, // Matches Result.json "label"
      lat: f.geometry.coordinates[1],
      lng: f.geometry.coordinates[0],
    }));
  } catch (err) {
    console.error("Geocoding error", err);
    return [];
  }
};

// --- 3. Client-Side AI Caller (Calls YOUR new route, not Gemini directly) ---
export const callAIProxy = async (
  userPrompt: string,
  systemInstruction: string,
  context?: any
) => {
  try {
    const res = await axios.post(
      "https://server-one-clover.vercel.app/api/generate",
      {
        prompt: userPrompt,
        systemInstruction: systemInstruction,
        contextData: context,
      }
    );

    return res.data.reply;
  } catch (err) {
    console.error("AI Call Failed:", err);
    return "I am having trouble connecting to the intelligence network right now.";
  }
};

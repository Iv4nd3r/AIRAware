export type Location = {
  lat: number;
  lng: number;
  name: string;
};

export type ForecastItem = {
  time: string;
  temp: number;
  iconCode: string;
  description: string;
};

export type WeatherData = {
  temp: number;
  humidity: number;
  windSpeed: number;
  windDeg: number;
  visibility: number;
  clouds: string;
  windDir: string;
  condition: string;
  description: string;
  iconCode: string;
  pressure?: number; // Optional as it might not be in all mock data
  forecast: ForecastItem[];
};

export type AQIData = {
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  microplastics: number;
  riskLevel: "Low" | "Moderate" | "High" | "Critical";
};

export type ChatMessage = {
  role: "user" | "ai";
  text: string;
};

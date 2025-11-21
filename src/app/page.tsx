"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Navigation,
  Activity,
  ShieldAlert,
  Thermometer,
  CloudRain,
  MapPin,
} from "lucide-react";
import { fetchDashboardData, searchLocation } from "@/lib/api";
import { Location, WeatherData, AQIData } from "@/lib/types";

// Components
import Header from "@/components/dashboard/Header";
import MapWrapper from "@/components/dashboard/MapWrapper";
import { AIChatAssistant } from "@/components/dashboard/AIChat";
import { HealthBriefingButton } from "@/components/dashboard/HealthBriefing";
import { GlassCard } from "@/components/ui/GlassCard";
import { StatRow } from "@/components/ui/StatRow";

export default function App() {
  const [location, setLocation] = useState<Location>({
    lat: -6.175218,
    lng: 106.826944,
    name: "Jakarta, ID",
  });
  const [data, setData] = useState<{
    weather: WeatherData;
    aqi: AQIData;
  } | null>(null);

  // Search States
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Location[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Ref for the debounce timer
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // --- Data Loading (Weather/AQI) ---
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const result = await fetchDashboardData(location.lat, location.lng);
        setData(result);
        setSearchResults([]); // Clear dropdown on selection
        setSearchQuery(""); // Clear input on selection
      } catch (err) {
        setError("Failed to load data.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [location]);

  // --- The Actual Search Function ---
  const performSearch = async (query: string) => {
    if (!query || query.length <= 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const results = await searchLocation(query);
      setSearchResults(results);
    } catch (err) {
      console.error("Search failed", err);
    } finally {
      setIsSearching(false);
    }
  };

  // --- 1. Handle Typing (Debounce 1s) ---
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);

    // Clear any existing timer (reset the 1s clock)
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (val.length > 2) {
      // Start a new 1s timer
      searchTimeoutRef.current = setTimeout(() => {
        performSearch(val);
      }, 1000);
    } else {
      setSearchResults([]);
    }
  };

  // --- 2. Handle "Enter" Key (Immediate) ---
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      // Kill the pending timer so we don't search twice
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      // Search immediately
      performSearch(searchQuery);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans overflow-x-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-900/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-teal-900/30 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />

        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* MAP & SEARCH */}
            <div className="relative h-[400px] lg:h-[500px] w-full rounded-2xl overflow-visible shadow-2xl border border-white/20 z-10">
              {/* Search Bar Container */}
              <div className="absolute top-4 left-4 right-4 z-[1001] flex flex-col gap-2">
                <div className="relative flex gap-3">
                  <div className="relative flex-1">
                    <Search
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60"
                      size={20}
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={handleSearchChange} // Attach the debounce handler
                      onKeyDown={handleKeyDown} // Attach the Enter key handler
                      placeholder={
                        isSearching ? "Searching..." : "Search city..."
                      }
                      className="w-full bg-black/80 backdrop-blur-xl border border-white/20 text-white rounded-xl py-3 pl-12 pr-4 shadow-lg focus:outline-none focus:border-teal-500 transition-all"
                    />
                    {isSearching && (
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-teal-400 rounded-full animate-ping" />
                    )}
                  </div>
                  <button
                    onClick={() =>
                      navigator.geolocation.getCurrentPosition((pos) =>
                        setLocation({
                          lat: pos.coords.latitude,
                          lng: pos.coords.longitude,
                          name: "My Location",
                        })
                      )
                    }
                    className="bg-teal-600/90 hover:bg-teal-500 text-white px-4 rounded-xl shadow-lg border border-white/10"
                  >
                    <Navigation size={20} />
                  </button>
                </div>

                {/* Search Results Dropdown */}
                {searchResults.length > 0 && (
                  <div className="bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-2xl max-h-[200px] overflow-y-auto custom-scrollbar">
                    {searchResults.map((res, idx) => (
                      <button
                        key={idx}
                        onClick={() => setLocation(res)}
                        className="w-full text-left px-4 py-3 hover:bg-teal-500/20 border-b border-white/5 last:border-0 flex items-center gap-2 transition-colors"
                      >
                        <MapPin size={14} className="text-teal-400" />
                        <span className="truncate text-sm">{res.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* The Map */}
              <div className="h-full w-full rounded-2xl overflow-hidden">
                <MapWrapper lat={location.lat} lng={location.lng} />
              </div>
            </div>

            {/* STATS CARDS */}
            {data && !loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GlassCard
                  title="Air Quality Index"
                  icon={Activity}
                  className="relative overflow-hidden flex flex-col justify-between"
                >
                  <div className="absolute right-[-20px] top-[-20px] opacity-20 pointer-events-none">
                    <ShieldAlert size={120} />
                  </div>
                  <div>
                    <div className="flex items-center gap-4 mb-6">
                      <div
                        className={`text-5xl font-bold ${data.aqi.riskLevel === "High" || data.aqi.riskLevel === "Critical" ? "text-red-400" : "text-teal-400"}`}
                      >
                        {data.aqi.aqi}{" "}
                        <span className="text-lg text-white/40">/5</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xl font-medium text-white">
                          {data.aqi.riskLevel} Risk
                        </span>
                        <span className="text-sm text-white/60">
                          OpenWeather Scale
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <StatRow
                        label="PM 2.5 (Fine)"
                        value={data.aqi.pm25}
                        unit="µg/m³"
                        subtext="Lungs/Bloodstream risk"
                      />
                      <StatRow
                        label="PM 10 (Coarse)"
                        value={data.aqi.pm10}
                        unit="µg/m³"
                        subtext="Fiber inhalation risk"
                      />
                      <StatRow
                        label="Est. Microplastics"
                        value={data.aqi.microplastics}
                        unit="part/m³"
                      />
                    </div>
                  </div>
                  <HealthBriefingButton weather={data.weather} aqi={data.aqi} />
                </GlassCard>

                <GlassCard title="Current Weather" icon={Thermometer}>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex flex-col">
                      <span className="text-5xl font-bold text-white">
                        {data.weather.temp}°
                      </span>
                      <span className="text-blue-200 mt-1 capitalize flex items-center gap-2">
                        {data.weather.description}
                      </span>
                    </div>
                    <img
                      src={`https://openweathermap.org/img/wn/${data.weather.iconCode}@2x.png`}
                      className="w-20 h-20 filter drop-shadow-lg"
                      alt="Weather Icon"
                    />
                  </div>
                  <div className="space-y-1">
                    <StatRow
                      label="Humidity"
                      value={data.weather.humidity}
                      unit="%"
                      subtext="High humidity traps PM"
                    />
                    <StatRow
                      label="Wind"
                      value={`${data.weather.windSpeed} m/s`}
                      unit={data.weather.windDir}
                      subtext={`Blowing from ${data.weather.windDeg}°`}
                    />
                    <StatRow
                      label="Pressure"
                      value={data.weather?.pressure ?? 0} // Default to 0 if undefined
                      unit="hPa"
                      subtext={
                        (data.weather?.pressure ?? 0) > 1013
                          ? "High (Stagnant Air)"
                          : "Low (Unstable)"
                      }
                    />
                    <StatRow
                      label="Visibility"
                      value={data.weather.visibility.toFixed(1)}
                      unit="km"
                    />
                  </div>
                </GlassCard>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* SCROLLABLE FORECAST */}
            <GlassCard
              title="5-Day Forecast"
              icon={CloudRain}
              className="flex flex-col h-[400px]"
            >
              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-2">
                {data ? (
                  data.weather.forecast.map((item: any, i: number) => (
                    <div
                      key={i}
                      className="flex items-center justify-between bg-white/5 p-3 rounded-lg hover:bg-white/10 transition-colors border border-white/5"
                    >
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-white">
                          {item.time}
                        </span>
                        <span className="text-xs text-blue-200 capitalize">
                          {item.description}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-bold">{item.temp}°</span>
                        <img
                          src={`https://openweathermap.org/img/wn/${item.iconCode}.png`}
                          className="w-8 h-8"
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-white/50 text-center mt-10">
                    Loading forecast...
                  </div>
                )}
              </div>
            </GlassCard>

            {/* AI Chat */}
            <div className="flex-1 min-h-[300px]">
              <AIChatAssistant
                weather={data?.weather || null}
                aqi={data?.aqi || null}
                location={location}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

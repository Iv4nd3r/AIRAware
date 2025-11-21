"use client";
import React, { useState } from "react";
import { Loader2, Sparkles, FileText } from "lucide-react";
// Using relative paths to ensure resolution
import { WeatherData, AQIData } from "../../lib/types";
import { callAIProxy } from "../../lib/api";

export const HealthBriefingButton = ({
  weather,
  aqi,
}: {
  weather: WeatherData;
  aqi: AQIData;
}) => {
  const [loading, setLoading] = useState(false);
  const [briefing, setBriefing] = useState<string | null>(null);

  const generateBriefing = async () => {
    setLoading(true);

    const healthContext = {
      air_quality_index: aqi.aqi,
      microplastic_concentration: aqi.microplastics,
      particulate_matter: { pm25: aqi.pm25, pm10: aqi.pm10 },
      weather: { temp: weather.temp, wind: weather.windSpeed },
    };

    const prompt =
      "Generate a 3-bullet point health safety briefing for outdoor activities right now.";

    const systemPrompt = `
      You are a Medical Environmental Analyst.
      Analyze the provided JSON data regarding Microplastics and Air Quality.
      OUTPUT FORMAT:
      - Use exactly 3 bullet points.
      - Use emojis (e.g., 😷, 🏃, 🏠).
      - Focus on respiratory health and skin exposure to microplastics.
      - Do not explain the data, just give advice.
    `;

    try {
      const response = await callAIProxy(prompt, systemPrompt, healthContext);
      setBriefing(response);
    } catch (e) {
      setBriefing("Briefing system temporarily unavailable.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4">
      {!briefing ? (
        <button
          onClick={generateBriefing}
          disabled={loading}
          className="w-full py-2 bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-500 hover:to-blue-500 rounded-lg text-sm font-semibold shadow-lg flex items-center justify-center gap-2 border border-white/20 transition-all"
        >
          {loading ? (
            <Loader2 className="animate-spin w-4 h-4" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {loading ? "Analyzing Risks..." : "Generate Health Briefing"}
        </button>
      ) : (
        <div className="bg-black/20 rounded-lg p-3 border border-teal-500/30 animate-in fade-in slide-in-from-top-2">
          <div className="flex justify-between items-start mb-2">
            <h4 className="text-teal-300 text-sm font-bold flex items-center gap-1">
              <FileText size={14} /> AI Health Analysis
            </h4>
            <button
              onClick={() => setBriefing(null)}
              className="text-xs text-white/40 hover:text-white transition-colors"
            >
              Close
            </button>
          </div>
          <div className="text-sm text-blue-100 leading-relaxed whitespace-pre-wrap font-medium">
            {briefing}
          </div>
        </div>
      )}
    </div>
  );
};

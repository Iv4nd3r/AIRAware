"use client";
import React, { useState, useEffect, useRef } from "react";
import { Send, Loader2, Cpu } from "lucide-react";
// Using relative path to ensure resolution
import { GlassCard } from "../ui/GlassCard";
import { WeatherData, AQIData, ChatMessage, Location } from "../../lib/types";
import { callAIProxy } from "../../lib/api";

export const AIChatAssistant = ({
  weather,
  aqi,
  location,
}: {
  weather: WeatherData | null;
  aqi: AQIData | null;
  location: Location;
}) => {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "ai",
      text: "Hello! I am your Environmental AI. Ask me how current weather patterns might affect microplastic dispersion.",
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!query.trim() || !weather || !aqi) return;

    const userMsg = query;
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setQuery("");
    setIsTyping(true);

    const context = {
      location: location.name,
      weather_metrics: {
        temperature: `${weather.temp}°C`,
        wind: `${weather.windSpeed} m/s (Direction: ${weather.windDeg}°)`,
        condition: weather.condition,
        humidity: `${weather.humidity}%`,
        pressure: weather.pressure || "Unknown",
      },
      pollution_metrics: {
        aqi_level: aqi.aqi,
        pm_2_5: `${aqi.pm25} µg/m³`,
        pm_10: `${aqi.pm10} µg/m³`,
        estimated_microplastics: `${aqi.microplastics} particles/m³`,
        risk_category: aqi.riskLevel,
      },
    };

    const systemPrompt = `
      You are AIRAware, an advanced Environmental Health AI specializing in Microplastics.
      SCIENTIFIC PRINCIPLES TO APPLY:
      - "Washout Effect": Rain reduces airborne microplastics but contaminates runoff.
      - "Resuspension": High wind (>5 m/s) lifts settled plastics back into the air.
      - "Stagnation": High pressure/Low wind traps pollution locally.
      - PM2.5 Correlation: Microplastics often attach to fine particulate matter.
      GUIDELINES:
      - Answer based on the provided JSON Context and related content in microplastics and weather.
      - Keep answers scientific but concise (under 3 sentences).
      - If risk is 'High', suggest N95 masks.
    `;

    try {
      const response = await callAIProxy(userMsg, systemPrompt, context);
      setMessages((prev) => [...prev, { role: "ai", text: response }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "I lost connection to the environmental server." },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <GlassCard title="AI Analysis" icon={Cpu} className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto min-h-[200px] max-h-[300px] space-y-3 mb-4 pr-2 custom-scrollbar">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] p-3 rounded-xl text-sm ${msg.role === "user" ? "bg-teal-600/80 text-white" : "bg-white/10 text-blue-100"}`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="text-xs text-blue-300 animate-pulse ml-2 flex items-center gap-2">
            <Loader2 className="inline animate-spin w-3 h-3" /> Analyzing
            Atmosphere...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask about microplastics..."
          className="w-full bg-black/20 border border-white/20 rounded-full py-3 pl-4 pr-12 text-white focus:outline-none focus:border-teal-400 placeholder-white/30"
        />
        <button
          onClick={handleSend}
          disabled={isTyping}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-teal-500 rounded-full text-white hover:bg-teal-400 transition-colors disabled:opacity-50"
        >
          <Send size={16} />
        </button>
      </div>
    </GlassCard>
  );
};

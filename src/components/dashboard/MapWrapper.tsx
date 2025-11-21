"use client";
import dynamic from "next/dynamic";

const Map = dynamic(() => import("./Map"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-slate-800 flex items-center justify-center rounded-2xl animate-pulse text-white/20">
      Loading Map Satellite...
    </div>
  ),
});

export default Map;

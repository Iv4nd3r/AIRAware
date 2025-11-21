import React from "react";
import { Wind, Menu } from "lucide-react";

const Header = () => (
  <header className="flex items-center justify-between px-6 py-4 bg-white/10 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-400 to-blue-600 flex items-center justify-center shadow-lg shadow-teal-500/30">
        <Wind className="text-white w-6 h-6" />
      </div>
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          AIR<span className="text-teal-300 font-light">Aware</span>
        </h1>
        <p className="text-xs text-blue-200 hidden sm:block">
          Microplastic & Air Quality Intelligence
        </p>
      </div>
    </div>
    <button className="p-2 rounded-full hover:bg-white/10 text-white transition-colors md:hidden">
      <Menu size={24} />
    </button>
  </header>
);

export default Header;

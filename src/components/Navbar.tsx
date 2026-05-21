"use client";

import { BookOpen, Brain, Sun, Moon, Download } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const [isDark, setIsDark] = useState(true);

  const handleExport = () => {
    // window.print triggers the browser's built-in PDF export dialog
    window.print();
  };

  const toggleTheme = () => {
    setIsDark(!isDark);
    if (isDark) {
      alert("Switching to light mode... Just kidding! True engineers only code in the dark. 🕶️");
      setTimeout(() => setIsDark(true), 500);
    }
  };

  const handleMode = (mode: string) => {
    alert(`${mode} Mode activated! (UI toggle feature pending logic implementation)`);
  };

  return (
    <nav className="w-full h-20 border-b border-white/10 glass-card px-8 flex items-center justify-between z-50 rounded-none border-t-0 border-l-0 border-r-0 sticky top-0 bg-black/40 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.5)] border border-emerald-500/50">
           <img src="/logo.png" alt="StackFlow Logo" className="w-full h-full object-cover" />
        </div>
        <h1 className="text-2xl font-bold glow-text tracking-wider">StackFlow AI</h1>
      </div>
      
      <div className="flex items-center gap-6">
        <button onClick={() => handleMode('Learn')} className="flex items-center gap-2 hover:text-emerald-400 transition-colors">
          <BookOpen size={18} />
          <span className="font-medium">Learn Mode</span>
        </button>
        <button onClick={() => handleMode('Practice')} className="flex items-center gap-2 hover:text-cyan-400 transition-colors">
          <Brain size={18} />
          <span className="font-medium">Practice Mode</span>
        </button>
        
        <div className="w-px h-6 bg-white/20 mx-2" />
        
        <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-white/10 transition-colors text-yellow-400">
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button onClick={handleExport} className="flex items-center gap-2 bg-emerald-500/20 text-emerald-400 px-4 py-2 rounded-full hover:bg-emerald-500/30 transition-all border border-emerald-500/50">
          <Download size={18} />
          <span>Export PDF</span>
        </button>
      </div>
    </nav>
  );
}

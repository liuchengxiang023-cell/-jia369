import React from 'react';

export const Loader: React.FC<{ text?: string }> = ({ text = "Analyzing..." }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <div className="relative w-16 h-16">
        <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-500/30 rounded-full animate-pulse"></div>
        <div className="absolute top-0 left-0 w-full h-full border-t-4 border-indigo-500 rounded-full animate-spin"></div>
      </div>
      <p className="text-slate-300 font-medium animate-pulse">{text}</p>
    </div>
  );
};

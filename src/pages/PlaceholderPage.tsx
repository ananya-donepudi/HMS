import React from 'react';

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="h-full flex flex-col items-center justify-center p-4 text-center">
      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
        <span className="text-2xl text-slate-400">🚧</span>
      </div>
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      <p className="text-slate-500 mt-2 max-w-sm">
        This screen is part of the architecture but hasn't been fully implemented yet.
      </p>
    </div>
  );
}

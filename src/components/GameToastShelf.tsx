import React from 'react';
import { X } from 'lucide-react';
import { useGameState } from '../context/GameStateContext';

export const GameToastShelf: React.FC = () => {
  const { toasts, dismissToast } = useGameState();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-3 sm:right-5 z-[10010] flex flex-col gap-2 max-w-xs w-[calc(100vw-1.5rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto pondfolk-panel rounded-xl px-4 py-2.5 flex items-start justify-between gap-3"
        >
          <div>
            <div className="font-serif text-sm font-bold text-[#9D562C]">{toast.title}</div>
            <div className="text-xs text-[#2C2119] mt-0.5">{toast.subtitle}</div>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-[#6A533E] hover:text-[#2C2119] p-0.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

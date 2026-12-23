import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useGameState } from '../context/GameStateContext';
import { INVENTORY_CATALOG } from '../data/storyData';
import { getCachedItemCutoutUrl, loadItemCutoutUrl } from '../utils/frogCutouts';

interface ObjectVisualProps {
  itemId: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ObjectVisual: React.FC<ObjectVisualProps> = ({ itemId, size = 'md' }) => {
  const [url, setUrl] = useState<string | null>(() => getCachedItemCutoutUrl(itemId));

  useEffect(() => {
    let active = true;
    const cached = getCachedItemCutoutUrl(itemId);
    if (cached) {
      setUrl(cached);
      return;
    }
    loadItemCutoutUrl(itemId).then((loaded) => {
      if (active) setUrl(loaded);
    });
    return () => {
      active = false;
    };
  }, [itemId]);

  const sizeClass =
    size === 'lg' ? 'w-20 h-20' : size === 'sm' ? 'w-12 h-12' : 'w-16 h-16';

  return (
    <div
      className={`${sizeClass} rounded-xl bg-[#FAF3E3] border border-[#4A3828]/18 flex items-center justify-center shrink-0 overflow-hidden p-1`}
    >
      {url ? (
        <img
          src={url}
          alt={INVENTORY_CATALOG[itemId]?.name || 'Collectable item'}
          draggable={false}
          className="w-full h-full object-contain drop-shadow-[0_2px_4px_rgba(44,30,18,0.18)]"
        />
      ) : (
        <div className="w-6 h-6 rounded-full bg-[#E8DEC6] animate-pulse" />
      )}
    </div>
  );
};

/**
 * Sleek non-blocking keepsake slip that shows the actual hand-painted watercolour
 * collectable gliding gently into the bottom-left corner (no full-screen popup or vector SVG).
 */
export const ObjectReceivedModal: React.FC = () => {
  const { activeReceivedObject, dismissReceivedObject, setActiveModal } = useGameState();

  if (!activeReceivedObject) return null;
  const item = INVENTORY_CATALOG[activeReceivedObject];
  if (!item) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-20 left-4 sm:left-5 z-[10005] max-w-xs"
      role="status"
      aria-live="polite"
    >
      <div className="pointer-events-auto pondfolk-hud-bar rounded-2xl p-2.5 pr-3 flex items-center gap-3 shadow-[0_10px_28px_rgba(42,30,18,0.22)]">
        <button
          type="button"
          onClick={() => {
            dismissReceivedObject();
            setActiveModal('inventory');
          }}
          className="cursor-pointer focus:outline-none shrink-0"
          title="Open Satchel"
        >
          <ObjectVisual itemId={item.id} size="md" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-medium text-[#35746C]">Added to Bag</p>
          <button
            type="button"
            onClick={() => {
              dismissReceivedObject();
              setActiveModal('inventory');
            }}
            className="font-serif text-sm font-semibold text-[#2E2216] leading-snug text-left hover:underline cursor-pointer truncate block max-w-full"
          >
            {item.name}
          </button>
        </div>

        <button
          type="button"
          onClick={dismissReceivedObject}
          aria-label="Dismiss keepsake notification"
          className="w-6 h-6 rounded-full hover:bg-[#4A3828]/10 flex items-center justify-center text-[#5A4634] cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

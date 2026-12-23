import React, { useRef, useState } from 'react';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import { AppMeta, WindowState } from './types';

interface PondWindowProps {
  meta: AppMeta;
  win: WindowState;
  icon: React.ReactNode;
  isActive: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onMove: (x: number, y: number) => void;
  onResize?: (w: number, h: number) => void;
  badgeText?: string;
  children: React.ReactNode;
}

export const PondWindow: React.FC<PondWindowProps> = ({
  meta,
  win,
  icon,
  isActive,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  onResize,
  badgeText,
  children,
}) => {
  const dragRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    pointerId: number;
  } | null>(null);
  const resizeRef = useRef<{
    startX: number;
    startY: number;
    originW: number;
    originH: number;
    pointerId: number;
  } | null>(null);
  const [dragging, setDragging] = useState(false);

  if (!win.isOpen || win.isMinimized) return null;

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const maximized = win.isMaximized || isMobile;

  const handleTitlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (maximized) return;
    if ((e.target as HTMLElement).closest('button')) return;
    onFocus();
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: win.x,
      originY: win.y,
      pointerId: e.pointerId,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleTitlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || dragRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 760;
    const w = Math.min(win.w, Math.max(360, vw - 16));
    const h = Math.min(win.h, Math.max(260, vh - 66));
    const clampedX = Math.max(8, Math.min(Math.max(8, vw - w - 8), dragRef.current.originX + dx));
    const clampedY = Math.max(8, Math.min(Math.max(8, vh - h - 56), dragRef.current.originY + dy));
    onMove(clampedX, clampedY);
  };

  const handleTitlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || dragRef.current.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }
  };

  const handleResizeDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (maximized || !onResize) return;
    e.stopPropagation();
    onFocus();
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originW: win.w,
      originH: win.h,
      pointerId: e.pointerId,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleResizeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resizeRef.current || resizeRef.current.pointerId !== e.pointerId || !onResize) return;
    const dx = e.clientX - resizeRef.current.startX;
    const dy = e.clientY - resizeRef.current.startY;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 760;
    onResize(
      Math.max(360, Math.min(vw - 16, resizeRef.current.originW + dx)),
      Math.max(260, Math.min(vh - 66, resizeRef.current.originH + dy))
    );
  };

  const handleResizeUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resizeRef.current || resizeRef.current.pointerId !== e.pointerId) return;
    resizeRef.current = null;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 760;
  const clampedW = Math.min(win.w, Math.max(360, vw - 16));
  const clampedH = Math.min(win.h, Math.max(260, vh - 66));
  const clampedLeft = Math.max(8, Math.min(vw - clampedW - 8, win.x));
  const clampedTop = Math.max(8, Math.min(vh - clampedH - 56, win.y));

  const style: React.CSSProperties = maximized
    ? {
        left: 8,
        top: 8,
        right: 8,
        bottom: 58,
        zIndex: win.zIndex,
      }
    : {
        left: clampedLeft,
        top: clampedTop,
        width: clampedW,
        height: clampedH,
        zIndex: win.zIndex,
      };

  return (
    <section
      role="dialog"
      aria-label={meta.title}
      onPointerDown={onFocus}
      style={style}
      className={`fixed flex flex-col rounded-xl overflow-hidden bg-[#F7F0E1] border-2 ${
        isActive
          ? 'border-[#3C2B1C]/80 shadow-[0_20px_48px_rgba(24,18,12,0.38),0_0_0_1px_rgba(255,250,235,0.6)_inset]'
          : 'border-[#54402D]/50 shadow-[0_10px_24px_rgba(24,18,12,0.22)]'
      } ${dragging ? 'select-none' : ''}`}
    >
      {/* Window Title Bar */}
      <div
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onDoubleClick={() => {
          if (!isMobile) onToggleMaximize();
        }}
        style={{
          background: isActive
            ? `linear-gradient(180deg, #FBF4E3 0%, ${meta.tint} 100%)`
            : 'linear-gradient(180deg, #F1E8D5 0%, #E7DBC2 100%)',
        }}
        className={`h-10 shrink-0 px-3 flex items-center justify-between gap-3 border-b border-[#4A3828]/25 ${
          maximized ? 'cursor-default' : dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {/* Tiny decorative brass rivets */}
          <span
            className="w-6 h-6 rounded-md overflow-hidden flex items-center justify-center border border-[#3B2B1E]/35 bg-[#FAF3E3] shadow-[inset_0_0_0_1px_rgba(255,252,244,0.7)] shrink-0"
            style={{ color: meta.accent }}
          >
            {icon}
          </span>
          <span className="font-serif font-bold text-sm text-[#2C2119] truncate">
            {meta.title}
          </span>
          {badgeText && (
            <span
              className="hidden sm:inline-flex text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded border border-[#3B2B1E]/25 bg-[#FFF9EB]/80 whitespace-nowrap"
              style={{ color: meta.accent }}
            >
              {badgeText}
            </span>
          )}
          <span className="hidden lg:inline text-[11px] text-[#6A533E] truncate">
            — {meta.subtitle}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onMinimize}
            aria-label={`Minimize ${meta.title}`}
            className="w-7 h-6 rounded-md border border-[#3B2B1E]/28 bg-[#FFF9EB]/90 hover:bg-[#EFE1BE] flex items-center justify-center text-[#3B2B1E] cursor-pointer transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          {!isMobile && (
            <button
              type="button"
              onClick={onToggleMaximize}
              aria-label={win.isMaximized ? `Restore ${meta.title}` : `Maximize ${meta.title}`}
              className="w-7 h-6 rounded-md border border-[#3B2B1E]/28 bg-[#FFF9EB]/90 hover:bg-[#EFE1BE] flex items-center justify-center text-[#3B2B1E] cursor-pointer transition-colors"
            >
              {win.isMaximized ? (
                <Minimize2 className="w-3 h-3" />
              ) : (
                <Maximize2 className="w-3 h-3" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${meta.title}`}
            className="w-7 h-6 rounded-md border border-[#8A3B2F]/35 bg-[#F2CEC4]/90 hover:bg-[#E2A898] flex items-center justify-center text-[#5A2018] cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Window Content Surface with subtle cold-press grain */}
      <div className="relative flex-1 min-h-0 overflow-hidden bg-[#F7F0E1]">
        <div className="pointer-events-none absolute inset-0 pondfolk-paper-grain opacity-[0.14] z-10" />
        <div className="relative z-0 w-full h-full overflow-y-auto">{children}</div>
        {!maximized && onResize && (
          <div
            onPointerDown={handleResizeDown}
            onPointerMove={handleResizeMove}
            onPointerUp={handleResizeUp}
            title="Drag corner to resize"
            className="absolute bottom-0 right-0 w-5 h-5 z-30 cursor-nwse-resize flex items-end justify-end p-0.5"
          >
            <svg viewBox="0 0 12 12" className="w-3 h-3 text-[#6A533E]/70">
              <path
                d="M11 3L3 11M11 7L7 11"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}
      </div>
    </section>
  );
};

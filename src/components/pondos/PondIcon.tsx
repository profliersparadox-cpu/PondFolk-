import React from 'react';
import { IMAGE_ASSETS, ImageAssetKey } from '../../data/imageAssets';
import { PondAppId } from './types';

export const APP_ICON_ASSETS: Record<PondAppId, ImageAssetKey> = {
  pondmap: 'iconPondmap',
  residents: 'iconResidents',
  postbox: 'iconPostbox',
  gazette: 'iconGazette',
  library: 'iconLibrary',
  detective: 'iconDetective',
  events: 'iconEvents',
  album: 'iconAlbum',
  workshop: 'iconWorkshop',
  bulletin: 'iconBulletin',
  folder_keepsakes: 'iconFolder',
  folder_secrets: 'iconSecrets',
  folder_cottage: 'iconDesk',
  folder_act6_secrets: 'iconSecrets',
  achievements: 'iconAchievements',
  recycle_bin: 'iconTrash',
};

interface PondAppIconProps {
  id: PondAppId;
  alt?: string;
  className?: string;
  zoom?: number;
}

/**
 * Renders the cohesive hand-inked watercolor storybook illustration for any PondOS app.
 * Automatically scales slightly past each painting's soft cream margin so icons sit evenly
 * inside vintage parchment desktop frames, window title bars, and minimized taskbar tiles.
 */
export const PondAppIcon: React.FC<PondAppIconProps> = ({
  id,
  alt = '',
  className = 'w-full h-full',
  zoom = 1.18,
}) => {
  const key = APP_ICON_ASSETS[id];
  const extraZoom = id === 'library' ? zoom + 0.08 : zoom;
  return (
    <img
      src={IMAGE_ASSETS[key]}
      alt={alt}
      draggable={false}
      style={{ transform: `scale(${extraZoom})` }}
      className={`${className} object-cover select-none pointer-events-none`}
    />
  );
};

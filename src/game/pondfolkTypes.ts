import { BirthdayPreparationState, NpcId, PaperBoatId } from '../data/storyData';
import { FrogColorId, HatId, NpcPlacement, OutfitId } from '../data/worldConfig';

export interface PlayerRenderState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facingX: number;
  facingY: number;
  currentYaw: number;
  walkBlend: number;
  swimBlend: number;
  turnTilt: number;
  landSquash: number;
  idlePhase: number;
  blinkTimer: number;
  greetTimer: number;
  hopZ: number;
  isSwimming: boolean;
  walkPhase: number;
  croakTimer: number;
  frogColor: FrogColorId;
  hat: HatId;
  outfit: OutfitId;
  name: string;
}

export interface NpcRuntimeState extends NpcPlacement {
  walkPhase: number;
  targetX: number;
  targetY: number;
  pauseTimer: number;
  facingX: number;
  facingZ: number;
  currentYaw: number;
  walkBlend: number;
  idlePhase: number;
  blinkTimer: number;
  headYaw: number;
  greetTimer: number;
  croakTimer: number;
}

export interface ParticleFX {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  kind: 'ripple' | 'dust' | 'sparkle';
}

export interface AmbientBug {
  x: number;
  y: number;
  z: number;
  baseY: number;
  angle: number;
  speed: number;
  phaseOffset: number;
  color: string;
  kind: 'firefly' | 'butterfly' | 'spore';
}

export interface NearestInteractable {
  x: number;
  y: number;
  label: string;
}

export interface WorldDynamicState {
  currentChapter: number;
  unlockedLocations: string[];
  discoveredBoats: PaperBoatId[];
  parkCuriositiesFound: string[];
  greenhouseScrapsFound: boolean;
  birthdayPreparationState: BirthdayPreparationState;
  timeOfDay: number;
  endingCompleted: boolean;
  npcStates: Record<NpcId, { talkedCount: number }>;
}

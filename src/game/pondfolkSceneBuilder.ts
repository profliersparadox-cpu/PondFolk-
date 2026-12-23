import * as THREE from 'three';
import { PropKind, WorldProp, ZoneMapConfig } from '../data/worldConfig';
import { IMAGE_ASSETS } from '../data/imageAssets';
import { ProceduralSurfaceSet, getImageTexture } from './pondfolkTextures';
import {
  WORLD_SCALE,
  WaterUniforms,
  WindUniforms,
  addInkOutline,
  applyPaintedTerrainShader,
  applyStorybookGouache,
  applyWaterShader,
  applyWindSway,
  buildBayouStiltHut,
  buildBlossomTree,
  buildCafeUmbrellaTable,
  buildFairytaleMushroomCluster,
  buildFernCluster,
  buildGardenDetailCluster,
  buildHalfTimberCottage,
  buildHollowLog,
  buildMistyCanopyTree,
  buildMossyBoulder,
  buildOversizedFlower,
  buildPondRowboat,
  buildRaisedGardenBed,
  buildSilverBirchTree,
  buildStorybookOakTree,
  buildStringLightGarland,
  buildSunbeamRay,
  buildSwingingLanternPost,
  buildTreeTrunkInn,
  buildWarmGlowHalo,
  buildWaterfallLedge,
  buildWeepingWillow,
  createFramedIllustration,
  displaceGeometryOrganic,
  noise3D,
} from './pondfolkModels';
import { WorldDynamicState } from './pondfolkTypes';

export interface BobbingItem {
  obj: THREE.Object3D;
  baseY: number;
  phase: number;
  amp: number;
  tiltAmp: number;
}

export interface SwayingLantern {
  pivot: THREE.Group;
  phase: number;
}

export interface SmokePuff {
  mesh: THREE.Mesh;
  origin: THREE.Vector3;
  phase: number;
  speed: number;
}

export interface IndoorWallEntry {
  meshes: THREE.Mesh[];
  objects: THREE.Object3D[];
  normalX: number;
  normalZ: number;
  currentOpacity: number;
}

export interface InteriorStationAnchor {
  id: string;
  action:
    | 'hearth_tea'
    | 'lantern_toggle'
    | 'bed_rest'
    | 'suitcase_satchel'
    | 'bookshelf_atlas'
    | 'studio_desk'
    | 'window_peek'
    | 'reading_chair';
  label: string;
  worldX: number;
  worldY: number;
  worldZ: number;
  hitRadius: number;
}

export interface ZoneSceneHandle {
  group: THREE.Group;
  animatedWater: THREE.Mesh[];
  animatedWaterfalls: THREE.MeshStandardMaterial[];
  lanternLights: THREE.PointLight[];
  lanternBulbs: THREE.MeshStandardMaterial[];
  glowCaps: THREE.MeshStandardMaterial[];
  windUniforms: WindUniforms;
  waterUniforms: WaterUniforms;
  bobbingItems: BobbingItem[];
  swayingLanterns: SwayingLantern[];
  smokePuffs: SmokePuff[];
  kettleSteamPuffs: SmokePuff[];
  indoorWalls: IndoorWallEntry[];
  floatingMotes: THREE.Points | null;
  skyDomeMat?: THREE.MeshBasicMaterial;
  mailboxFlag?: THREE.Mesh;
  birthdayRope?: THREE.Object3D;
  hearthLight?: THREE.PointLight;
  hearthEmbers?: THREE.MeshStandardMaterial;
  hearthHalo?: THREE.Sprite;
  overheadLight?: THREE.PointLight;
  overheadBulb?: THREE.MeshStandardMaterial;
  overheadHalo?: THREE.Sprite;
  stationAnchors: InteriorStationAnchor[];
  applySeason: (season: 'spring' | 'summer' | 'autumn' | 'winter', nightFactor: number) => void;
  updateDynamicState: (dyn: WorldDynamicState) => void;
  dispose: () => void;
}

export function pxToWorldX(px: number, zone: ZoneMapConfig): number {
  return (px - zone.width / 2) * WORLD_SCALE;
}

export function pyToWorldZ(py: number, zone: ZoneMapConfig): number {
  return (py - zone.height / 2) * WORLD_SCALE;
}

function worldXToPx(wx: number, zone: ZoneMapConfig): number {
  return wx / WORLD_SCALE + zone.width / 2;
}

function worldZToPy(wz: number, zone: ZoneMapConfig): number {
  return wz / WORLD_SCALE + zone.height / 2;
}

/**
 * Computes gentle sculpted storybook terrain elevation at world coordinates (wx, wz).
 * Keeps cottage footprints, plazas, paths, and portals flat while gently sculpting
 * pond basins downward and outer woodland rims upward into mossy hillocks.
 */
export function worldGroundHeightAt(wx: number, wz: number, zone: ZoneMapConfig): number {
  if (zone.isIndoor || zone.isSunset) return 0;

  const px = worldXToPx(wx, zone);
  const py = worldZToPy(wz, zone);

  // Smooth pond basin depression so water nestles inside sculpted banks
  let pondDep = 0;
  for (const pond of zone.waterPonds) {
    const dx = (px - pond.x) / (pond.rx + 42);
    const dy = (py - pond.y) / (pond.ry + 42);
    const d2 = dx * dx + dy * dy;
    if (d2 < 1.15) {
      const inner = Math.max(0, 1 - d2 / 1.15);
      pondDep = Math.min(pondDep, -0.34 * inner);
    }
  }
  if (pondDep < -0.02) return pondDep;

  // Flatten factor near props, portals, and central paths
  let flatMask = 1.0;
  for (const prop of zone.props) {
    const cx = prop.x + prop.w / 2;
    const cy = prop.y + prop.h / 2;
    const pad = isCottageKind(prop.kind) ? 95 : 55;
    const dx = Math.max(0, Math.abs(px - cx) - prop.w * 0.5);
    const dy = Math.max(0, Math.abs(py - cy) - prop.h * 0.5);
    const dist = Math.hypot(dx, dy);
    if (dist < pad) {
      flatMask = Math.min(flatMask, dist / pad);
    }
  }
  for (const portal of zone.portals) {
    const cx = portal.x + portal.w / 2;
    const cy = portal.y + portal.h / 2;
    const dist = Math.hypot(px - cx, py - cy);
    if (dist < 110) {
      flatMask = Math.min(flatMask, dist / 110);
    }
  }

  // Gentle inner meadow roll + gradual rise toward outer forest perimeter
  const edgeX = Math.max(0, Math.abs(px - zone.width / 2) / (zone.width * 0.5) - 0.88);
  const edgeY = Math.max(0, Math.abs(py - zone.height / 2) / (zone.height * 0.5) - 0.88);
  const rimDist = Math.hypot(edgeX, edgeY);

  const roll =
    (noise3D(wx * 0.065, 0.4, wz * 0.065) * 0.24 +
      noise3D(wx * 0.14 + 7.1, 1.2, wz * 0.14) * 0.08) *
    flatMask;

  const rimRise = rimDist > 0 ? Math.min(4.2, Math.pow(rimDist * 3.4, 1.45) * 0.85) : 0;
  return Math.max(-0.08, roll * 0.65 + rimRise);
}

export function pxPyGroundHeightAt(px: number, py: number, zone: ZoneMapConfig): number {
  return worldGroundHeightAt(pxToWorldX(px, zone), pyToWorldZ(py, zone), zone);
}

function makeMat(params: THREE.MeshStandardMaterialParameters) {
  return new THREE.MeshStandardMaterial(params);
}

function seededRand(i: number, salt = 31): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createSubdividedDiscGeometry(rings = 10, segments = 44): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  positions.push(0, 0, 0);
  normals.push(0, 0, 1);
  uvs.push(0.5, 0.5);

  for (let r = 1; r <= rings; r++) {
    const rad = r / rings;
    for (let s = 0; s < segments; s++) {
      const a = (s / segments) * Math.PI * 2;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      positions.push(x, y, 0);
      normals.push(0, 0, 1);
      uvs.push(x * 0.5 + 0.5, y * 0.5 + 0.5);
    }
  }

  for (let s = 0; s < segments; s++) {
    const next = (s + 1) % segments;
    indices.push(0, 1 + s, 1 + next);
  }
  for (let r = 1; r < rings; r++) {
    const ringStart = 1 + (r - 1) * segments;
    const nextStart = 1 + r * segments;
    for (let s = 0; s < segments; s++) {
      const next = (s + 1) % segments;
      indices.push(ringStart + s, nextStart + s, nextStart + next);
      indices.push(ringStart + s, nextStart + next, ringStart + next);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function buildWindingWoodlandPath(
  pts: [number, number][],
  width: number,
  pathMat: THREE.Material,
  pebbleMat: THREE.Material,
  leafMat: THREE.Material,
  zone: ZoneMapConfig,
  group: THREE.Group,
  seedBase = 1
) {
  const curvePts = pts.map(([x, z]) => new THREE.Vector3(x, 0, z));
  const curve = new THREE.CatmullRomCurve3(curvePts);
  const segs = Math.max(24, pts.length * 12);

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  let accumDist = 0;
  let prevPt = curve.getPoint(0);

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const pt = curve.getPoint(t);
    const tan = curve.getTangent(t);
    if (i > 0) accumDist += pt.distanceTo(prevPt);
    prevPt = pt;

    const nx = -tan.z;
    const nz = tan.x;
    const halfW = width * (0.46 + Math.sin(t * Math.PI * 6 + seedBase) * 0.07);

    const lx = pt.x - nx * halfW;
    const lz = pt.z - nz * halfW;
    const rx = pt.x + nx * halfW;
    const rz = pt.z + nz * halfW;

    const ly = worldGroundHeightAt(lx, lz, zone) + 0.036;
    const ry = worldGroundHeightAt(rx, rz, zone) + 0.036;

    positions.push(lx, ly, lz);
    positions.push(rx, ry, rz);
    normals.push(0, 1, 0, 0, 1, 0);
    uvs.push(0, accumDist * 0.3, 1, accumDist * 0.3);

    if (i < segs) {
      const base = i * 2;
      indices.push(base, base + 2, base + 1);
      indices.push(base + 1, base + 2, base + 3);
    }

    if (i % 3 === 1) {
      const side = i % 2 === 0 ? 1 : -1;
      const px = pt.x + nx * side * (halfW + 0.14 + seededRand(i + seedBase, 2) * 0.12);
      const pz = pt.z + nz * side * (halfW + 0.14 + seededRand(i + seedBase, 4) * 0.12);
      const py = worldGroundHeightAt(px, pz, zone);
      const pebble = new THREE.Mesh(
        displaceGeometryOrganic(
          new THREE.IcosahedronGeometry(0.16 + seededRand(i + seedBase, 3) * 0.14, 1),
          { amp: 0.04, freq: 6, seed: i + seedBase }
        ),
        pebbleMat
      );
      pebble.scale.set(1.25, 0.48, 0.95);
      pebble.position.set(px, py + 0.04, pz);
      pebble.rotation.y = seededRand(i, 9) * Math.PI;
      pebble.receiveShadow = true;
      group.add(pebble);
    } else if (i % 4 === 2) {
      const side = i % 3 === 0 ? 1 : -1;
      const lxLeaf = pt.x + nx * side * (halfW * (0.65 + seededRand(i, 12) * 0.45));
      const lzLeaf = pt.z + nz * side * (halfW * (0.65 + seededRand(i, 13) * 0.45));
      const lyLeaf = worldGroundHeightAt(lxLeaf, lzLeaf, zone);
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 5, 4), leafMat);
      leaf.scale.set(1.4, 0.15, 0.65);
      leaf.position.set(lxLeaf, lyLeaf + 0.045, lzLeaf);
      leaf.rotation.y = seededRand(i, 14) * Math.PI;
      group.add(leaf);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, pathMat);
  mesh.receiveShadow = true;
  group.add(mesh);
}

function isCottageKind(kind: PropKind): boolean {
  return (
    kind === 'cottage_home' ||
    kind === 'cottage_yoda' ||
    kind === 'cottage_archive' ||
    kind === 'cottage_trading' ||
    kind === 'cottage_greenhouse' ||
    kind === 'cottage_post' ||
    kind === 'hollow_tree_exterior'
  );
}

function buildCottageMesh(
  prop: WorldProp,
  surfaces: ProceduralSurfaceSet,
  smokePuffs: SmokePuff[]
): { group: THREE.Group; roofMat?: THREE.MeshStandardMaterial } {
  const w = Math.max(3.8, prop.w * WORLD_SCALE);
  const d = Math.max(3.4, prop.h * WORLD_SCALE * 0.8);

  let built: { group: THREE.Group; roofMat: THREE.MeshStandardMaterial };

  if (prop.kind === 'hollow_tree_exterior' || prop.kind === 'cottage_archive') {
    built = buildTreeTrunkInn({
      width: w,
      barkTex: surfaces.barkTex,
      barkBump: surfaces.barkBump,
      shingleTex: surfaces.roofShingleTex,
      latticeTex: surfaces.latticeWindowTex,
      foliageTex: surfaces.foliageTex,
      leafClusterTex: surfaces.leafClusterTex,
      warmGlowTex: surfaces.warmGlowSpriteTex,
    });
  } else if (prop.kind === 'cottage_greenhouse') {
    const g = new THREE.Group();
    const stone = applyStorybookGouache(
      makeMat({ map: surfaces.stonePath, color: '#797E6E', roughness: 0.92 }),
      0.08,
      0.22
    );
    const glass = makeMat({
      color: '#BEE0CE',
      roughness: 0.3,
      metalness: 0.08,
      transparent: true,
      opacity: 0.56,
    });
    const frameMat = applyStorybookGouache(
      makeMat({ map: surfaces.barkTex, color: '#5E724C', roughness: 0.84 }),
      0.08,
      0.22
    );

    const baseWall = new THREE.Mesh(
      displaceGeometryOrganic(new THREE.BoxGeometry(w, 0.88, d, 5, 2, 5), { amp: 0.03, freq: 3, seed: 4 }),
      stone
    );
    baseWall.position.y = 0.44;
    baseWall.castShadow = true;
    baseWall.receiveShadow = true;
    addInkOutline(baseWall, 1.028);

    const glassBody = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 2.5, d * 0.92), glass);
    glassBody.position.y = 2.1;

    const gable = new THREE.Mesh(
      new THREE.CylinderGeometry(d * 0.48, d * 0.48, w * 0.96, 14, 1, false, 0, Math.PI),
      glass
    );
    gable.rotation.z = Math.PI / 2;
    gable.position.y = 3.32;

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(w * 1.02, 0.16, 0.18), frameMat);
    ridge.position.y = 3.35 + d * 0.47;
    addInkOutline(ridge, 1.04);

    for (let r = -2; r <= 2; r++) {
      const rx = (r / 2) * w * 0.46;
      const postL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.55, 0.12), frameMat);
      postL.position.set(rx, 2.1, d * 0.46);
      const postR = postL.clone();
      postR.position.z = -d * 0.46;
      const arch = new THREE.Mesh(new THREE.TorusGeometry(d * 0.46, 0.06, 6, 14, Math.PI), frameMat);
      arch.rotation.y = Math.PI / 2;
      arch.position.set(rx, 3.32, 0);
      addInkOutline(arch, 1.06);
      g.add(postL, postR, arch);
    }

    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.1, 0.25), frameMat);
    doorFrame.position.set(0, 1.05, d * 0.47);
    addInkOutline(doorFrame, 1.04);

    const fernMat = new THREE.MeshStandardMaterial({
      map: surfaces.leafClusterTex,
      color: '#88AA64',
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      roughness: 0.85,
    });
    for (let i = -1; i <= 1; i++) {
      for (let c = 0; c < 2; c++) {
        const card = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), fernMat);
        card.position.set(i * (w * 0.25), 1.35, 0);
        card.rotation.y = c * Math.PI * 0.5 + i * 0.4;
        g.add(card);
      }
    }

    const gHalo = buildWarmGlowHalo(surfaces.warmGlowSpriteTex, 2.6, '#FFE39C', 0.4);
    gHalo.position.set(0, 2.2, 0);
    g.add(baseWall, glassBody, gable, ridge, doorFrame, gHalo);
    built = { group: g, roofMat: frameMat };
  } else {
    const useTealRoof =
      prop.kind === 'cottage_home' ||
      prop.kind === 'cottage_yoda' ||
      prop.kind === 'cottage_post';
    const tint =
      prop.kind === 'cottage_home'
        ? '#408A8C'
        : prop.kind === 'cottage_yoda'
        ? '#458A84'
        : prop.kind === 'cottage_trading'
        ? '#D48562'
        : prop.kind === 'cottage_post'
        ? '#55948E'
        : '#C67B5C';

    built = buildHalfTimberCottage({
      width: w,
      depth: d,
      halfTimberTex: surfaces.halfTimberTex,
      shingleTex: surfaces.roofShingleTex,
      tealShingleTex: surfaces.tealShingleTex,
      useTealRoof,
      roofBump: surfaces.roofBump,
      latticeTex: surfaces.latticeWindowTex,
      barkTex: surfaces.barkTex,
      stoneTex: surfaces.stonePath,
      foliageTex: surfaces.foliageTex,
      leafClusterTex: surfaces.leafClusterTex,
      warmGlowTex: surfaces.warmGlowSpriteTex,
      roofTint: tint,
      hasBalcony: prop.kind !== 'cottage_post',
      hasStairs: prop.kind === 'cottage_home' || prop.kind === 'cottage_yoda',
      turquoiseDoor: prop.kind !== 'cottage_trading',
      seed: Math.round(prop.x + prop.y),
    });
  }

  if (prop.kind !== 'cottage_greenhouse' && prop.kind !== 'hollow_tree_exterior') {
    const smokeMat = new THREE.MeshBasicMaterial({
      color: '#F5EEDD',
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    });
    for (let p = 0; p < 3; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), smokeMat.clone());
      puff.position.set(w * 0.26, 7.15, -d * 0.15);
      built.group.add(puff);
      smokePuffs.push({
        mesh: puff,
        origin: new THREE.Vector3(w * 0.26, 7.1, -d * 0.15),
        phase: (p / 3) * Math.PI * 2 + prop.x * 0.01,
        speed: 0.36 + (p % 2) * 0.08,
      });
    }
  }

  // Replace flat photo cards outside cottages with tactile carved wooden garden props & flower barrels
  const frontZ =
    prop.kind === 'cottage_archive' || prop.kind === 'hollow_tree_exterior' ? w * 0.54 : d * 0.58;
  const gardenCorner = buildGardenDetailCluster({
    kind: prop.kind === 'cottage_yoda' ? 'wheelbarrow' : prop.kind === 'cottage_trading' ? 'crates_barrel' : 'fence_pots',
    barkTex: surfaces.barkTex,
    seed: Math.round(prop.x),
  });
  gardenCorner.position.set(w * 0.42, 0, frontZ + 0.35);
  gardenCorner.rotation.y = -0.32;
  built.group.add(gardenCorner);

  return { group: built.group, roofMat: built.roofMat };
}

function buildBookshelfMesh(surfaces: ProceduralSurfaceSet): THREE.Group {
  const g = new THREE.Group();
  const wood = applyStorybookGouache(
    makeMat({ map: surfaces.barkTex, color: '#8A633E', roughness: 0.86 }),
    0.08,
    0.22
  );
  const caseBox = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.45, 0.72), wood);
  caseBox.position.y = 1.22;
  caseBox.castShadow = true;
  addInkOutline(caseBox, 1.03);
  g.add(caseBox);

  const bookColors = ['#B66A52', '#6A8A4F', '#7BA7A0', '#E5B24C', '#D8C398', '#8F6A7B'];
  for (let row = 0; row < 2; row++) {
    for (let b = 0; b < 6; b++) {
      const h = 0.42 + ((row + b) % 3) * 0.06;
      const bk = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, h, 0.44),
        makeMat({ color: bookColors[(row * 3 + b) % bookColors.length], roughness: 0.84 })
      );
      bk.position.set(-0.78 + b * 0.31, 0.84 + row * 0.82 + h * 0.5 - 0.22, 0.22);
      if (b === 5 && row === 0) bk.rotation.z = 0.14;
      addInkOutline(bk, 1.05);
      g.add(bk);
    }
  }
  return g;
}

function buildStorybookFireplace(surfaces: ProceduralSurfaceSet): {
  group: THREE.Group;
  light: THREE.PointLight;
  embersMat: THREE.MeshStandardMaterial;
  fireHalo: THREE.Sprite;
  steamPuffs: SmokePuff[];
} {
  const g = new THREE.Group();
  const stoneMat = applyStorybookGouache(
    makeMat({ map: surfaces.stonePath, color: '#8C8474', roughness: 0.94 }),
    0.09,
    0.24
  );
  const woodMat = applyStorybookGouache(
    makeMat({ map: surfaces.barkTex, color: '#5A3E27', roughness: 0.86 }),
    0.08,
    0.22
  );

  const hearthBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.28, 1.35), stoneMat);
  hearthBase.position.y = 0.14;
  hearthBase.receiveShadow = true;
  addInkOutline(hearthBase, 1.03);
  const surround = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.05, 0.95), stoneMat);
  surround.position.set(0, 1.15, -0.1);
  surround.castShadow = true;
  addInkOutline(surround, 1.03);
  const chimneyStack = new THREE.Mesh(new THREE.BoxGeometry(1.35, 3.9, 0.82), stoneMat);
  chimneyStack.position.set(0, 4.0, -0.15);
  addInkOutline(chimneyStack, 1.03);
  const firebox = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 1.1, 0.55),
    makeMat({ color: '#1F1812', roughness: 0.95 })
  );
  firebox.position.set(0, 0.8, 0.14);
  const embersMat = makeMat({
    color: '#E97D32',
    emissive: new THREE.Color('#FF9A3C'),
    emissiveIntensity: 1.35,
    roughness: 0.6,
  });
  const embers = new THREE.Mesh(
    displaceGeometryOrganic(new THREE.IcosahedronGeometry(0.36, 1), { amp: 0.08, freq: 5, seed: 2 }),
    embersMat
  );
  embers.scale.set(1.5, 0.55, 0.8);
  embers.position.set(0, 0.42, 0.22);

  // Split firewood logs crossed inside the hearth
  const logMat = makeMat({ map: surfaces.barkTex, color: '#4A2E1A', roughness: 0.92 });
  [-0.25, 0.25].forEach((ang, idx) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.95, 7), logMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = ang;
    log.position.set(0, 0.36 + idx * 0.08, 0.24);
    g.add(log);
  });

  // Curved stone arch voussoirs framing the hearth firebox
  const ironMat = makeMat({ color: '#3E2E24', metalness: 0.65, roughness: 0.45 });
  const copperMat = makeMat({ color: '#C97B48', metalness: 0.68, roughness: 0.28 });
  for (let v = 0; v < 7; v++) {
    const ang = (v / 6) * Math.PI;
    const brick = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.22, 0.34),
      stoneMat
    );
    brick.position.set(Math.cos(ang) * 0.68, 1.1 + Math.sin(ang) * 0.46, 0.38);
    brick.rotation.z = ang - Math.PI / 2;
    addInkOutline(brick, 1.03);
    g.add(brick);
  }

  // Layered flickering 3D hearth flames inside the stone arch
  const flameOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.72, 7),
    makeMat({ color: '#F06A24', emissive: new THREE.Color('#FF7B24'), emissiveIntensity: 1.5, roughness: 0.4 })
  );
  flameOuter.position.set(0, 0.74, 0.24);
  const flameMid = new THREE.Mesh(
    new THREE.ConeGeometry(0.2, 0.56, 7),
    makeMat({ color: '#FFA834', emissive: new THREE.Color('#FFB838'), emissiveIntensity: 1.7, roughness: 0.35 })
  );
  flameMid.position.set(-0.08, 0.68, 0.28);
  flameMid.rotation.z = 0.14;
  const flameCore = new THREE.Mesh(
    new THREE.ConeGeometry(0.13, 0.38, 6),
    makeMat({ color: '#FFF2B2', emissive: new THREE.Color('#FFE899'), emissiveIntensity: 1.9, roughness: 0.3 })
  );
  flameCore.position.set(0.06, 0.6, 0.31);
  flameCore.rotation.z = -0.1;
  g.add(flameOuter, flameMid, flameCore);

  const fireHalo = buildWarmGlowHalo(surfaces.warmGlowSpriteTex, 3.0, '#FFB34D', 0.76);
  fireHalo.position.set(0, 0.85, 0.48);

  const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.22, 1.18), woodMat);
  mantel.position.set(0, 2.22, -0.02);
  addInkOutline(mantel, 1.03);

  // Hanging copper frying pans & skillet suspended from iron hooks beneath mantel
  [-0.86, -0.56, 0.56, 0.86].forEach((px, idx) => {
    const r = idx % 2 === 0 ? 0.19 : 0.15;
    const handleBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.04), ironMat);
    handleBar.position.set(px, 1.96, 0.54);
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.9, 0.06, 12), copperMat);
    pan.rotation.x = Math.PI / 2;
    pan.position.set(px, 1.72, 0.54);
    addInkOutline(pan, 1.04);
    g.add(handleBar, pan);
  });

  // Spice jars & wooden rack perched on the mantel
  const spiceCols = ['#C45A40', '#E5B24C', '#6F9854', '#9E73A0'];
  spiceCols.forEach((sc, idx) => {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.19, 8),
      makeMat({ color: sc, roughness: 0.45 })
    );
    jar.position.set(-0.18 + idx * 0.17, 2.43, 0.16);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.045, 8), woodMat);
    lid.position.set(-0.18 + idx * 0.17, 2.54, 0.16);
    g.add(jar, lid);
  });

  // Utensil crock beside hearth base
  const crock = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.14, 0.36, 10),
    makeMat({ color: '#B07D52', roughness: 0.8 })
  );
  crock.position.set(1.02, 0.36, 0.35);
  const spoon = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), woodMat);
  spoon.position.set(0.98, 0.62, 0.34);
  spoon.rotation.z = 0.2;
  const spoon2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), ironMat);
  spoon2.position.set(1.06, 0.6, 0.36);
  spoon2.rotation.z = -0.18;
  g.add(crock, spoon, spoon2);

  // Iron trivet + copper kettle beside the coals (steaming!)
  const kettle = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 10),
    copperMat
  );
  kettle.position.set(-0.52, 2.54, 0.05);
  addInkOutline(kettle, 1.045);
  const spout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.05, 0.22, 6),
    copperMat
  );
  spout.position.set(-0.31, 2.6, 0.05);
  spout.rotation.z = -0.8;
  const kHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.19, 0.025, 6, 12, Math.PI),
    ironMat
  );
  kHandle.position.set(-0.52, 2.7, 0.05);

  // Rising 3D kettle steam puffs
  const steamPuffs: SmokePuff[] = [];
  for (let p = 0; p < 4; p++) {
    const smMat = new THREE.MeshBasicMaterial({
      color: '#FFF9EC',
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.095, 7, 6), smMat);
    puff.position.set(-0.22, 2.79 + p * 0.2, 0.05);
    g.add(puff);
    steamPuffs.push({
      mesh: puff,
      origin: new THREE.Vector3(-0.22, 2.72, 0.05),
      phase: (p / 4) * Math.PI * 2,
      speed: 0.72,
    });
  }

  const candle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.07, 0.28, 8),
    makeMat({ color: '#FAF1D6', emissive: new THREE.Color('#F2B249'), emissiveIntensity: 0.65, roughness: 0.7 })
  );
  candle.position.set(0.76, 2.48, 0.05);
  const candleHalo = buildWarmGlowHalo(surfaces.warmGlowSpriteTex, 0.9, '#FFD37A', 0.58);
  candleHalo.position.set(0.76, 2.7, 0.06);

  const light = new THREE.PointLight('#FFAE54', 16, 22, 1.4);
  light.position.set(0, 1.15, 0.95);

  g.add(hearthBase, surround, chimneyStack, firebox, embers, fireHalo, mantel, kettle, spout, kHandle, candle, candleHalo, light);
  return { group: g, light, embersMat, fireHalo, steamPuffs };
}

function buildVelvetReadingChair(surfaces: ProceduralSurfaceSet): THREE.Group {
  const g = new THREE.Group();
  const velvet = applyStorybookGouache(
    makeMat({ map: surfaces.clothWeaveTex, color: '#4B6F52', roughness: 0.86 }),
    0.08,
    0.18
  );
  const oak = applyStorybookGouache(
    makeMat({ map: surfaces.barkTex, color: '#6E4B2F', roughness: 0.82 }),
    0.07,
    0.18
  );
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 1.32), velvet);
  seat.position.y = 0.68;
  seat.castShadow = true;
  addInkOutline(seat, 1.03);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.28, 0.34), velvet);
  back.position.set(0, 1.32, -0.5);
  back.rotation.x = -0.1;
  back.castShadow = true;
  addInkOutline(back, 1.03);
  [-0.76, 0.76].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.54, 1.24), velvet);
    arm.position.set(ax, 0.92, -0.02);
    arm.castShadow = true;
    addInkOutline(arm, 1.035);
    g.add(arm);
  });
  [
    [-0.58, -0.52],
    [0.58, -0.52],
    [-0.58, 0.52],
    [0.58, 0.52],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.5, 8), oak);
    leg.position.set(lx, 0.25, lz);
    g.add(leg);
  });
  // Round tea side table + steaming teacup
  const sideTableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.09, 16), oak);
  sideTableTop.position.set(-1.35, 0.96, 0.2);
  addInkOutline(sideTableTop, 1.04);
  const sideTablePed = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 0.96, 10), oak);
  sideTablePed.position.set(-1.35, 0.48, 0.2);
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.08, 0.16, 10),
    makeMat({ color: '#FAF2DE', roughness: 0.45 })
  );
  cup.position.set(-1.35, 1.08, 0.2);
  const cushion = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.46, 0.18),
    makeMat({ map: surfaces.clothWeaveTex, color: '#E2A85C', roughness: 0.9 })
  );
  cushion.position.set(0.18, 1.05, -0.26);
  cushion.rotation.z = -0.14;
  addInkOutline(cushion, 1.04);
  g.add(sideTableTop, sideTablePed, cup, cushion);
  return g;
}

function buildArtistEasel(surfaces: ProceduralSurfaceSet): THREE.Group {
  const g = new THREE.Group();
  const wood = applyStorybookGouache(
    makeMat({ map: surfaces.barkTex, color: '#8A603C', roughness: 0.82 }),
    0.06,
    0.16
  );
  [-0.36, 0.36].forEach((ox, idx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.45, 7), wood);
    leg.position.set(ox, 1.18, 0.05);
    leg.rotation.z = idx === 0 ? -0.14 : 0.14;
    leg.rotation.x = 0.12;
    g.add(leg);
  });
  const backLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.35, 7), wood);
  backLeg.position.set(0, 1.1, -0.58);
  backLeg.rotation.x = -0.34;
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.18), wood);
  ledge.position.set(0, 1.15, 0.24);
  const canvasBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.95, 0.06),
    makeMat({ map: getImageTexture(IMAGE_ASSETS.pondfolkPaperBoatPond), roughness: 0.78 })
  );
  canvasBoard.position.set(0, 1.66, 0.15);
  canvasBoard.rotation.x = -0.12;
  addInkOutline(canvasBoard, 1.03);
  g.add(backLeg, ledge, canvasBoard);
  return g;
}

function buildBrassChandelier(surfaces: ProceduralSurfaceSet): {
  group: THREE.Group;
  bulbMat: THREE.MeshStandardMaterial;
  halo: THREE.Sprite;
} {
  const g = new THREE.Group();
  const iron = makeMat({ color: '#4A3A2C', metalness: 0.72, roughness: 0.42 });
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.65, 6), iron);
  chain.position.y = 0.82;
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.045, 8, 22), iron);
  hoop.rotation.x = Math.PI / 2;
  const bulbMat = makeMat({
    color: '#FFE8A8',
    emissive: new THREE.Color('#F5B84E'),
    emissiveIntensity: 1.35,
    roughness: 0.35,
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.86, 6), iron);
    arm.rotation.z = Math.PI / 2;
    arm.rotation.y = a;
    arm.position.set(Math.cos(a) * 0.43, 0, Math.sin(a) * 0.43);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.24, 7), makeMat({ color: '#FAF2DE', roughness: 0.6 }));
    candle.position.set(Math.cos(a) * 0.88, 0.14, Math.sin(a) * 0.88);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.055, 7, 7), bulbMat);
    flame.scale.set(0.85, 1.5, 0.85);
    flame.position.set(Math.cos(a) * 0.88, 0.31, Math.sin(a) * 0.88);
    g.add(arm, candle, flame);
  }
  const halo = buildWarmGlowHalo(surfaces.warmGlowSpriteTex, 4.2, '#FFD27A', 0.56);
  halo.position.y = 0.2;
  g.add(chain, hoop, halo);
  return { group: g, bulbMat, halo };
}

function buildPottedFern(surfaces: ProceduralSurfaceSet, windUniforms: WindUniforms): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.34, 0.65, 14),
    applyStorybookGouache(makeMat({ map: surfaces.barkTex, color: '#B66A52', roughness: 0.84 }), 0.08, 0.22)
  );
  pot.position.y = 0.325;
  pot.castShadow = true;
  addInkOutline(pot, 1.05);
  g.add(pot);

  const fern = buildFernCluster(0.9, windUniforms, 3, surfaces.fernFrondTex);
  fern.position.y = 0.58;
  g.add(fern);
  return g;
}

function populateInstancedMeadow(
  zone: ZoneMapConfig,
  windUniforms: WindUniforms,
  group: THREE.Group
): { grassMat: THREE.MeshStandardMaterial; flowerMat: THREE.MeshStandardMaterial } {
  const zoneW = zone.width * WORLD_SCALE;
  const zoneD = zone.height * WORLD_SCALE;
  const isGrotto = zone.id === 'hidden_grove';
  const isCommons = zone.id === 'wildflower_commons';
  const isSunset = Boolean(zone.isSunset);
  const isBirthday = zone.id === 'birthday_clearing';

  const isNearBlocked = (px: number, py: number) => {
    for (const pond of zone.waterPonds) {
      const dx = (px - pond.x) / (pond.rx + 46);
      const dy = (py - pond.y) / (pond.ry + 46);
      if (dx * dx + dy * dy <= 1) return true;
    }
    for (const prop of zone.props) {
      if (
        px >= prop.x - 24 &&
        px <= prop.x + prop.w + 24 &&
        py >= prop.y - 22 &&
        py <= prop.y + prop.h + 28
      ) {
        return true;
      }
    }
    return false;
  };

  // Tapered grass blade cluster geometry (3 crossed blades per instance for lush organic tufts)
  const grassGeo = new THREE.ConeGeometry(0.065, 0.58, 3);
  grassGeo.translate(0, 0.29, 0);
  const grassMat = applyWindSway(
    makeMat({
      color: isGrotto ? '#4A7F73' : isSunset ? '#8B874A' : isCommons ? '#7FA558' : '#749650',
      roughness: 0.88,
    }),
    windUniforms,
    0.16,
    1.8,
    0.04
  );

  const grassCount = zone.id === 'village' ? 1100 : 620;
  const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
  grassInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();
  const grassPalette = isGrotto
    ? ['#3E6D61', '#4F8C7D', '#30544B', '#64A392']
    : isSunset
    ? ['#7D7642', '#9C8F50', '#6E6838', '#B59B5D']
    : ['#6E904E', '#88A763', '#5D7B40', '#96B36D', '#A7B56E'];

  let placedGrass = 0;
  for (let i = 0; i < grassCount * 3 && placedGrass < grassCount; i++) {
    const px = 32 + seededRand(i, 201) * (zone.width - 64);
    const py = 32 + seededRand(i, 202) * (zone.height - 64);
    if (isNearBlocked(px, py)) continue;
    const wx = pxToWorldX(px, zone) + (seededRand(i, 203) - 0.5) * 0.4;
    const wz = pyToWorldZ(py, zone) + (seededRand(i, 204) - 0.5) * 0.4;
    const gy = worldGroundHeightAt(wx, wz, zone);
    dummy.position.set(wx, gy, wz);
    dummy.rotation.set(
      (seededRand(i, 205) - 0.5) * 0.26,
      seededRand(i, 206) * Math.PI * 2,
      (seededRand(i, 207) - 0.5) * 0.26
    );
    const sc = 0.65 + seededRand(i, 208) * 1.05;
    dummy.scale.set(sc, sc * (0.78 + seededRand(i, 209) * 0.62), sc);
    dummy.updateMatrix();
    grassInst.setMatrixAt(placedGrass, dummy.matrix);
    colorTmp.set(grassPalette[placedGrass % grassPalette.length]);
    grassInst.setColorAt(placedGrass, colorTmp);
    placedGrass++;
  }
  grassInst.count = placedGrass;
  grassInst.instanceMatrix.needsUpdate = true;
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  grassInst.computeBoundingSphere();
  grassInst.frustumCulled = false;
  group.add(grassInst);

  // Hand-cupped 5-petal wildflower cluster geometry instead of geometric dodecahedrons
  const petalDisc = new THREE.CylinderGeometry(0.14, 0.04, 0.08, 5);
  petalDisc.translate(0, 0.36, 0);
  const flowerMat = applyWindSway(
    makeMat({
      color: '#FFFFFF',
      roughness: 0.72,
      emissive: isGrotto ? new THREE.Color('#275953') : new THREE.Color('#000000'),
      emissiveIntensity: isGrotto ? 0.45 : 0,
    }),
    windUniforms,
    0.18,
    1.85,
    0.05
  );
  const flowerCount = isCommons || isBirthday ? 360 : 250;
  const flowerInst = new THREE.InstancedMesh(petalDisc, flowerMat, flowerCount);
  const petalPalette = isGrotto
    ? ['#7DE8DE', '#B388EB', '#E9B44C', '#A6F4EC']
    : isSunset
    ? ['#ECC05A', '#DF838D', '#F2E7CE', '#E59F68']
    : ['#DF848C', '#ECC05A', '#F2E7CE', '#94AEC1', '#D9A07A'];

  let placedFlowers = 0;
  for (let i = 0; i < flowerCount * 3 && placedFlowers < flowerCount; i++) {
    const px = 38 + seededRand(i, 301) * (zone.width - 76);
    const py = 38 + seededRand(i, 302) * (zone.height - 76);
    if (isNearBlocked(px, py)) continue;
    const wx = pxToWorldX(px, zone);
    const wz = pyToWorldZ(py, zone);
    const gy = worldGroundHeightAt(wx, wz, zone);
    dummy.position.set(wx, gy, wz);
    dummy.rotation.set(
      (seededRand(i, 305) - 0.5) * 0.25,
      seededRand(i, 303) * Math.PI * 2,
      (seededRand(i, 306) - 0.5) * 0.25
    );
    const sc = 0.76 + seededRand(i, 304) * 0.9;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    flowerInst.setMatrixAt(placedFlowers, dummy.matrix);
    colorTmp.set(petalPalette[placedFlowers % petalPalette.length]);
    flowerInst.setColorAt(placedFlowers, colorTmp);
    placedFlowers++;
  }
  flowerInst.count = placedFlowers;
  flowerInst.instanceMatrix.needsUpdate = true;
  if (flowerInst.instanceColor) flowerInst.instanceColor.needsUpdate = true;
  flowerInst.computeBoundingSphere();
  flowerInst.frustumCulled = false;
  group.add(flowerInst);

  if (!isSunset) {
    const outerCount = 260;
    const outerInst = new THREE.InstancedMesh(grassGeo, grassMat, outerCount);
    for (let i = 0; i < outerCount; i++) {
      const ang = seededRand(i, 401) * Math.PI * 2;
      const radScale = 0.54 + seededRand(i, 402) * 0.45;
      const wx = Math.cos(ang) * zoneW * radScale;
      const wz = Math.sin(ang) * zoneD * radScale;
      const gy = worldGroundHeightAt(wx, wz, zone);
      dummy.position.set(wx, gy, wz);
      dummy.rotation.set(0, seededRand(i, 403) * Math.PI * 2, 0);
      const sc = 1.0 + seededRand(i, 404) * 1.1;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      outerInst.setMatrixAt(i, dummy.matrix);
      colorTmp.set(grassPalette[i % grassPalette.length]);
      outerInst.setColorAt(i, colorTmp);
    }
    outerInst.instanceMatrix.needsUpdate = true;
    if (outerInst.instanceColor) outerInst.instanceColor.needsUpdate = true;
    outerInst.computeBoundingSphere();
    outerInst.frustumCulled = false;
    group.add(outerInst);
  }
  return { grassMat, flowerMat };
}

export function buildZoneScene(
  zone: ZoneMapConfig,
  surfaces: ProceduralSurfaceSet,
  initialDyn: WorldDynamicState
): ZoneSceneHandle {
  const group = new THREE.Group();
  const animatedWater: THREE.Mesh[] = [];
  const animatedWaterfalls: THREE.MeshStandardMaterial[] = [];
  const lanternLights: THREE.PointLight[] = [];
  const lanternBulbs: THREE.MeshStandardMaterial[] = [];
  const glowCaps: THREE.MeshStandardMaterial[] = [];
  const windUniforms: WindUniforms = { uTime: { value: 0 } };
  const waterUniforms: WaterUniforms = { uTime: { value: 0 }, uNight: { value: 0 } };
  const bobbingItems: BobbingItem[] = [];
  const swayingLanterns: SwayingLantern[] = [];
  const smokePuffs: SmokePuff[] = [];
  const kettleSteamPuffs: SmokePuff[] = [];
  const indoorWalls: IndoorWallEntry[] = [];
  const stationAnchors: InteriorStationAnchor[] = [];
  let floatingMotes: THREE.Points | null = null;
  let skyDomeMat: THREE.MeshBasicMaterial | undefined;
  let terrainMat: THREE.MeshStandardMaterial | undefined;
  let seasonGrassMat: THREE.MeshStandardMaterial | undefined;
  let seasonFlowerMat: THREE.MeshStandardMaterial | undefined;
  let hearthLight: THREE.PointLight | undefined;
  let hearthEmbers: THREE.MeshStandardMaterial | undefined;
  let hearthHalo: THREE.Sprite | undefined;
  let overheadLight: THREE.PointLight | undefined;
  let overheadBulb: THREE.MeshStandardMaterial | undefined;
  let overheadHalo: THREE.Sprite | undefined;

  let mailboxFlag: THREE.Mesh | undefined;
  let birthdayRope: THREE.Object3D | undefined;

  const zoneW = zone.width * WORLD_SCALE;
  const zoneD = zone.height * WORLD_SCALE;

  // 1. Ground Terrain & Zone Atmosphere
  if (zone.isIndoor) {
    // Cozy sunlit woodland exterior sky dome seen gently outside fading walls & windows
    skyDomeMat = new THREE.MeshBasicMaterial({
      map: surfaces.skyDomeTex,
      color: zone.id === 'hollow_tree' ? '#705A42' : '#DCE4CE',
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    });
    const indoorDome = new THREE.Mesh(new THREE.SphereGeometry(68, 28, 18), skyDomeMat);
    indoorDome.position.y = -2;
    group.add(indoorDome);

    const floorMat = applyStorybookGouache(
      makeMat({
        map: surfaces.woodFloor,
        bumpMap: surfaces.woodBump,
        bumpScale: 0.036,
        roughness: 0.84,
      }),
      0.08,
      0.16
    );
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(zoneW, zoneD), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    group.add(floor);

    // Braided circular/oval woven cottage rug with sage border ring & warm cream weave
    const rugOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(zoneW * 0.258, zoneW * 0.264, 0.03, 32),
      applyStorybookGouache(makeMat({ color: '#7CA85A', roughness: 0.92 }), 0.06, 0.14)
    );
    rugOuter.scale.set(1.05, 1, 0.74);
    rugOuter.position.set(0, 0.015, 0.85);
    rugOuter.receiveShadow = true;

    const rugMat = applyStorybookGouache(
      makeMat({
        map: surfaces.rugWeaveTex,
        color: zone.id === 'hollow_tree' ? '#DFC2A6' : '#F4E8CD',
        roughness: 0.92,
      }),
      0.08,
      0.12
    );
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(zoneW * 0.236, zoneW * 0.238, 0.044, 32), rugMat);
    rug.scale.set(1.05, 1, 0.74);
    rug.position.set(0, 0.025, 0.85);
    rug.receiveShadow = true;
    group.add(rugOuter, rug);

    // Warm sunlit window shafts inside cozy cottages
    [-zoneW * 0.18, zoneW * 0.2].forEach((sx) => {
      const sunShaft = buildSunbeamRay(8.5, 2.4);
      sunShaft.position.set(sx, 2.8, -zoneD * 0.15);
      group.add(sunShaft);
    });

    // Build all 4 cutaway/angle-fading walls so 360-degree camera orbit is unobstructed & cozy from every angle!
    const wallH = 6.6;
    const makeIndoorWallMat = () =>
      makeMat({
        map: zone.id === 'hollow_tree' ? surfaces.barkTex : surfaces.halfTimberTex,
        color: zone.id === 'hollow_tree' ? '#84644A' : '#FCF4DF',
        roughness: 0.86,
        transparent: true,
        opacity: 1,
      });

    const beamMat = makeMat({
      map: surfaces.barkTex,
      color: '#9C6B42',
      roughness: 0.84,
      transparent: true,
      opacity: 1,
    });

    const dadoMat = makeMat({
      map: surfaces.barkTex,
      color: '#A8774D',
      roughness: 0.86,
      transparent: true,
      opacity: 1,
    });

    const addWallGroup = (
      w: number,
      d: number,
      px: number,
      pz: number,
      nx: number,
      nz: number,
      isBackDoorSide = false
    ): IndoorWallEntry => {
      const meshes: THREE.Mesh[] = [];
      const objects: THREE.Object3D[] = [];
      const wMat = makeIndoorWallMat();
      const wallMesh = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), wMat);
      wallMesh.position.set(px, wallH / 2, pz);
      wallMesh.receiveShadow = true;
      group.add(wallMesh);
      meshes.push(wallMesh);
      objects.push(wallMesh);

      const trimBot = new THREE.Mesh(
        new THREE.BoxGeometry(w > d ? w : d + 0.14, 0.34, w > d ? 0.52 : w),
        beamMat.clone()
      );
      if (w < d) trimBot.rotation.y = Math.PI / 2;
      trimBot.position.set(px, 0.17, pz);
      group.add(trimBot);
      meshes.push(trimBot);
      objects.push(trimBot);

      // Timber dado wainscoting panel & chair rail for hand-crafted cottage warmth
      const dado = new THREE.Mesh(
        new THREE.BoxGeometry(w > d ? w : d + 0.08, 1.35, w > d ? 0.46 : w),
        dadoMat.clone()
      );
      if (w < d) dado.rotation.y = Math.PI / 2;
      dado.position.set(px, 0.85, pz);
      group.add(dado);
      meshes.push(dado);
      objects.push(dado);

      const trimTop = trimBot.clone();
      trimTop.material = trimBot.material.clone();
      trimTop.position.y = wallH - 0.17;
      group.add(trimTop);
      meshes.push(trimTop);
      objects.push(trimTop);

      if (isBackDoorSide) {
        const dMat = beamMat.clone();
        const door = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.3, 0.48), dMat);
        door.position.set(0, 1.65, pz - 0.04);
        group.add(door);
        meshes.push(door);
        objects.push(door);
      }

      const entry: IndoorWallEntry = { meshes, objects, normalX: nx, normalZ: nz, currentOpacity: 1 };
      indoorWalls.push(entry);
      return entry;
    };

    const wallNorth = addWallGroup(zoneW + 0.6, 0.4, 0, -zoneD / 2 - 0.15, 0, 1, false);
    addWallGroup(zoneW + 0.6, 0.4, 0, zoneD / 2 + 0.15, 0, -1, true);
    const wallWest = addWallGroup(0.4, zoneD + 0.4, -zoneW / 2 - 0.15, 0, 1, 0, false);
    const wallEast = addWallGroup(0.4, zoneD + 0.4, zoneW / 2 + 0.15, 0, -1, 0, false);

    // Overhead timber rafters + hanging warm brass cottage lantern
    for (let bx = -zoneW * 0.35; bx <= zoneW * 0.36; bx += zoneW * 0.35) {
      const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, zoneD), beamMat);
      rafter.position.set(bx, wallH - 0.14, 0);
      group.add(rafter);
    }
    group.add(
      buildStringLightGarland(
        new THREE.Vector3(-zoneW * 0.38, 5.2, -zoneD * 0.25),
        new THREE.Vector3(zoneW * 0.38, 5.2, -zoneD * 0.25),
        surfaces.warmGlowSpriteTex
      )
    );

    if (zone.id === 'hollow_tree') {
      const chandelier = buildBrassChandelier(surfaces);
      chandelier.group.position.set(0, 5.15, 0);
      group.add(chandelier.group);
      overheadBulb = chandelier.bulbMat;
      overheadHalo = chandelier.halo;
      stationAnchors.push({
        id: 'ht_chandelier',
        action: 'lantern_toggle',
        label: 'Toggle Library Chandelier',
        worldX: 0,
        worldY: 4.9,
        worldZ: 0,
        hitRadius: 1.9,
      });
    } else {
      const roomLanternMat = makeMat({
        color: '#FFE6A0',
        emissive: new THREE.Color('#F2B249'),
        emissiveIntensity: 1.25,
      });
      const roomLantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), roomLanternMat);
      roomLantern.position.set(0, 5.1, 0);
      const roomHalo = buildWarmGlowHalo(surfaces.warmGlowSpriteTex, 3.2, '#FFCD70', 0.54);
      roomHalo.position.set(0, 5.1, 0);
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6),
        makeMat({ color: '#4A3A2C', metalness: 0.65, roughness: 0.45 })
      );
      rod.position.set(0, 5.85, 0);
      group.add(rod, roomLantern, roomHalo);
      overheadBulb = roomLanternMat;
      overheadHalo = roomHalo;
      stationAnchors.push({
        id: `${zone.id}_lantern`,
        action: 'lantern_toggle',
        label: 'Toggle Overhead Lantern',
        worldX: 0,
        worldY: 4.9,
        worldZ: 0,
        hitRadius: 1.6,
      });
    }

    [-zoneW * 0.42, zoneW * 0.42].forEach((px, idx) => {
      const fern = buildPottedFern(surfaces, windUniforms);
      fern.position.set(px, 0, -zoneD * 0.38);
      fern.rotation.y = idx * 0.8;
      group.add(fern);
    });

    // Cozy Stone Hearth Fireplace inside Player Cottage & Yoda Cottage
    if (zone.id === 'player_cottage' || zone.id === 'yoda_cottage') {
      const hearth = buildStorybookFireplace(surfaces);
      hearth.group.position.set(-zoneW * 0.43, 0, 0.4);
      hearth.group.rotation.y = Math.PI / 2;
      group.add(hearth.group);
      lanternLights.push(hearth.light);
      hearthLight = hearth.light;
      hearthEmbers = hearth.embersMat;
      hearthHalo = hearth.fireHalo;
      kettleSteamPuffs.push(...hearth.steamPuffs);
      stationAnchors.push({
        id: `${zone.id}_hearth`,
        action: 'hearth_tea',
        label: 'Hearth & Kettle Tea',
        worldX: -zoneW * 0.39,
        worldY: 1.2,
        worldZ: 0.4,
        hitRadius: 2.3,
      });
    }

    const northWallZ = -zoneD / 2 + 0.18;
    const addWallArt = (
      url: string,
      x: number,
      y: number,
      w: number,
      h: number,
      rotY = 0,
      z = northWallZ,
      wallEntry: IndoorWallEntry = wallNorth
    ) => {
      const frame = createFramedIllustration(url, w, h, { frameColor: '#7D5432', emissive: true });
      frame.position.set(x, y, z);
      frame.rotation.y = rotY;
      group.add(frame);
      wallEntry.objects.push(frame);
    };

    const addConservatoryArchWindow = (
      url: string,
      x: number,
      y: number,
      w: number,
      h: number,
      z = northWallZ,
      wallEntry: IndoorWallEntry = wallNorth
    ) => {
      const winGroup = new THREE.Group();
      winGroup.position.set(x, y, z);

      const vista = createFramedIllustration(url, w, h, { frameColor: '#7D5432', emissive: true });
      winGroup.add(vista);

      const mullionMat = makeMat({ color: '#7D5432', roughness: 0.78 });
      const archCrown = new THREE.Mesh(
        new THREE.TorusGeometry(w * 0.48, 0.085, 8, 18, Math.PI),
        mullionMat
      );
      archCrown.position.set(0, h * 0.46, 0.07);
      addInkOutline(archCrown, 1.03);

      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.09), mullionMat);
      vBar.position.set(0, 0, 0.06);
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.09), mullionMat);
      hBar.position.set(0, 0.1, 0.06);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.42, 0.14, 0.34), mullionMat);
      sill.position.set(0, -h * 0.5 - 0.08, 0.12);
      addInkOutline(sill, 1.03);

      winGroup.add(archCrown, vBar, hBar, sill);
      group.add(winGroup);
      wallEntry.objects.push(winGroup);
    };

    if (zone.id === 'yoda_cottage') {
      addWallArt(IMAGE_ASSETS.pondfolkWorldMap, -6.2, 3.4, 3.6, 2.6, 0, northWallZ, wallNorth);
      addConservatoryArchWindow(IMAGE_ASSETS.pondfolkPaperBoatPond, -0.4, 3.35, 3.8, 2.4, northWallZ, wallNorth);
      addWallArt(IMAGE_ASSETS.pondfolkSunsetLookout, -zoneW / 2 + 0.18, 3.4, 3.2, 2.3, Math.PI / 2, -3.2, wallWest);
      addWallArt(IMAGE_ASSETS.boatGreenhousePost, zoneW / 2 - 0.18, 3.4, 2.4, 3.4, -Math.PI / 2, 1.5, wallEast);

      const easel = buildArtistEasel(surfaces);
      easel.position.set(zoneW * 0.33, 0, -zoneD * 0.2);
      easel.rotation.y = -0.55;
      group.add(easel);

      stationAnchors.push(
        {
          id: 'yc_window',
          action: 'window_peek',
          label: 'Peek Out Studio Window',
          worldX: -0.4,
          worldY: 2.6,
          worldZ: -zoneD * 0.44,
          hitRadius: 2.5,
        },
        {
          id: 'yc_easel',
          action: 'studio_desk',
          label: 'Artist Easel & Studio',
          worldX: zoneW * 0.33,
          worldY: 1.4,
          worldZ: -zoneD * 0.2,
          hitRadius: 2.1,
        },
        {
          id: 'yc_shelf',
          action: 'bookshelf_atlas',
          label: 'Sketchbooks & Lost Atlas',
          worldX: pxToWorldX(147, zone),
          worldY: 1.4,
          worldZ: pyToWorldZ(107, zone),
          hitRadius: 2.2,
        }
      );
    } else if (zone.id === 'player_cottage') {
      // Triple-arched sunlit conservatory vista overlooking Pondfolk Village & the pond
      addConservatoryArchWindow(IMAGE_ASSETS.pondfolkWorldMap, -6.1, 3.25, 3.2, 2.35);
      addConservatoryArchWindow(IMAGE_ASSETS.pondfolkPaperBoatPond, -0.6, 3.4, 4.8, 2.9);
      addConservatoryArchWindow(IMAGE_ASSETS.pondfolkSunsetLookout, 5.2, 3.25, 3.0, 2.35);

      addWallArt(IMAGE_ASSETS.pondfolkCottageInterior, -zoneW / 2 + 0.18, 3.4, 3.2, 2.4, Math.PI / 2, -3.6, wallWest);
      addWallArt(IMAGE_ASSETS.sceneHollowTree, zoneW / 2 - 0.18, 3.4, 2.6, 3.0, -Math.PI / 2, 1.2, wallEast);

      const woodMat = applyStorybookGouache(
        makeMat({ map: surfaces.barkTex, color: '#8A603C', roughness: 0.82 }),
        0.08,
        0.2
      );
      const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.62, 2.15), woodMat);
      bedFrame.position.set(zoneW * 0.34, 0.31, -zoneD * 0.24);
      bedFrame.castShadow = true;
      addInkOutline(bedFrame, 1.03);

      const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.55, 2.22), woodMat);
      headboard.position.set(zoneW * 0.45, 0.78, -zoneD * 0.24);
      addInkOutline(headboard, 1.03);
      const footboard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.05, 2.22), woodMat);
      footboard.position.set(zoneW * 0.23, 0.52, -zoneD * 0.24);
      addInkOutline(footboard, 1.03);
      // Turned wooden bedpost ball finials
      [
        [zoneW * 0.45, 1.62, -zoneD * 0.24 - 1.04],
        [zoneW * 0.45, 1.62, -zoneD * 0.24 + 1.04],
        [zoneW * 0.23, 1.12, -zoneD * 0.24 - 1.04],
        [zoneW * 0.23, 1.12, -zoneD * 0.24 + 1.04],
      ].forEach(([fx, fy, fz]) => {
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), woodMat);
        finial.position.set(fx, fy, fz);
        addInkOutline(finial, 1.04);
        group.add(finial);
      });

      // Cheerful 4-band storybook patchwork quilt (terracotta, teal, marigold, meadow sage)
      const quiltGroup = new THREE.Group();
      quiltGroup.position.set(zoneW * 0.325, 0.66, -zoneD * 0.24);
      const patchColors = ['#D87B5A', '#55B0A8', '#E9A83B', '#7CA85A'];
      patchColors.forEach((col, pIdx) => {
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.28, 1.98),
          applyStorybookGouache(
            makeMat({ map: surfaces.clothWeaveTex, color: col, roughness: 0.88 }),
            0.07,
            0.16
          )
        );
        strip.position.x = -1.02 + pIdx * 0.68;
        addInkOutline(strip, 1.025);
        quiltGroup.add(strip);
      });

      const pillow = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.24, 1.42),
        makeMat({ map: surfaces.clothWeaveTex, color: '#FFF7E4', roughness: 0.88 })
      );
      pillow.position.set(zoneW * 0.41, 0.86, -zoneD * 0.24);
      addInkOutline(pillow, 1.04);

      // Wall-mounted wooden shelf holding 3 tilted framed botanical flower prints (attached to east wall!)
      const shelfGroup = new THREE.Group();
      shelfGroup.position.set(zoneW / 2 - 0.35, 3.05, -zoneD * 0.22);
      const shelfBoard = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 2.35), woodMat);
      addInkOutline(shelfBoard, 1.03);
      shelfGroup.add(shelfBoard);
      [-0.68, 0.0, 0.66].forEach((sz, idx) => {
        const printW = idx === 1 ? 0.62 : 0.46;
        const printH = idx === 1 ? 0.78 : 0.58;
        const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, printH, printW), woodMat);
        pFrame.position.set(0.06, printH * 0.5 + 0.05, sz);
        pFrame.rotation.z = -0.14;
        const pFace = new THREE.Mesh(
          new THREE.PlaneGeometry(printW * 0.82, printH * 0.82),
          makeMat({ color: idx === 1 ? '#FAF3DF' : '#F4EAD0', roughness: 0.9 })
        );
        pFace.rotation.y = -Math.PI / 2;
        pFace.position.set(-0.036, 0, 0);
        pFrame.add(pFace);
        shelfGroup.add(pFrame);
      });
      group.add(shelfGroup);
      wallEast.objects.push(shelfGroup);

      // Open hinged leather traveler's suitcase showing folded linen clothes & brass straps
      const suitcase = new THREE.Group();
      suitcase.position.set(zoneW * 0.32, 0.3, zoneD * 0.08);
      suitcase.rotation.y = -0.45;
      const caseMat = applyStorybookGouache(makeMat({ color: '#A96140', roughness: 0.76 }), 0.08, 0.2);
      const caseBase = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.54, 0.86), caseMat);
      caseBase.castShadow = true;
      addInkOutline(caseBase, 1.035);
      const caseLid = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.2, 0.86), caseMat);
      caseLid.position.set(0, 0.58, -0.42);
      caseLid.rotation.x = -1.25;
      addInkOutline(caseLid, 1.035);
      const linenInside = new THREE.Mesh(
        new THREE.BoxGeometry(1.06, 0.14, 0.66),
        makeMat({ map: surfaces.clothWeaveTex, color: '#EFE5CC', roughness: 0.9 })
      );
      linenInside.position.set(0, 0.27, 0);
      const strapMat = makeMat({ color: '#E9A83B', roughness: 0.52 });
      [-0.32, 0.32].forEach((offsetX) => {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 0.88), strapMat);
        strap.position.set(offsetX, 0, 0);
        suitcase.add(strap);
      });
      const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.18, 0.038, 6, 12, Math.PI),
        makeMat({ color: '#6E3F24', roughness: 0.72 })
      );
      handle.position.set(0, 0.02, 0.45);
      handle.rotation.x = Math.PI / 2;
      const luggageTag = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.16, 0.04),
        makeMat({ color: '#FFF9EB', roughness: 0.82 })
      );
      luggageTag.position.set(0.32, 0.06, 0.46);
      luggageTag.rotation.z = 0.22;
      suitcase.add(caseBase, caseLid, linenInside, handle, luggageTag);

      group.add(bedFrame, headboard, footboard, quiltGroup, pillow, suitcase);

      stationAnchors.push(
        {
          id: 'pc_bed',
          action: 'bed_rest',
          label: 'Rest on Patchwork Bed',
          worldX: zoneW * 0.34,
          worldY: 0.9,
          worldZ: -zoneD * 0.24,
          hitRadius: 2.6,
        },
        {
          id: 'pc_suitcase',
          action: 'suitcase_satchel',
          label: 'Open Suitcase Satchel',
          worldX: zoneW * 0.32,
          worldY: 0.7,
          worldZ: zoneD * 0.06,
          hitRadius: 1.9,
        },
        {
          id: 'pc_window_view',
          action: 'window_peek',
          label: 'Peek Out at Pondfolk',
          worldX: -0.6,
          worldY: 2.6,
          worldZ: -zoneD * 0.44,
          hitRadius: 2.7,
        },
        {
          id: 'pc_shelf',
          action: 'bookshelf_atlas',
          label: 'Read Lost Atlas',
          worldX: pxToWorldX(147, zone),
          worldY: 1.4,
          worldZ: pyToWorldZ(107, zone),
          hitRadius: 2.2,
        }
      );
    } else if (zone.id === 'hollow_tree') {
      addWallArt(IMAGE_ASSETS.sceneHollowTree, -5.8, 3.4, 2.6, 3.2);
      addWallArt(IMAGE_ASSETS.sceneHiddenGrove, 0, 3.5, 4.2, 2.9);
      addWallArt(IMAGE_ASSETS.sceneCommonsCricket, 5.8, 3.4, 2.4, 3.2);

      const chair = buildVelvetReadingChair(surfaces);
      chair.position.set(zoneW * 0.32, 0, -zoneD * 0.08);
      chair.rotation.y = -0.68;
      group.add(chair);

      stationAnchors.push(
        {
          id: 'ht_reading_chair',
          action: 'reading_chair',
          label: 'Velvet Reading Chair',
          worldX: zoneW * 0.32,
          worldY: 1.1,
          worldZ: -zoneD * 0.08,
          hitRadius: 2.2,
        },
        {
          id: 'ht_shelves',
          action: 'bookshelf_atlas',
          label: 'Browse Archive Shelves',
          worldX: pxToWorldX(152, zone),
          worldY: 1.4,
          worldZ: pyToWorldZ(107, zone),
          hitRadius: 2.3,
        }
      );
    }

    const warmPoint = new THREE.PointLight('#FFE099', 26, 36, 1.3);
    warmPoint.position.set(0, 5.2, 0);
    group.add(warmPoint);
    lanternLights.push(warmPoint);
    overheadLight = warmPoint;
  } else {
    // PURE 360-DEGREE HAND-PAINTED WATERCOLOR SKY & WOODLAND RIDGE DOME
    // Keeps orbiting 100% cohesive & truly 3D with zero pasted flat-image illusion
    skyDomeMat = new THREE.MeshBasicMaterial({
      map: surfaces.skyDomeTex,
      color: zone.id === 'hidden_grove' ? '#6B9990' : zone.isSunset ? '#F8B97F' : '#FFFFFF',
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(118, 36, 20), skyDomeMat);
    skyDome.position.y = -5;
    group.add(skyDome);

    const groundTex =
      zone.id === 'hidden_grove'
        ? surfaces.grottoMoss
        : zone.id === 'wildflower_commons'
        ? surfaces.mossGrass
        : surfaces.mossGrass;

    if (zone.isSunset) {
      const terraceSlab = new THREE.Mesh(
        new THREE.BoxGeometry(zoneW + 1.8, 12, zoneD + 1.8),
        applyStorybookGouache(makeMat({ map: surfaces.stonePath, color: '#6E6856', roughness: 0.92 }), 0.08, 0.22)
      );
      terraceSlab.position.set(0, -6.02, 0);
      terraceSlab.receiveShadow = true;
      group.add(terraceSlab);

      const turf = new THREE.Mesh(
        new THREE.PlaneGeometry(zoneW, zoneD),
        applyPaintedTerrainShader(
          makeMat({ map: surfaces.mossGrass, bumpMap: surfaces.mossBump, bumpScale: 0.036, color: '#9BA268', roughness: 0.94 }),
          windUniforms,
          false
        )
      );
      turf.rotation.x = -Math.PI / 2;
      turf.receiveShadow = true;
      group.add(turf);

      const distantValley = new THREE.Mesh(
        new THREE.PlaneGeometry(280, 280),
        makeMat({ color: '#3F442E', roughness: 0.96 })
      );
      distantValley.rotation.x = -Math.PI / 2;
      distantValley.position.y = -18;
      group.add(distantValley);

      const miniRoofColors = ['#B96449', '#779256', '#C26C4A', '#8B6849'];
      for (let i = 0; i < 26; i++) {
        const mx = (seededRand(i, 910) - 0.5) * 95;
        const mz = -zoneD * 0.7 - 12 - seededRand(i, 911) * 58;
        const house = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(2.1, 1.4, 1.8),
          makeMat({ color: '#524A38', roughness: 0.92 })
        );
        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(1.75, 1.25, 4),
          makeMat({ color: miniRoofColors[i % miniRoofColors.length], roughness: 0.88 })
        );
        roof.rotation.y = Math.PI / 4;
        roof.position.y = 1.25;
        const win = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.45, 1.9),
          makeMat({ color: '#FFE08A', emissive: new THREE.Color('#FFBE4C'), emissiveIntensity: 0.92 })
        );
        win.position.y = 0.2;
        house.add(body, roof, win);
        house.position.set(mx, -17.3, mz);
        group.add(house);
      }

      const sunsetSun = new THREE.Mesh(
        new THREE.SphereGeometry(6.5, 20, 16),
        new THREE.MeshBasicMaterial({ color: '#FFB85C' })
      );
      sunsetSun.position.set(0, 6.5, -92);
      group.add(sunsetSun);
    } else {
      // Sculpted undulating storybook meadow terrain (replaces flat geometric plane!)
      const terrainSize = 240;
      const segs = 96;
      const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, segs, segs);
      terrainGeo.rotateX(-Math.PI / 2);

      const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
      const vCols = new Float32Array(posAttr.count * 3);
      const lowCol = new THREE.Color(zone.id === 'hidden_grove' ? '#36544A' : '#85986A');
      const midCol = new THREE.Color('#FFFFFF');
      const hiCol = new THREE.Color(zone.id === 'hidden_grove' ? '#63887A' : '#D5D4AC');
      const tmpC = new THREE.Color();

      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        const vy = worldGroundHeightAt(vx, vz, zone);
        posAttr.setY(i, vy);

        const nTint = noise3D(vx * 0.08, 0.5, vz * 0.08);
        tmpC.copy(midCol);
        if (vy < -0.04) tmpC.lerp(lowCol, 0.45);
        else if (nTint > 0.15) tmpC.lerp(hiCol, (nTint - 0.15) * 0.36);
        else if (nTint < -0.15) tmpC.lerp(lowCol, (-nTint - 0.15) * 0.28);

        vCols[i * 3] = tmpC.r;
        vCols[i * 3 + 1] = tmpC.g;
        vCols[i * 3 + 2] = tmpC.b;
      }
      posAttr.needsUpdate = true;
      terrainGeo.setAttribute('color', new THREE.BufferAttribute(vCols, 3));
      terrainGeo.computeVertexNormals();

      terrainMat = applyPaintedTerrainShader(
        makeMat({
          map: groundTex,
          bumpMap: surfaces.mossBump,
          bumpScale: 0.052,
          vertexColors: true,
          roughness: 0.96,
        }),
        windUniforms,
        zone.id === 'hidden_grove'
      );
      const outerGround = new THREE.Mesh(terrainGeo, terrainMat);
      outerGround.receiveShadow = true;
      group.add(outerGround);
    }

    const dirtPathMat = applyStorybookGouache(
      makeMat({
        map: surfaces.dirtPath,
        bumpMap: surfaces.dirtBump,
        bumpScale: 0.045,
        roughness: 0.94,
      }),
      0.06,
      0.04
    );
    const stonePlazaMat = applyStorybookGouache(
      makeMat({
        map: surfaces.stonePath,
        bumpMap: surfaces.stoneBump,
        bumpScale: 0.04,
        roughness: 0.92,
      }),
      0.05,
      0.05
    );
    const pebbleMat = makeMat({ color: '#7D7B6D', roughness: 0.93, vertexColors: false });
    const leafMat = makeMat({ color: '#C68C58', roughness: 0.88 });

    const sunShaftPositions =
      zone.id === 'village'
        ? [
            [740, 560],
            [420, 420],
            [1150, 480],
            [960, 790],
          ]
        : zone.id === 'wildflower_commons'
        ? [
            [420, 360],
            [860, 450],
          ]
        : [[480, 330]];
    sunShaftPositions.forEach(([sx, sz], idx) => {
      const ray = buildSunbeamRay(18, 3.8 + (idx % 2) * 1.1);
      ray.position.set(pxToWorldX(sx, zone), 6.2, pyToWorldZ(sz, zone));
      group.add(ray);
    });

    if (zone.id === 'village') {
      const sqX = pxToWorldX(740, zone);
      const sqZ = pyToWorldZ(560, zone);

      // Hand-inked cobble village square circle around the noticeboard
      const squareCobble = new THREE.Mesh(
        new THREE.CircleGeometry(4.4, 28),
        stonePlazaMat
      );
      squareCobble.rotation.x = -Math.PI / 2;
      squareCobble.position.set(sqX, 0.045, sqZ);
      squareCobble.receiveShadow = true;
      group.add(squareCobble);

      buildWindingWoodlandPath(
        [
          [pxToWorldX(245, zone), pyToWorldZ(1025, zone)],
          [pxToWorldX(255, zone), pyToWorldZ(840, zone)],
          [pxToWorldX(450, zone), pyToWorldZ(690, zone)],
          [sqX, sqZ],
          [pxToWorldX(1160, zone), pyToWorldZ(520, zone)],
          [pxToWorldX(1480, zone), pyToWorldZ(515, zone)],
          [pxToWorldX(1870, zone), pyToWorldZ(715, zone)],
        ],
        2.85,
        dirtPathMat,
        pebbleMat,
        leafMat,
        zone,
        group,
        1
      );
      buildWindingWoodlandPath(
        [
          [sqX, sqZ],
          [pxToWorldX(540, zone), pyToWorldZ(420, zone)],
          [pxToWorldX(410, zone), pyToWorldZ(325, zone)],
        ],
        2.35,
        dirtPathMat,
        pebbleMat,
        leafMat,
        zone,
        group,
        2
      );
      buildWindingWoodlandPath(
        [
          [sqX, sqZ],
          [pxToWorldX(860, zone), pyToWorldZ(310, zone)],
          [pxToWorldX(980, zone), pyToWorldZ(85, zone)],
        ],
        2.35,
        dirtPathMat,
        pebbleMat,
        leafMat,
        zone,
        group,
        3
      );
      buildWindingWoodlandPath(
        [
          [sqX, sqZ],
          [pxToWorldX(980, zone), pyToWorldZ(820, zone)],
          [pxToWorldX(1020, zone), pyToWorldZ(1030, zone)],
          [pxToWorldX(1745, zone), pyToWorldZ(1210, zone)],
        ],
        2.45,
        dirtPathMat,
        pebbleMat,
        leafMat,
        zone,
        group,
        4
      );
      buildWindingWoodlandPath(
        [
          [sqX, sqZ],
          [pxToWorldX(1110, zone), pyToWorldZ(360, zone)],
          [pxToWorldX(1435, zone), pyToWorldZ(165, zone)],
        ],
        2.35,
        dirtPathMat,
        pebbleMat,
        leafMat,
        zone,
        group,
        5
      );

      // Authentic 3D garden & woodland storytelling details (no flat photo easels outdoors!)
      const villageDetails: [number, number, 'fence_pots' | 'wheelbarrow' | 'crates_barrel', number][] = [
        [345, 955, 'fence_pots', 0.3],
        [325, 635, 'wheelbarrow', -0.45],
        [635, 585, 'fence_pots', 0.65],
        [1325, 560, 'crates_barrel', -0.35],
        [475, 290, 'wheelbarrow', 0.4],
        [1080, 325, 'crates_barrel', 0.25],
      ];
      villageDetails.forEach(([dx, dy, kind, rot], idx) => {
        const detail = buildGardenDetailCluster({ kind, barkTex: surfaces.barkTex, seed: idx + 1 });
        const wx = pxToWorldX(dx, zone);
        const wz = pyToWorldZ(dy, zone);
        detail.position.set(wx, worldGroundHeightAt(wx, wz, zone), wz);
        detail.rotation.y = rot;
        group.add(detail);
      });

      // Double cascading waterfalls flowing into the turquoise village pond
      const wf = buildWaterfallLedge(surfaces.waterfallTex, 1.45);
      wf.group.position.set(pxToWorldX(1180, zone), 0, pyToWorldZ(640, zone));
      wf.group.rotation.y = -0.45;
      group.add(wf.group);
      animatedWaterfalls.push(wf.fallMat);

      const wf2 = buildWaterfallLedge(surfaces.waterfallTex, 1.08);
      wf2.group.position.set(pxToWorldX(1230, zone), 0, pyToWorldZ(688, zone));
      wf2.group.rotation.y = -0.58;
      group.add(wf2.group);
      animatedWaterfalls.push(wf2.fallMat);

      const stiltGazebo = buildBayouStiltHut({
        barkTex: surfaces.barkTex,
        latticeTex: surfaces.latticeWindowTex,
        foliageTex: surfaces.foliageTex,
        shingleTex: surfaces.tealShingleTex,
        warmGlowTex: surfaces.warmGlowSpriteTex,
        scale: 1.05,
        heightScale: 1.15,
      });
      stiltGazebo.position.set(pxToWorldX(1235, zone), -0.1, pyToWorldZ(875, zone));
      stiltGazebo.rotation.y = -0.55;
      group.add(stiltGazebo);

      // Storybook Village Cafe Umbrella Tables (matching reference outdoor seating!)
      [
        { x: 610, y: 655, striped: true, color: '#FFFFFF', rot: 0.25 },
        { x: 1280, y: 585, striped: false, color: '#619C68', rot: -0.4 },
        { x: 1125, y: 470, striped: true, color: '#FFFFFF', rot: 0.55 },
      ].forEach((ct, idx) => {
        const cafe = buildCafeUmbrellaTable({
          barkTex: surfaces.barkTex,
          stripedCloth: surfaces.stripedCloth,
          warmGlowTex: surfaces.warmGlowSpriteTex,
          striped: ct.striped,
          parasolColor: ct.color,
          seed: idx + 1,
        });
        const cwx = pxToWorldX(ct.x, zone);
        const cwz = pyToWorldZ(ct.y, zone);
        cafe.position.set(cwx, worldGroundHeightAt(cwx, cwz, zone), cwz);
        cafe.rotation.y = ct.rot;
        group.add(cafe);
      });

      // Tidy Raised Cottage Garden Beds in colorful rows
      [
        { x: 435, y: 955, rot: 0.08 },
        { x: 445, y: 1020, rot: 0.08 },
        { x: 390, y: 560, rot: -0.18 },
        { x: 1360, y: 695, rot: -0.1 },
      ].forEach((gb, idx) => {
        const bed = buildRaisedGardenBed({
          barkTex: surfaces.barkTex,
          gardenSoilTex: surfaces.gardenSoilTex,
          seed: idx + 1,
        });
        const bwx = pxToWorldX(gb.x, zone);
        const bwz = pyToWorldZ(gb.y, zone);
        bed.position.set(bwx, worldGroundHeightAt(bwx, bwz, zone), bwz);
        bed.rotation.y = gb.rot;
        group.add(bed);
      });

      // Overhead Fairy String Lights draped between cottages and square trees
      [
        [new THREE.Vector3(pxToWorldX(260, zone), 5.6, pyToWorldZ(860, zone)), new THREE.Vector3(pxToWorldX(245, zone), 5.8, pyToWorldZ(645, zone))],
        [new THREE.Vector3(pxToWorldX(285, zone), 5.6, pyToWorldZ(545, zone)), new THREE.Vector3(pxToWorldX(680, zone), 6.2, pyToWorldZ(290, zone))],
        [new THREE.Vector3(pxToWorldX(795, zone), 6.2, pyToWorldZ(275, zone)), new THREE.Vector3(pxToWorldX(1135, zone), 5.4, pyToWorldZ(275, zone))],
        [new THREE.Vector3(pxToWorldX(1235, zone), 5.4, pyToWorldZ(285, zone)), new THREE.Vector3(pxToWorldX(1445, zone), 5.6, pyToWorldZ(390, zone))],
        [new THREE.Vector3(pxToWorldX(540, zone), 3.2, pyToWorldZ(560, zone)), new THREE.Vector3(pxToWorldX(830, zone), 3.2, pyToWorldZ(440, zone))],
      ].forEach(([p1, p2]) => {
        group.add(buildStringLightGarland(p1, p2, surfaces.warmGlowSpriteTex));
      });

      const villageFlowers: [number, number, string, number][] = [
        [435, 670, '#DF848C', 1.2],
        [455, 695, '#EBB7C1', 0.95],
        [610, 415, '#F2E7CE', 1.05],
        [1180, 410, '#ECC05A', 1.1],
        [1390, 650, '#DF848C', 1.25],
        [755, 965, '#94AEC1', 1.05],
        [1230, 880, '#ECC05A', 1.15],
        [340, 860, '#DF848C', 1.1],
      ];
      villageFlowers.forEach(([fx, fy, col, sc]) => {
        const fl = buildOversizedFlower(col, sc, windUniforms);
        const wx = pxToWorldX(fx, zone);
        const wz = pyToWorldZ(fy, zone);
        fl.position.set(wx, worldGroundHeightAt(wx, wz, zone), wz);
        group.add(fl);
      });

      const fernSpots: [number, number, number][] = [
        [405, 765, 1.1],
        [665, 710, 0.95],
        [1255, 695, 1.2],
        [520, 260, 1.0],
        [875, 255, 1.05],
        [1520, 620, 1.15],
        [785, 1020, 1.1],
      ];
      fernSpots.forEach(([fx, fy, sc], idx) => {
        const fern = buildFernCluster(sc, windUniforms, idx + 1, surfaces.fernFrondTex);
        const wx = pxToWorldX(fx, zone);
        const wz = pyToWorldZ(fy, zone);
        fern.position.set(wx, worldGroundHeightAt(wx, wz, zone), wz);
        group.add(fern);
      });

      const log1 = buildHollowLog(surfaces.barkTex);
      log1.position.set(pxToWorldX(1390, zone), 0, pyToWorldZ(870, zone));
      log1.rotation.y = 0.45;
      group.add(log1);

      const boulder1 = buildMossyBoulder(1.2, 4);
      boulder1.position.set(pxToWorldX(680, zone), 0, pyToWorldZ(820, zone));
      const boulder2 = buildMossyBoulder(0.95, 11);
      boulder2.position.set(pxToWorldX(1240, zone), 0, pyToWorldZ(735, zone));
      group.add(boulder1, boulder2);

      const boat = buildPondRowboat();
      boat.position.set(pxToWorldX(1060, zone), -0.02, pyToWorldZ(915, zone));
      boat.rotation.y = -0.4;
      group.add(boat);
      bobbingItems.push({ obj: boat, baseY: -0.02, phase: 0.8, amp: 0.04, tiltAmp: 0.036 });

      const pondWillow = buildWeepingWillow(
        1.3,
        surfaces.barkTex,
        windUniforms,
        false,
        surfaces.foliageTex,
        surfaces.leafClusterTex,
        surfaces.willowFrondTex
      );
      pondWillow.position.set(pxToWorldX(1285, zone), 0, pyToWorldZ(745, zone));
      group.add(pondWillow);

      // Interior village accent trees (birches & blossom trees) for organic painterly variety
      const accentTrees: [number, number, 'birch' | 'blossom', number][] = [
        [275, 420, 'blossom', 1.05],
        [980, 275, 'birch', 1.1],
        [1635, 360, 'blossom', 1.0],
        [465, 1080, 'birch', 1.15],
        [1620, 960, 'birch', 1.08],
      ];
      accentTrees.forEach(([tx, ty, kind, sc], idx) => {
        const tree =
          kind === 'birch'
            ? buildSilverBirchTree(sc, windUniforms, idx + 3, surfaces.foliageTex, surfaces.leafClusterTex)
            : buildBlossomTree(sc, surfaces.barkTex, windUniforms, idx + 7, surfaces.foliageTex, surfaces.blossomClusterTex);
        const wx = pxToWorldX(tx, zone);
        const wz = pyToWorldZ(ty, zone);
        tree.position.set(wx, worldGroundHeightAt(wx, wz, zone), wz);
        group.add(tree);
      });
    } else if (zone.id === 'wildflower_commons') {
      buildWindingWoodlandPath(
        [
          [pxToWorldX(55, zone), pyToWorldZ(420, zone)],
          [pxToWorldX(360, zone), pyToWorldZ(380, zone)],
          [pxToWorldX(620, zone), pyToWorldZ(445, zone)],
          [pxToWorldX(850, zone), pyToWorldZ(455, zone)],
        ],
        2.3,
        dirtPathMat,
        pebbleMat,
        leafMat,
        zone,
        group,
        11
      );

      const trailGarden = buildGardenDetailCluster({ kind: 'wheelbarrow', barkTex: surfaces.barkTex, seed: 8 });
      const twx = pxToWorldX(210, zone);
      const twz = pyToWorldZ(310, zone);
      trailGarden.position.set(twx, worldGroundHeightAt(twx, twz, zone), twz);
      trailGarden.rotation.y = 0.45;
      group.add(trailGarden);

      [
        [295, 220, '#ECC05A', 1.15],
        [705, 235, '#F2E7CE', 1.1],
        [825, 675, '#DF848C', 1.2],
        [520, 610, '#94AEC1', 1.05],
      ].forEach(([fx, fy, col, sc]) => {
        const fl = buildOversizedFlower(col as string, sc as number, windUniforms);
        const wx = pxToWorldX(fx as number, zone);
        const wz = pyToWorldZ(fy as number, zone);
        fl.position.set(wx, worldGroundHeightAt(wx, wz, zone), wz);
        group.add(fl);
      });

      [
        [190, 560, 1.15],
        [760, 290, 1.05],
        [980, 640, 1.1],
      ].forEach(([fx, fy, sc], idx) => {
        const fern = buildFernCluster(sc, windUniforms, idx + 5, surfaces.fernFrondTex);
        const wx = pxToWorldX(fx, zone);
        const wz = pyToWorldZ(fy, zone);
        fern.position.set(wx, worldGroundHeightAt(wx, wz, zone), wz);
        group.add(fern);
      });
    } else if (zone.id === 'great_lookout') {
      buildWindingWoodlandPath(
        [
          [pxToWorldX(430, zone), pyToWorldZ(545, zone)],
          [pxToWorldX(430, zone), pyToWorldZ(380, zone)],
          [pxToWorldX(430, zone), pyToWorldZ(235, zone)],
        ],
        2.2,
        stonePlazaMat,
        pebbleMat,
        leafMat,
        zone,
        group,
        31
      );
      [
        [210, 175, '#ECC05A', 1.1],
        [645, 175, '#DF848C', 1.15],
        [190, 420, '#E59F68', 1.05],
        [670, 420, '#F2E7CE', 1.05],
      ].forEach(([fx, fy, col, sc]) => {
        const fl = buildOversizedFlower(col as string, sc as number, windUniforms);
        fl.position.set(pxToWorldX(fx as number, zone), 0, pyToWorldZ(fy as number, zone));
        group.add(fl);
      });
    } else if (zone.id === 'hidden_grove') {
      buildWindingWoodlandPath(
        [
          [pxToWorldX(65, zone), pyToWorldZ(420, zone)],
          [pxToWorldX(325, zone), pyToWorldZ(330, zone)],
          [pxToWorldX(565, zone), pyToWorldZ(310, zone)],
          [pxToWorldX(810, zone), pyToWorldZ(275, zone)],
        ],
        2.0,
        dirtPathMat,
        pebbleMat,
        leafMat,
        zone,
        group,
        21
      );

      // Crooked Misty Woodland Stilt Towers framing the emerald sanctuary
      [
        { x: 690, y: 495, rot: -0.7, sc: 1.05, hs: 1.35 },
        { x: 205, y: 275, rot: 0.65, sc: 1.1, hs: 1.45 },
        { x: 830, y: 485, rot: -1.1, sc: 0.95, hs: 1.3 },
      ].forEach((st) => {
        const tower = buildBayouStiltHut({
          barkTex: surfaces.barkTex,
          latticeTex: surfaces.latticeWindowTex,
          foliageTex: surfaces.foliageTex,
          shingleTex: surfaces.tealShingleTex,
          warmGlowTex: surfaces.warmGlowSpriteTex,
          scale: st.sc,
          heightScale: st.hs,
        });
        const sx = pxToWorldX(st.x, zone);
        const sz = pyToWorldZ(st.y, zone);
        tower.position.set(sx, worldGroundHeightAt(sx, sz, zone), sz);
        tower.rotation.y = st.rot;
        group.add(tower);
      });

      // Towering Umbrella-Canopy Misty Woodland Trees
      [
        [155, 115, 1.15],
        [495, 95, 1.3],
        [895, 130, 1.2],
        [130, 520, 1.1],
        [875, 615, 1.15],
      ].forEach(([tx, ty, sc], idx) => {
        const canopyTree = buildMistyCanopyTree(
          sc,
          surfaces.barkTex,
          windUniforms,
          idx + 11,
          surfaces.leafClusterTex
        );
        const cx = pxToWorldX(tx, zone);
        const cz = pyToWorldZ(ty, zone);
        canopyTree.position.set(cx, worldGroundHeightAt(cx, cz, zone), cz);
        group.add(canopyTree);
      });

      [
        [105, 220, 1.2],
        [895, 240, 1.25],
        [130, 580, 1.15],
        [870, 580, 1.15],
      ].forEach(([wx, wy, sc]) => {
        const willow = buildWeepingWillow(
          sc,
          surfaces.barkTex,
          windUniforms,
          true,
          surfaces.foliageTex,
          surfaces.leafClusterTex,
          surfaces.willowFrondTex
        );
        const wPosX = pxToWorldX(wx, zone);
        const wPosZ = pyToWorldZ(wy, zone);
        willow.position.set(wPosX, worldGroundHeightAt(wPosX, wPosZ, zone), wPosZ);
        group.add(willow);
      });

      [
        [365, 220, '#7DE8DE', 1.25],
        [605, 220, '#B388EB', 1.2],
        [270, 500, '#7DE8DE', 1.05],
        [720, 520, '#A7F6EC', 1.1],
      ].forEach(([fx, fy, col, sc]) => {
        const fl = buildOversizedFlower(col as string, sc as number, windUniforms);
        const wx = pxToWorldX(fx as number, zone);
        const wz = pyToWorldZ(fy as number, zone);
        fl.position.set(wx, worldGroundHeightAt(wx, wz, zone), wz);
        group.add(fl);
      });
    } else if (zone.id === 'birthday_clearing') {
      buildWindingWoodlandPath(
        [
          [pxToWorldX(460, zone), pyToWorldZ(610, zone)],
          [pxToWorldX(460, zone), pyToWorldZ(440, zone)],
          [pxToWorldX(460, zone), pyToWorldZ(295, zone)],
        ],
        2.6,
        dirtPathMat,
        pebbleMat,
        leafMat,
        zone,
        group,
        41
      );

      const cordMat = makeMat({ color: '#E5D59A', roughness: 0.78 });
      const buntingCols = ['#E9B44C', '#DF848C', '#7DE8DE', '#ABC686', '#F2E7CE'];
      for (let i = 0; i < 9; i++) {
        const bx = -7.2 + i * 1.8;
        const bz = -1.2 + Math.sin(i * 0.6) * 0.8;
        const flag = new THREE.Mesh(
          new THREE.ConeGeometry(0.28, 0.45, 3),
          makeMat({
            color: buntingCols[i % buntingCols.length],
            emissive: new THREE.Color(buntingCols[i % buntingCols.length]),
            emissiveIntensity: 0.3,
            roughness: 0.65,
          })
        );
        flag.rotation.x = Math.PI;
        flag.position.set(bx, 3.6 - Math.sin((i / 8) * Math.PI) * 0.5, bz);
        group.add(flag);
      }
      const line = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 16, 6), cordMat);
      line.rotation.z = Math.PI / 2;
      line.position.set(0, 3.7, -1.0);
      group.add(line);

      [
        [240, 320, '#ECC05A', 1.2],
        [680, 320, '#DF848C', 1.2],
        [250, 480, '#B388EB', 1.1],
        [670, 480, '#7DE8DE', 1.1],
      ].forEach(([fx, fy, col, sc]) => {
        const fl = buildOversizedFlower(col as string, sc as number, windUniforms);
        const wx = pxToWorldX(fx as number, zone);
        const wz = pyToWorldZ(fy as number, zone);
        fl.position.set(wx, worldGroundHeightAt(wx, wz, zone), wz);
        group.add(fl);
      });
    }

    const meadowMats = populateInstancedMeadow(zone, windUniforms, group);
    seasonGrassMat = meadowMats.grassMat;
    seasonFlowerMat = meadowMats.flowerMat;

    // Layered woodland canopy perimeter + distant hillocks (skipped on Sunset cliff)
    if (!zone.isSunset) {
      const hillMat = applyStorybookGouache(
        makeMat({
          map: surfaces.forestFloor,
          color: zone.id === 'hidden_grove' ? '#365249' : '#7DA456',
          roughness: 0.94,
        }),
        0.07,
        0.04
      );
      const hillCount = 18;
      for (let i = 0; i < hillCount; i++) {
        const ang = (i / hillCount) * Math.PI * 2 + 0.15;
        const hx = Math.cos(ang) * (zoneW * 0.64 + 10);
        const hz = Math.sin(ang) * (zoneD * 0.64 + 10);
        const hillGeo = displaceGeometryOrganic(
          new THREE.SphereGeometry(8.5 + (i % 3) * 2.5, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
          { amp: 1.2, freq: 0.25, seed: i + 30 }
        );
        const mound = new THREE.Mesh(hillGeo, hillMat);
        mound.scale.set(1.55, 0.48 + (i % 2) * 0.16, 1.35);
        mound.position.set(hx, -0.35, hz);
        mound.receiveShadow = true;
        group.add(mound);
      }

      // Rich two-tier woodland border mixing Oaks, Birches, Blossoms & Willows
      const ringCount = 36;
      const rx = zoneW * 0.54 + 3.2;
      const rz = zoneD * 0.54 + 3.2;
      for (let i = 0; i < ringCount; i++) {
        const ang = (i / ringCount) * Math.PI * 2;
        const jitterR = 1 + seededRand(i, 501) * 0.36;
        const tx = Math.cos(ang) * rx * jitterR;
        const tz = Math.sin(ang) * rz * jitterR;
        const ty = worldGroundHeightAt(tx, tz, zone);
        const treeScale = 1.15 + (i % 4) * 0.24;

        let tree: THREE.Group;
        if (zone.id === 'hidden_grove') {
          tree =
            i % 2 === 0
              ? buildWeepingWillow(
                  treeScale,
                  surfaces.barkTex,
                  windUniforms,
                  true,
                  surfaces.foliageTex,
                  surfaces.leafClusterTex,
                  surfaces.willowFrondTex
                )
              : buildStorybookOakTree(
                  treeScale,
                  surfaces.barkTex,
                  windUniforms,
                  i + 1,
                  surfaces.foliageTex,
                  surfaces.leafClusterTex
                );
        } else if (i % 6 === 0) {
          tree = buildWeepingWillow(
            treeScale,
            surfaces.barkTex,
            windUniforms,
            false,
            surfaces.foliageTex,
            surfaces.leafClusterTex,
            surfaces.willowFrondTex
          );
        } else if (i % 5 === 2) {
          tree = buildSilverBirchTree(treeScale, windUniforms, i + 9, surfaces.foliageTex, surfaces.leafClusterTex);
        } else if (i % 7 === 4) {
          tree = buildBlossomTree(
            treeScale * 0.95,
            surfaces.barkTex,
            windUniforms,
            i + 12,
            surfaces.foliageTex,
            surfaces.blossomClusterTex
          );
        } else {
          tree = buildStorybookOakTree(
            treeScale,
            surfaces.barkTex,
            windUniforms,
            i + 1,
            surfaces.foliageTex,
            surfaces.leafClusterTex
          );
        }
        tree.position.set(tx, ty - 0.15, tz);
        group.add(tree);
      }
    }
  }

  // Floating firefly/pollen motes
  const moteCount = zone.isIndoor ? 45 : zone.id === 'hidden_grove' ? 140 : 120;
  const motePos = new Float32Array(moteCount * 3);
  const moteCol = new Float32Array(moteCount * 3);
  const cTmp = new THREE.Color();
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (seededRand(i, 601) - 0.5) * zoneW * 1.05;
    motePos[i * 3 + 1] = 0.4 + seededRand(i, 602) * (zone.isIndoor ? 3.8 : 5.2);
    motePos[i * 3 + 2] = (seededRand(i, 603) - 0.5) * zoneD * 1.05;
    if (zone.id === 'hidden_grove') {
      cTmp.set(i % 3 === 0 ? '#E9B44C' : '#7DE8DE');
    } else if (zone.isSunset) {
      cTmp.set(i % 2 === 0 ? '#FFB85C' : '#FFE699');
    } else {
      cTmp.set(i % 2 === 0 ? '#FFE699' : '#F5EEDD');
    }
    moteCol[i * 3] = cTmp.r;
    moteCol[i * 3 + 1] = cTmp.g;
    moteCol[i * 3 + 2] = cTmp.b;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  moteGeo.setAttribute('color', new THREE.BufferAttribute(moteCol, 3));
  const moteMat = new THREE.PointsMaterial({
    size: zone.isIndoor ? 0.12 : 0.16,
    vertexColors: true,
    transparent: true,
    opacity: zone.isIndoor ? 0.42 : 0.68,
    depthWrite: false,
  });
  floatingMotes = new THREE.Points(moteGeo, moteMat);
  group.add(floatingMotes);

  // 2. Water Ponds, Shore Reeds & Painted Lily Pads
  const waterDiscGeo = createSubdividedDiscGeometry(10, 44);
  const reedStalkMat = applyWindSway(
    makeMat({ color: '#618448', roughness: 0.85 }),
    windUniforms,
    0.14,
    1.85,
    0.1
  );
  const reedTipMat = applyWindSway(
    makeMat({ color: '#785032', roughness: 0.88 }),
    windUniforms,
    0.14,
    1.85,
    0.1
  );

  zone.waterPonds.forEach((pond) => {
    const px = pxToWorldX(pond.x, zone);
    const pz = pyToWorldZ(pond.y, zone);
    const rx = pond.rx * WORLD_SCALE;
    const rz = pond.ry * WORLD_SCALE;

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.08, 8, 40),
      makeMat({ map: surfaces.mossGrass, color: '#86B45C', roughness: 0.92 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(rx * 1.02, rz * 1.02, 1.3);
    rim.position.set(px, -0.04, pz);
    rim.receiveShadow = true;
    group.add(rim);

    const waterMat = applyWaterShader(
      makeMat({
        map: surfaces.waterRipple,
        bumpMap: surfaces.waterBump,
        bumpScale: 0.036,
        color: zone.id === 'hidden_grove' ? '#338C86' : '#40CEC8',
        roughness: 0.2,
        metalness: 0.08,
      }),
      waterUniforms,
      zone.id === 'hidden_grove'
    );
    const waterMesh = new THREE.Mesh(waterDiscGeo, waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.scale.set(rx, rz, 1);
    waterMesh.position.set(px, -0.08, pz);
    waterMesh.receiveShadow = true;
    group.add(waterMesh);
    animatedWater.push(waterMesh);

    // Crisp hand-inked white foam ripple ring tracing the pond shoreline
    const shoreFoam = new THREE.Mesh(
      new THREE.RingGeometry(0.92, 0.96, 40),
      new THREE.MeshBasicMaterial({
        color: '#E9FCF9',
        transparent: true,
        opacity: 0.56,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    shoreFoam.rotation.x = -Math.PI / 2;
    shoreFoam.scale.set(rx, rz, 1);
    shoreFoam.position.set(px, -0.055, pz);
    group.add(shoreFoam);

    const reedClusters = zone.id === 'village' ? 14 : 8;
    for (let i = 0; i < reedClusters; i++) {
      const ang = (i / reedClusters) * Math.PI * 2 + 0.35;
      if (zone.id === 'village' && (Math.abs(Math.sin(ang)) < 0.25 || (ang > 1.3 && ang < 1.9))) continue;
      const sx = px + Math.cos(ang) * rx * 1.02;
      const sz = pz + Math.sin(ang) * rz * 1.02;
      const sy = worldGroundHeightAt(sx, sz, zone);
      for (let r = 0; r < 3; r++) {
        const ox = (r - 1) * 0.22;
        const oz = ((r % 2) - 0.5) * 0.2;
        const h = 1.05 + (r % 2) * 0.35;
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, h, 5), reedStalkMat);
        stalk.position.set(sx + ox, sy + h / 2, sz + oz);
        group.add(stalk);
        if (r === 1) {
          const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.18, 4, 6), reedTipMat);
          tip.position.set(sx + ox, sy + h - 0.15, sz + oz);
          group.add(tip);
        }
      }
      if (i % 2 === 0) {
        const shoreStone = buildMossyBoulder(0.55 + (i % 3) * 0.12, i + 4);
        shoreStone.position.set(sx + 0.35, sy - 0.05, sz + 0.25);
        group.add(shoreStone);
      }
    }
  });

  zone.lilyPads.forEach((pad, idx) => {
    const lx = pxToWorldX(pad.x, zone);
    const lz = pyToWorldZ(pad.y, zone);
    const lr = pad.r * WORLD_SCALE;
    const padGroup = new THREE.Group();
    padGroup.position.set(lx, -0.04, lz);
    padGroup.rotation.y = (pad.x + pad.y) % 6;

    const padMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(lr, lr * 0.95, 0.08, 22, 1, false, 0.25, Math.PI * 1.82),
      makeMat({ map: surfaces.lilyPadTex, roughness: 0.78 })
    );
    padMesh.receiveShadow = true;
    padGroup.add(padMesh);

    if (pad.hasFlower) {
      const lotusGroup = new THREE.Group();
      lotusGroup.position.set(lr * 0.2, 0.08, 0);
      const petalMat = makeMat({
        color: idx % 2 === 0 ? '#EFA3B8' : '#B388EB',
        roughness: 0.62,
        emissive: zone.id === 'hidden_grove' ? new THREE.Color('#472E70') : new THREE.Color('#000000'),
        emissiveIntensity: zone.id === 'hidden_grove' ? 0.32 : 0,
      });
      for (let p = 0; p < 7; p++) {
        const a = (p / 7) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.SphereGeometry(lr * 0.15, 7, 6), petalMat);
        pet.scale.set(1.35, 0.42, 0.8);
        pet.position.set(Math.cos(a) * lr * 0.14, 0.05, Math.sin(a) * lr * 0.14);
        pet.rotation.y = -a;
        lotusGroup.add(pet);
      }
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(lr * 0.09, 7, 6),
        makeMat({ color: '#ECC05A', roughness: 0.6 })
      );
      center.position.y = 0.08;
      lotusGroup.add(center);
      padGroup.add(lotusGroup);
    }

    group.add(padGroup);
    bobbingItems.push({ obj: padGroup, baseY: -0.04, phase: idx * 1.3, amp: 0.025, tiltAmp: 0.022 });
  });

  // 3. World Props & Structures
  zone.props.forEach((prop) => {
    const cx = pxToWorldX(prop.x + prop.w / 2, zone);
    const cz = pyToWorldZ(prop.y + prop.h / 2, zone);
    const gy = worldGroundHeightAt(cx, cz, zone);

    if (isCottageKind(prop.kind)) {
      const { group: cg } = buildCottageMesh(prop, surfaces, smokePuffs);
      cg.position.set(cx, gy, cz);
      group.add(cg);
    } else if (prop.kind === 'wooden_bridge') {
      const bw = prop.w * WORLD_SCALE;
      const bd = prop.h * WORLD_SCALE;
      const wood = applyStorybookGouache(
        makeMat({ map: surfaces.barkTex, color: '#846342', roughness: 0.9 }),
        0.05,
        0.1
      );
      const ropeMat = makeMat({ color: '#4B3E2E', roughness: 0.92 });

      // Curved under-arch stringers supporting the bridge across the pond
      [-bd * 0.4, bd * 0.4].forEach((oz) => {
        const arcPts: THREE.Vector3[] = [];
        for (let k = 0; k <= 10; k++) {
          const t = k / 10;
          arcPts.push(new THREE.Vector3(cx - bw * 0.48 + t * bw * 0.96, 0.18 + Math.sin(t * Math.PI) * 0.34, cz + oz));
        }
        const archMesh = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts), 14, 0.08, 6, false),
          wood
        );
        archMesh.castShadow = true;
        group.add(archMesh);
      });

      const plankCount = 18;
      for (let i = 0; i < plankCount; i++) {
        const px = cx - bw * 0.48 + (i / (plankCount - 1)) * bw * 0.96;
        const archY = 0.24 + Math.sin((i / (plankCount - 1)) * Math.PI) * 0.34;
        const plank = new THREE.Mesh(new THREE.BoxGeometry((bw / plankCount) * 0.88, 0.14, bd), wood);
        plank.position.set(px, archY, cz);
        plank.rotation.y = (seededRand(i, 701) - 0.5) * 0.05;
        plank.castShadow = true;
        plank.receiveShadow = true;
        group.add(plank);
      }

      [-bd * 0.45, bd * 0.45].forEach((oz) => {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, bw * 0.95, 6), ropeMat);
        rail.rotation.z = Math.PI / 2;
        rail.position.set(cx, 1.05, cz + oz);
        group.add(rail);
      });
      [-bw * 0.45, -bw * 0.15, bw * 0.15, bw * 0.45].forEach((ox, idx) => {
        [-bd * 0.45, bd * 0.45].forEach((oz) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 1.45, 8), wood);
          post.position.set(cx + ox, 0.5, cz + oz);
          group.add(post);
          if (idx === 1 || idx === 2) {
            const bBulb = makeMat({
              color: '#FFE08A',
              emissive: new THREE.Color('#E9B44C'),
              emissiveIntensity: 0.85,
              roughness: 0.35,
            });
            lanternBulbs.push(bBulb);
            const orb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), bBulb);
            orb.position.set(cx + ox, 1.28, cz + oz);
            group.add(orb);
          }
        });
      });
    } else if (prop.kind === 'fishing_pier') {
      const wood = applyStorybookGouache(
        makeMat({ map: surfaces.barkTex, color: '#84603C', roughness: 0.88 }),
        0.04,
        0.1
      );
      const pier = new THREE.Mesh(new THREE.BoxGeometry(prop.w * WORLD_SCALE, 0.24, prop.h * WORLD_SCALE), wood);
      pier.position.set(cx, 0.22, cz);
      pier.castShadow = true;
      pier.receiveShadow = true;
      group.add(pier);
      [-1.1, 1.1].forEach((px) => {
        const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.72, 7), wood);
        piling.position.set(cx + px, 0.16, cz + 0.7);
        group.add(piling);
      });
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.16, 0.28, 10),
        makeMat({ color: '#F5EEDD', roughness: 0.5 })
      );
      cup.position.set(cx + 0.55, 0.48, cz);
      group.add(cup);
    } else if (prop.kind === 'oak_tree') {
      const tree = buildStorybookOakTree(
        1.24,
        surfaces.barkTex,
        windUniforms,
        Math.round(prop.x),
        surfaces.foliageTex,
        surfaces.leafClusterTex
      );
      tree.position.set(cx, gy, cz);
      group.add(tree);
    } else if (prop.kind === 'mushroom_cluster' || prop.kind === 'glow_mushroom') {
      const cluster = buildFairytaleMushroomCluster({
        isGlow: prop.kind === 'glow_mushroom',
        capTex: surfaces.mushroomSpots,
        glowTex: surfaces.glowCapTex,
        glowCaps,
        warmGlowTex: surfaces.warmGlowSpriteTex,
        scale: 1.05,
      });
      cluster.position.set(cx, gy, cz);
      group.add(cluster);
    } else if (prop.kind === 'lantern_post') {
      const post = buildSwingingLanternPost(windUniforms, surfaces.warmGlowSpriteTex);
      post.group.position.set(cx, gy, cz);
      post.group.rotation.y = (prop.x % 7) * 0.4;
      group.add(post.group);
      lanternBulbs.push(post.bulbMat);
      lanternLights.push(post.light);
      swayingLanterns.push({ pivot: post.hangPivot, phase: prop.x * 0.02 + prop.y * 0.01 });
    } else if (prop.kind === 'mailbox') {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.1, 1.05, 8),
        makeMat({ map: surfaces.barkTex, color: '#61442B', roughness: 0.86 })
      );
      post.position.set(cx, gy + 0.52, cz);
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.45, 0.8),
        makeMat({ color: '#7BA7A0', roughness: 0.72 })
      );
      box.position.set(cx, gy + 1.12, cz);
      box.castShadow = true;
      mailboxFlag = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.35, 0.2),
        makeMat({ color: '#B66248', roughness: 0.65 })
      );
      mailboxFlag.position.set(cx + 0.35, gy + 1.28, cz);
      mailboxFlag.visible = true;
      group.add(post, box, mailboxFlag);
    } else if (prop.kind === 'notice_board') {
      const postMat = makeMat({ map: surfaces.barkTex, color: '#61442B', roughness: 0.86 });
      const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.0, 8), postMat);
      pL.position.set(cx - 1.1, gy + 1.0, cz);
      const pR = pL.clone();
      pR.position.x = cx + 1.1;
      const hood = new THREE.Mesh(
        new THREE.ConeGeometry(1.65, 0.55, 4),
        makeMat({ map: surfaces.roofShingleTex, color: '#8F5A45', roughness: 0.85 })
      );
      hood.rotation.y = Math.PI / 4;
      hood.scale.set(1.2, 0.7, 0.42);
      hood.position.set(cx, gy + 2.38, cz);
      group.add(pL, pR, hood);

      const frame = createFramedIllustration(IMAGE_ASSETS.refTravelerFrogs, 2.1, 1.4, { emissive: true });
      frame.position.set(cx, gy + 1.48, cz);
      group.add(frame);
    } else if (prop.kind === 'trading_stall') {
      const wood = applyStorybookGouache(
        makeMat({ map: surfaces.barkTex, color: '#7A5434', roughness: 0.86 }),
        0.04,
        0.1
      );
      const counter = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.95, 1.4), wood);
      counter.position.set(cx, gy + 0.48, cz);
      counter.castShadow = true;
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(3.9, 0.18, 1.7),
        makeMat({ map: surfaces.stripedCloth, roughness: 0.88 })
      );
      canopy.position.set(cx, gy + 2.35, cz);
      canopy.rotation.x = 0.14;
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.35, 8), wood);
      p1.position.set(cx - 1.65, gy + 1.18, cz + 0.55);
      const p2 = p1.clone();
      p2.position.x = cx + 1.65;
      const brass = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.05, 8, 16),
        makeMat({ color: '#E9B44C', metalness: 0.72, roughness: 0.35 })
      );
      brass.rotation.x = Math.PI / 2;
      brass.position.set(cx - 0.55, gy + 1.0, cz + 0.25);
      group.add(counter, canopy, p1, p2, brass);
    } else if (prop.kind === 'cricket_pitch') {
      const pw = prop.w * WORLD_SCALE;
      const pd = prop.h * WORLD_SCALE;
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(pw * 0.85, 0.04, pd * 0.32),
        makeMat({ map: surfaces.dirtPath, color: '#D2C28F', roughness: 0.94 })
      );
      strip.position.set(cx, gy + 0.03, cz);
      strip.receiveShadow = true;
      group.add(strip);

      const creaseMat = makeMat({ color: '#F5EEDD', roughness: 0.9 });
      [-pw * 0.34, pw * 0.34].forEach((wx) => {
        const crease = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, pd * 0.3), creaseMat);
        crease.position.set(cx + wx, gy + 0.035, cz);
        group.add(crease);

        const stumpMat = makeMat({ color: '#B38552', roughness: 0.78 });
        for (let s = -1; s <= 1; s++) {
          const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.72, 6), stumpMat);
          stump.position.set(cx + wx, gy + 0.36, cz + s * 0.14);
          stump.castShadow = true;
          group.add(stump);
        }
      });

      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 10),
        makeMat({ color: '#B63D34', roughness: 0.65 })
      );
      ball.position.set(cx + 0.3, gy + 0.12, cz + 0.45);
      group.add(ball);
    } else if (prop.kind === 'lookout_railing') {
      const rw = prop.w * WORLD_SCALE;
      const stoneMat = makeMat({ map: surfaces.stonePath, color: '#9D9681', roughness: 0.9 });
      const railBar = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.18, 0.34), stoneMat);
      railBar.position.set(cx, 1.08, cz);
      group.add(railBar);
      const count = 11;
      for (let i = 0; i < count; i++) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.05, 8), stoneMat);
        post.position.set(cx - rw * 0.48 + (i / (count - 1)) * rw * 0.96, 0.52, cz);
        post.castShadow = true;
        group.add(post);
      }
    } else if (prop.kind === 'lookout_bench') {
      const wood = makeMat({ map: surfaces.barkTex, color: '#8A5F3B', roughness: 0.84 });
      const seat = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 1.05), wood);
      seat.position.set(cx, 0.58, cz);
      seat.castShadow = true;
      const back = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.78, 0.18), wood);
      back.position.set(cx, 0.98, cz + 0.46);
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 0.95), wood);
      legL.position.set(cx - 1.45, 0.29, cz);
      const legR = legL.clone();
      legR.position.x = cx + 1.45;
      const cushion = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.14, 0.75),
        makeMat({ map: surfaces.clothWeaveTex, color: '#E99D62', roughness: 0.88 })
      );
      cushion.position.set(cx, 0.72, cz);
      group.add(seat, back, legL, legR, cushion);
    } else if (prop.kind === 'craft_table') {
      const wood = makeMat({ map: surfaces.barkTex, color: '#9C734C', roughness: 0.82 });
      const top = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 2.1), wood);
      top.position.set(cx, 0.88, cz);
      top.castShadow = true;
      const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.88, 1.8), wood);
      l1.position.set(cx - 1.85, 0.44, cz);
      const l2 = l1.clone();
      l2.position.x = cx + 1.85;
      const sheet = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.03, 0.85),
        makeMat({ color: '#F5EEDD', roughness: 0.8 })
      );
      sheet.position.set(cx - 0.65, 0.98, cz + 0.1);
      const jarCols = ['#E9B44C', '#7BA7A0', '#B66248', '#6A8A4F'];
      jarCols.forEach((col, i) => {
        const jar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.12, 0.24, 10),
          makeMat({ color: col, roughness: 0.5 })
        );
        jar.position.set(cx + 0.45 + i * 0.32, 1.08, cz - 0.25 + (i % 2) * 0.35);
        group.add(jar);
      });
      group.add(top, l1, l2, sheet);
    } else if (prop.kind === 'cottage_key_table') {
      const wood = makeMat({ map: surfaces.barkTex, color: '#8A5E3B', roughness: 0.82 });
      const top = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 1.9), wood);
      top.position.set(cx, 0.88, cz);
      top.castShadow = true;
      const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.88, 1.6), wood);
      l1.position.set(cx - 1.65, 0.44, cz);
      const l2 = l1.clone();
      l2.position.x = cx + 1.65;

      const note = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.03, 0.65),
        makeMat({ color: '#FAF3E1', roughness: 0.8 })
      );
      note.position.set(cx - 0.65, 0.98, cz + 0.12);
      note.rotation.y = 0.15;

      const brassMat = makeMat({
        color: '#F5C445',
        emissive: new THREE.Color('#B87D16'),
        emissiveIntensity: 0.42,
        metalness: 0.78,
        roughness: 0.28,
      });
      const keyGroup = new THREE.Group();
      const keyBow = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16), brassMat);
      keyBow.rotation.x = Math.PI / 2;
      keyBow.position.set(-0.22, 0, 0);
      const keyShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.46, 8), brassMat);
      keyShaft.rotation.z = Math.PI / 2;
      keyShaft.position.set(0.12, 0, 0);
      const keyTooth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.1), brassMat);
      keyTooth.position.set(0.28, 0, 0.07);
      keyGroup.add(keyBow, keyShaft, keyTooth);
      keyGroup.position.set(cx + 0.52, 1.04, cz + 0.05);
      keyGroup.rotation.y = -0.35;
      bobbingItems.push({ obj: keyGroup, baseY: 1.04, phase: 0.4, amp: 0.045, tiltAmp: 0.08 });

      const mug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.11, 0.22, 10),
        makeMat({ color: '#F8F0DC', roughness: 0.42 })
      );
      mug.position.set(cx - 1.15, 1.07, cz - 0.15);
      const saucer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.18, 0.04, 12),
        makeMat({ color: '#E8DFCA', roughness: 0.48 })
      );
      saucer.position.set(cx - 1.15, 0.97, cz - 0.15);

      // Hand-crafted ceramic teapot with curved spout, lid finial & arched handle
      const potMat = makeMat({ color: '#E8DAC0', roughness: 0.4 });
      const potBody = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), potMat);
      potBody.scale.set(1.08, 0.92, 1.08);
      potBody.position.set(cx + 1.08, 1.14, cz - 0.22);
      const potLid = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), makeMat({ color: '#D4A14B', roughness: 0.4 }));
      potLid.position.set(cx + 1.08, 1.38, cz - 0.22);
      const potSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.055, 0.26, 7), potMat);
      potSpout.position.set(cx + 0.84, 1.18, cz - 0.22);
      potSpout.rotation.z = 0.72;
      const potHandle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 12, Math.PI), potMat);
      potHandle.position.set(cx + 1.32, 1.16, cz - 0.22);
      potHandle.rotation.z = -Math.PI / 2;

      // Red wax seal on folded letter envelope
      const waxSeal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.03, 10),
        makeMat({ color: '#B64638', roughness: 0.55 })
      );
      waxSeal.position.set(cx - 0.65, 1.005, cz + 0.12);

      group.add(top, l1, l2, note, waxSeal, keyGroup, mug, saucer, potBody, potLid, potSpout, potHandle);
    } else if (prop.kind === 'unfinished_book') {
      const wood = makeMat({ map: surfaces.barkTex, color: '#614126', roughness: 0.86 });
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 1.15, 10), wood);
      ped.position.set(cx, 0.58, cz);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.14, 1.15), wood);
      slab.position.set(cx, 1.18, cz);
      slab.rotation.x = 0.22;
      const cover = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 0.08, 0.85),
        makeMat({ color: '#7B3E2B', roughness: 0.78 })
      );
      cover.position.set(cx, 1.26, cz);
      cover.rotation.x = 0.22;
      const pages = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 0.08, 0.76),
        makeMat({ color: '#FBF6E8', emissive: new THREE.Color('#E9B44C'), emissiveIntensity: 0.22, roughness: 0.7 })
      );
      pages.position.set(cx, 1.32, cz);
      pages.rotation.x = 0.22;
      const bookLight = new THREE.PointLight('#FFE08A', 10, 10, 1.4);
      bookLight.position.set(cx, 2.0, cz);
      group.add(ped, slab, cover, pages, bookLight);
    } else if (prop.kind === 'paper_scraps') {
      const scrapMat = makeMat({
        color: '#F6EED9',
        emissive: new THREE.Color('#E9B44C'),
        emissiveIntensity: 0.2,
        roughness: 0.78,
        side: THREE.DoubleSide,
      });
      for (let i = 0; i < 6; i++) {
        const scrap = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.24), scrapMat);
        scrap.rotation.x = -Math.PI / 2;
        scrap.rotation.z = seededRand(i, 81) * Math.PI;
        scrap.position.set(
          cx + (seededRand(i, 82) - 0.5) * 1.6,
          gy + 0.06,
          cz + (seededRand(i, 83) - 0.5) * 1.1
        );
        group.add(scrap);
      }
    } else if (prop.kind === 'park_curiosity') {
      const marker = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        makeMat({
          color: '#E9B44C',
          emissive: new THREE.Color('#E9B44C'),
          emissiveIntensity: 0.45,
          roughness: 0.45,
        })
      );
      marker.position.set(cx, gy + 0.72, cz);
      group.add(marker);
      bobbingItems.push({ obj: marker, baseY: gy + 0.72, phase: prop.x * 0.02, amp: 0.14, tiltAmp: 0.12 });
    } else if (prop.kind === 'grove_flower_clue') {
      const fl = buildOversizedFlower('#DE6E7D', 1.25, windUniforms);
      fl.position.set(cx, gy, cz);
      const poemSheet = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.04, 0.42),
        makeMat({
          color: '#FAF4E4',
          emissive: new THREE.Color('#E9B44C'),
          emissiveIntensity: 0.28,
          roughness: 0.75,
        })
      );
      poemSheet.position.set(cx + 0.38, gy + 0.06, cz + 0.35);
      poemSheet.rotation.y = 0.4;
      group.add(fl, poemSheet);
    } else if (prop.kind === 'birthday_cake_table') {
      const wood = makeMat({ map: surfaces.barkTex, color: '#7D5836', roughness: 0.82 });
      const cloth = makeMat({ map: surfaces.stripedCloth, roughness: 0.88 });
      const table = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.95, 18), wood);
      table.position.set(cx, gy + 0.48, cz);
      const runner = new THREE.Mesh(new THREE.CylinderGeometry(1.82, 1.82, 0.14, 18), cloth);
      runner.position.set(cx, gy + 0.96, cz);

      const frost = makeMat({ color: '#FAF2DE', roughness: 0.7 });
      const berry = makeMat({ color: '#B66248', roughness: 0.75 });
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.76, 0.36, 16), frost);
      t1.position.set(cx, gy + 1.22, cz);
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.52, 0.32, 16), berry);
      t2.position.set(cx, gy + 1.54, cz);
      const t3 = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.26, 14), frost);
      t3.position.set(cx, gy + 1.82, cz);

      const candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.24, 8),
        makeMat({ color: '#E9B44C', emissive: new THREE.Color('#FFE08A'), emissiveIntensity: 0.85 })
      );
      candle.position.set(cx, gy + 2.05, cz);

      const giftCols = ['#7BA7A0', '#E9B44C', '#DF848C'];
      giftCols.forEach((gc, idx) => {
        const gift = new THREE.Mesh(
          new THREE.BoxGeometry(0.48, 0.38, 0.48),
          makeMat({ map: surfaces.clothWeaveTex, color: gc, roughness: 0.78 })
        );
        gift.position.set(cx - 1.15 + idx * 1.1, gy + 1.22, cz + (idx % 2 === 0 ? 0.55 : -0.45));
        gift.rotation.y = idx * 0.45;
        group.add(gift);
      });

      const cakeLight = new THREE.PointLight('#FFE08A', 16, 16, 1.4);
      cakeLight.position.set(cx, gy + 2.5, cz);
      group.add(table, runner, t1, t2, t3, candle, cakeLight);
    } else if (prop.kind === 'birthday_arch') {
      const wood = makeMat({ map: surfaces.barkTex, color: '#6E4C2E', roughness: 0.86 });
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.9, 10), wood);
      p1.position.set(cx - 2.1, gy + 1.45, cz);
      const p2 = p1.clone();
      p2.position.x = cx + 2.1;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.28, 0.32), wood);
      beam.position.set(cx, gy + 2.88, cz);
      group.add(p1, p2, beam);

      const ropeGroup = new THREE.Group();
      const postMat = makeMat({ color: '#8A8472', roughness: 0.9 });
      const ropeMat = makeMat({ color: '#3E3329', roughness: 0.86 });
      const st1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.0, 0.24), postMat);
      st1.position.set(cx - 1.85, gy + 0.5, cz + 0.25);
      const st2 = st1.clone();
      st2.position.x = cx + 1.85;
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.8, 8), ropeMat);
      cord.rotation.z = Math.PI / 2;
      cord.position.set(cx, gy + 0.82, cz + 0.25);
      ropeGroup.add(st1, st2, cord);
      ropeGroup.visible = !initialDyn.birthdayPreparationState.celebrationLocationUnlocked;
      birthdayRope = ropeGroup;
      group.add(ropeGroup);
    } else if (prop.kind === 'bookshelf_wall') {
      const shelf = buildBookshelfMesh(surfaces);
      shelf.position.set(cx, 0, cz);
      group.add(shelf);
    } else if (prop.kind === 'arched_window') {
      const frame = createFramedIllustration(IMAGE_ASSETS.boatSquareGathering, 3.0, 2.2, { emissive: true });
      frame.position.set(cx, 2.5, -zoneD / 2 + 0.2);
      group.add(frame);
      if (indoorWalls[0]) indoorWalls[0].objects.push(frame);
    } else if (prop.kind === 'waterfall_rock') {
      const wf = buildWaterfallLedge(surfaces.waterfallTex, 1.35);
      wf.group.position.set(cx, gy, cz);
      group.add(wf.group);
      animatedWaterfalls.push(wf.fallMat);
    }
  });

  // 4. Portal Floor Rings
  const portalRings: { ringMat: THREE.MeshStandardMaterial; unlockCondition?: string }[] = [];
  zone.portals.forEach((portal) => {
    const px = pxToWorldX(portal.x + portal.w / 2, zone);
    const pz = pyToWorldZ(portal.y + portal.h / 2, zone);
    const gy = worldGroundHeightAt(px, pz, zone);
    const unlocked = initialDyn.unlockedLocations.includes(portal.targetZone);
    const ringMat = makeMat({
      color: unlocked ? '#E9B44C' : '#6A715F',
      emissive: new THREE.Color(unlocked ? '#E9B44C' : '#2D3225'),
      emissiveIntensity: unlocked ? 0.5 : 0.2,
      roughness: 0.6,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.95, 24), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(px, gy + 0.06, pz);
    group.add(ring);
    portalRings.push({ ringMat, unlockCondition: portal.targetZone });
  });

  const updateDynamicState = (dyn: WorldDynamicState) => {
    if (mailboxFlag) {
      mailboxFlag.visible = dyn.currentChapter >= 2;
    }
    if (birthdayRope) {
      birthdayRope.visible = !dyn.birthdayPreparationState.celebrationLocationUnlocked;
    }
    portalRings.forEach((pr) => {
      if (!pr.unlockCondition) return;
      const isOpen = dyn.unlockedLocations.includes(pr.unlockCondition);
      pr.ringMat.color.set(isOpen ? '#E9B44C' : '#6A715F');
      pr.ringMat.emissive.set(isOpen ? '#E9B44C' : '#2D3225');
      pr.ringMat.emissiveIntensity = isOpen ? 0.5 : 0.2;
    });
  };

  const applySeason = (season: 'spring' | 'summer' | 'autumn' | 'winter', nightFactor: number) => {
    if (zone.isIndoor) {
      if (skyDomeMat) {
        skyDomeMat.color.set(
          nightFactor > 0.55
            ? '#6D7A96'
            : season === 'winter'
            ? '#DFE9F0'
            : season === 'autumn'
            ? '#EBCFB2'
            : '#EFE7D4'
        );
      }
      return;
    }

    const skyTint =
      nightFactor > 0.55
        ? '#586D94'
        : season === 'winter'
        ? '#E6F0F7'
        : season === 'autumn'
        ? '#F6D8B4'
        : season === 'summer'
        ? '#FFF7E4'
        : '#FFFFFF';

    if (skyDomeMat && !zone.isSunset) {
      skyDomeMat.color.set(
        zone.id === 'hidden_grove'
          ? nightFactor > 0.55
            ? '#47636B'
            : season === 'winter'
            ? '#BBD6DA'
            : '#A4C8BF'
          : skyTint
      );
    }

    // Harmonize 3D sculpted terrain tint with seasonal panorama
    if (terrainMat) {
      terrainMat.color.set(
        zone.id === 'hidden_grove'
          ? season === 'winter'
            ? '#C8DFE0'
            : '#FFFFFF'
          : season === 'winter'
          ? '#DCE8EC'
          : season === 'autumn'
          ? '#EAD4A8'
          : season === 'summer'
          ? '#F6F4E2'
          : '#FFFFFF'
      );
    }

    // Harmonize instanced meadow grass & wildflower tint across all 4 seasons
    if (seasonGrassMat) {
      seasonGrassMat.color.set(
        zone.id === 'hidden_grove'
          ? season === 'winter'
            ? '#7DA6A0'
            : '#4A7F73'
          : season === 'winter'
          ? '#A8BCC2'
          : season === 'autumn'
          ? '#B28F4A'
          : season === 'summer'
          ? '#82A858'
          : '#789B54'
      );
    }
    if (seasonFlowerMat) {
      seasonFlowerMat.color.set(
        season === 'winter'
          ? '#DCEAF2'
          : season === 'autumn'
          ? '#F0CFA0'
          : '#FFFFFF'
      );
    }

    // Subtle seasonal water shift (frosty pale teal in winter, warm jade in autumn)
    animatedWater.forEach((wm) => {
      const m = wm.material as THREE.MeshStandardMaterial;
      if (zone.id === 'hidden_grove') {
        m.color.set(season === 'winter' ? '#7BB4B8' : '#36857D');
      } else {
        m.color.set(
          season === 'winter'
            ? '#AEDFE6'
            : season === 'autumn'
            ? '#4BB1A8'
            : season === 'summer'
            ? '#38CCC4'
            : '#4CDAD2'
        );
        m.roughness = season === 'winter' ? 0.14 : 0.24;
      }
    });
  };

  const dispose = () => {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    group.traverse((obj) => {
      if (obj.userData.isInkOutline) return;
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh || obj instanceof THREE.Points) {
        geometries.add(obj.geometry);
        if (Array.isArray(obj.material)) obj.material.forEach((m) => materials.add(m));
        else materials.add(obj.material);
      } else if (obj instanceof THREE.Sprite) {
        materials.add(obj.material);
      }
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  void getImageTexture;

  return {
    group,
    animatedWater,
    animatedWaterfalls,
    lanternLights,
    lanternBulbs,
    glowCaps,
    windUniforms,
    waterUniforms,
    bobbingItems,
    swayingLanterns,
    smokePuffs,
    kettleSteamPuffs,
    indoorWalls,
    floatingMotes,
    skyDomeMat,
    mailboxFlag,
    birthdayRope,
    hearthLight,
    hearthEmbers,
    hearthHalo,
    overheadLight,
    overheadBulb,
    overheadHalo,
    stationAnchors,
    applySeason,
    updateDynamicState,
    dispose,
  };
}

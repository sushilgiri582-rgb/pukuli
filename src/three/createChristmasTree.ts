import * as THREE from 'three';
import {
  createBarkTexture,
  createContactShadowTexture,
  createGlowSpriteTexture,
} from './proceduralTextures';

interface TreeTier {
  group: THREE.Group;
  heightNorm: number; // 0..1 bottom to top
  baseScale: number;
}

interface TreeBulb {
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  halo: THREE.Sprite;
  heightNorm: number;
  baseIntensity: number;
  baseScale: number;
  freqA: number;
  freqB: number;
  phaseA: number;
  phaseB: number;
  sizeClass: 'tiny' | 'medium' | 'large';
}

interface TreeOrnament {
  group: THREE.Group;
  heightNorm: number;
  targetScale: number;
}

export interface ChristmasTreeRig {
  root: THREE.Group;
  update: (
    growthProgress: number,
    lightWaveProgress: number,
    elapsed: number,
    dt: number,
    reducedMotion: boolean
  ) => void;
  dispose: () => void;
}

export function createChristmasTree(anisotropy: number): ChristmasTreeRig {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const barkTex = createBarkTexture(anisotropy);
  const shadowTex = createContactShadowTexture();
  const glowTex = createGlowSpriteTexture('#FFF3CE', '#F2B452');
  const warmWhiteGlowTex = createGlowSpriteTexture('#FFFFFF', '#FFE4B0');
  const softAmberGlowTex = createGlowSpriteTexture('#FFE3A6', '#E88B38');
  disposables.push(barkTex, shadowTex, glowTex, warmWhiteGlowTex, softAmberGlowTex);

  // Soft floor contact shadow grounded slightly above floor (0.012)
  const contactShadowGeo = new THREE.PlaneGeometry(3.4, 3.4);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.012;
  root.add(contactShadow);
  disposables.push(contactShadowGeo, contactShadowMat);

  // Seed golden light that blooms at floor level before growth starts
  const seedLightMat = new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const seedSprite = new THREE.Sprite(seedLightMat);
  seedSprite.position.y = 0.14;
  seedSprite.scale.set(0.65, 0.65, 1);
  root.add(seedSprite);
  disposables.push(seedLightMat);

  const rotatingTreeGroup = new THREE.Group();
  root.add(rotatingTreeGroup);

  // 1. Carved walnut & brass stand at base (y = 0..0.34)
  const standGroup = new THREE.Group();
  const standWoodMat = new THREE.MeshStandardMaterial({
    color: '#2B1B12',
    roughness: 0.42,
    metalness: 0.08,
  });
  const brassMat = new THREE.MeshPhysicalMaterial({
    color: '#C8A35E',
    roughness: 0.24,
    metalness: 0.92,
    clearcoat: 0.3,
  });
  disposables.push(standWoodMat, brassMat);

  const standBaseGeo = new THREE.CylinderGeometry(0.46, 0.56, 0.16, 24);
  const standBase = new THREE.Mesh(standBaseGeo, standWoodMat);
  standBase.position.y = 0.08;
  standBase.castShadow = true;
  standBase.receiveShadow = true;
  standGroup.add(standBase);

  const standRingGeo = new THREE.TorusGeometry(0.46, 0.022, 12, 32);
  const standRing = new THREE.Mesh(standRingGeo, brassMat);
  standRing.rotation.x = Math.PI / 2;
  standRing.position.y = 0.16;
  standGroup.add(standRing);

  const standCollarGeo = new THREE.CylinderGeometry(0.18, 0.28, 0.2, 16);
  const standCollar = new THREE.Mesh(standCollarGeo, brassMat);
  standCollar.position.y = 0.24;
  standGroup.add(standCollar);
  disposables.push(standBaseGeo, standRingGeo, standCollarGeo);

  rotatingTreeGroup.add(standGroup);

  // 2. Tapered natural bark trunk
  const treeHeight = 3.85;
  const trunkGeo = new THREE.CylinderGeometry(0.045, 0.16, treeHeight * 0.94, 14);
  const trunkMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    roughness: 0.88,
    metalness: 0.02,
  });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = (treeHeight * 0.94) / 2 + 0.16;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  rotatingTreeGroup.add(trunk);
  disposables.push(trunkGeo, trunkMat);

  // 3. Sculpted multi-whorl organic pine boughs (NOT a single cone!)
  const needleMaterials = [
    new THREE.MeshStandardMaterial({ color: '#143322', roughness: 0.82, metalness: 0.02 }),
    new THREE.MeshStandardMaterial({ color: '#1A402A', roughness: 0.78, metalness: 0.03 }),
    new THREE.MeshStandardMaterial({ color: '#10281B', roughness: 0.85, metalness: 0.01 }),
    new THREE.MeshStandardMaterial({ color: '#214B31', roughness: 0.75, metalness: 0.04 }),
  ];
  disposables.push(...needleMaterials);

  // Custom beveled frond shape resembling a layered spruce bough cluster
  const frondShape = new THREE.Shape();
  frondShape.moveTo(0, -0.06);
  frondShape.quadraticCurveTo(0.28, -0.18, 0.56, -0.14);
  frondShape.quadraticCurveTo(0.84, -0.11, 1.0, 0);
  frondShape.quadraticCurveTo(0.84, 0.11, 0.56, 0.14);
  frondShape.quadraticCurveTo(0.28, 0.18, 0, 0.06);
  frondShape.closePath();

  const frondGeo = new THREE.ExtrudeGeometry(frondShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.038,
    bevelSegments: 2,
    curveSegments: 6,
  });
  frondGeo.rotateX(Math.PI / 2);
  disposables.push(frondGeo);

  // Secondary twig fin for layered volume
  const subFrondGeo = new THREE.ConeGeometry(0.18, 0.62, 5, 1);
  subFrondGeo.rotateZ(-Math.PI / 2);
  subFrondGeo.translate(0.28, 0, 0);
  disposables.push(subFrondGeo);

  const tierCount = 13;
  const tiers: TreeTier[] = [];
  let rngState = 42069;
  const rand = () => {
    rngState = (rngState * 16807) % 2147483647;
    return (rngState - 1) / 2147483646;
  };

  for (let i = 0; i < tierCount; i++) {
    const heightNorm = i / (tierCount - 1); // 0 bottom .. 1 top
    const tierY = 0.54 + heightNorm * (treeHeight - 0.62);
    const tierRadius = THREE.MathUtils.lerp(1.42, 0.18, Math.pow(heightNorm, 0.88));
    const branchCount = Math.round(THREE.MathUtils.lerp(11, 4, heightNorm));
    const tierGroup = new THREE.Group();
    tierGroup.position.y = tierY;
    const baseAngleOffset = i * 0.62;

    for (let b = 0; b < branchCount; b++) {
      const angle = baseAngleOffset + (b / branchCount) * Math.PI * 2 + (rand() - 0.5) * 0.16;
      const boughHolder = new THREE.Group();
      boughHolder.rotation.y = angle;
      // Natural downward droop stronger at the bottom, lifting slightly near crown
      const droop = THREE.MathUtils.lerp(0.32, 0.08, heightNorm) + (rand() - 0.5) * 0.07;
      boughHolder.rotation.z = -droop;

      const mat = needleMaterials[(i + b) % needleMaterials.length];
      const lenScale = tierRadius * (0.86 + rand() * 0.24);

      const mainFrond = new THREE.Mesh(frondGeo, mat);
      mainFrond.scale.set(lenScale, 0.9 + rand() * 0.35, 0.85 + rand() * 0.55);
      mainFrond.castShadow = true;
      mainFrond.receiveShadow = true;
      boughHolder.add(mainFrond);

      // Left & right secondary feathery side sprigs for natural spruce silhouette
      const sprigMat = needleMaterials[(i + b + 2) % needleMaterials.length];
      for (const side of [-1, 1]) {
        const sprig = new THREE.Mesh(subFrondGeo, sprigMat);
        sprig.position.set(lenScale * 0.24, 0.03, side * 0.06);
        sprig.rotation.y = side * (0.48 + rand() * 0.18);
        sprig.rotation.z = 0.06;
        sprig.scale.set(lenScale * 0.68, 0.62, 0.72);
        boughHolder.add(sprig);
      }

      // Snow-dusted soft tip highlight on select outer boughs
      if (rand() > 0.72 && heightNorm > 0.15) {
        const tipMat = needleMaterials[3];
        const tip = new THREE.Mesh(subFrondGeo, tipMat);
        tip.position.set(lenScale * 0.45, 0.06, 0);
        tip.scale.set(lenScale * 0.52, 0.42, 0.52);
        boughHolder.add(tip);
      }

      tierGroup.add(boughHolder);
    }

    tierGroup.scale.setScalar(0.001);
    tierGroup.visible = false;
    rotatingTreeGroup.add(tierGroup);
    tiers.push({ group: tierGroup, heightNorm, baseScale: 1 });
  }

  // Crown spire tuft
  const crownGeo = new THREE.ConeGeometry(0.16, 0.62, 7);
  const crownMesh = new THREE.Mesh(crownGeo, needleMaterials[1]);
  crownMesh.position.y = treeHeight + 0.04;
  crownMesh.scale.setScalar(0.001);
  rotatingTreeGroup.add(crownMesh);
  disposables.push(crownGeo);

  // 4. Sculpted Golden 8-Point Bethlehem Star Topper
  const starGroup = new THREE.Group();
  starGroup.position.y = treeHeight + 0.48;
  const starMat = new THREE.MeshPhysicalMaterial({
    color: '#FFE4A3',
    emissive: '#E8A838',
    emissiveIntensity: 1.5,
    metalness: 0.92,
    roughness: 0.14,
    clearcoat: 1.0,
  });
  const starShape = new THREE.Shape();
  const points = 8;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? (i % 4 === 0 ? 0.3 : 0.19) : 0.075;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(px, py);
    else starShape.lineTo(px, py);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  starGeo.center();
  const starMesh = new THREE.Mesh(starGeo, starMat);
  starGroup.add(starMesh);

  const starHaloMat = new THREE.SpriteMaterial({
    map: warmWhiteGlowTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const starHalo = new THREE.Sprite(starHaloMat);
  starHalo.scale.set(1.45, 1.45, 1);
  starGroup.add(starHalo);

  starGroup.scale.setScalar(0.001);
  rotatingTreeGroup.add(starGroup);
  disposables.push(starGeo, starMat, starHaloMat);

  // 5. Luxury Glass & Metallic Ornaments nestled along boughs
  const ornamentGeo = new THREE.SphereGeometry(0.078, 16, 16);
  const capGeo = new THREE.CylinderGeometry(0.02, 0.026, 0.032, 8);
  const ornamentMats = [
    new THREE.MeshPhysicalMaterial({ color: '#D7B062', metalness: 0.94, roughness: 0.16, clearcoat: 0.9 }),
    new THREE.MeshPhysicalMaterial({ color: '#8C1622', metalness: 0.45, roughness: 0.22, clearcoat: 1.0 }),
    new THREE.MeshPhysicalMaterial({ color: '#F0E6D4', metalness: 0.35, roughness: 0.18, clearcoat: 0.95 }),
    new THREE.MeshPhysicalMaterial({ color: '#A67242', metalness: 0.88, roughness: 0.24, clearcoat: 0.6 }),
  ];
  disposables.push(ornamentGeo, capGeo, ...ornamentMats);

  const ornaments: TreeOrnament[] = [];
  const ornamentCount = 42;
  for (let i = 0; i < ornamentCount; i++) {
    const hNorm = 0.06 + (i / ornamentCount) * 0.84;
    const angle = i * 2.39996 + (rand() - 0.5) * 0.2; // golden angle spiral
    const maxR = THREE.MathUtils.lerp(1.26, 0.26, Math.pow(hNorm, 0.88));
    const r = maxR * (0.76 + rand() * 0.18);
    const y = 0.54 + hNorm * (treeHeight - 0.64) - 0.08;

    const og = new THREE.Group();
    const ball = new THREE.Mesh(ornamentGeo, ornamentMats[i % ornamentMats.length]);
    ball.castShadow = false;
    og.add(ball);

    const cap = new THREE.Mesh(capGeo, brassMat);
    cap.position.y = 0.082;
    og.add(cap);

    const s = 0.72 + rand() * 0.52;
    og.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    og.scale.setScalar(0.001);
    og.visible = false;
    rotatingTreeGroup.add(og);
    ornaments.push({ group: og, heightNorm: hNorm, targetScale: s });
  }

  // 6. 108 Multi-sized independently twinkling fairy, decorative & globe bulbs
  const tinyGeo = new THREE.SphereGeometry(0.022, 8, 8);
  const mediumGeo = new THREE.SphereGeometry(0.036, 10, 10);
  const largeGeo = new THREE.SphereGeometry(0.048, 12, 12);
  disposables.push(tinyGeo, mediumGeo, largeGeo);

  const bulbs: TreeBulb[] = [];
  const bulbCount = 108;
  const bulbPalette = ['#FFF3CF', '#FFE09E', '#FFCD73', '#FFF9EB', '#F5B05A'];

  for (let i = 0; i < bulbCount; i++) {
    const hNorm = i / (bulbCount - 1);
    const turns = 9.5;
    const angle = hNorm * turns * Math.PI * 2 + (rand() - 0.5) * 0.22;
    const radius = THREE.MathUtils.lerp(1.4, 0.2, Math.pow(hNorm, 0.87)) * (0.85 + rand() * 0.14);
    const y = 0.52 + hNorm * (treeHeight - 0.56);

    const roll = rand();
    const sizeClass: TreeBulb['sizeClass'] =
      roll < 0.55 ? 'tiny' : roll < 0.84 ? 'medium' : 'large';
    const geo = sizeClass === 'tiny' ? tinyGeo : sizeClass === 'medium' ? mediumGeo : largeGeo;
    const colorHex = bulbPalette[i % bulbPalette.length];

    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0,
      roughness: 0.2,
      metalness: 0,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    rotatingTreeGroup.add(mesh);

    const hTex =
      sizeClass === 'tiny' ? warmWhiteGlowTex : sizeClass === 'medium' ? glowTex : softAmberGlowTex;
    const haloMat = new THREE.SpriteMaterial({
      map: hTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const halo = new THREE.Sprite(haloMat);
    const baseHaloScale = sizeClass === 'tiny' ? 0.17 : sizeClass === 'medium' ? 0.28 : 0.4;
    halo.scale.set(baseHaloScale, baseHaloScale, 1);
    mesh.add(halo);

    disposables.push(mat, haloMat);

    bulbs.push({
      mesh,
      material: mat,
      halo,
      heightNorm: hNorm,
      baseIntensity: sizeClass === 'tiny' ? 1.8 : sizeClass === 'medium' ? 2.2 : 2.5,
      baseScale: baseHaloScale,
      // Irrational / prime-like frequency spacing so bulbs never sync!
      freqA: 0.9 + rand() * 2.4,
      freqB: 2.1 + rand() * 3.7,
      phaseA: rand() * Math.PI * 2,
      phaseB: rand() * Math.PI * 2,
      sizeClass,
    });
  }

  // Smooth spring state for gradual gentle rotation
  let smoothRotation = 0;

  function update(
    growthProgress: number,
    lightWaveProgress: number,
    elapsed: number,
    dt: number,
    reducedMotion: boolean
  ) {
    const g = THREE.MathUtils.clamp(growthProgress, 0, 1);
    const lw = THREE.MathUtils.clamp(lightWaveProgress, 0, 1);

    // 1. Seed golden glow at floor level before/during initial emergence
    const seedIn = THREE.MathUtils.smoothstep(g, 0.0, 0.08);
    const seedOut = 1 - THREE.MathUtils.smoothstep(g, 0.12, 0.34);
    const seedPulse = reducedMotion ? 0.85 : 0.85 + Math.sin(elapsed * 4.5) * 0.18;
    seedLightMat.opacity = seedIn * seedOut * 0.92 * seedPulse;
    const seedS = (0.45 + seedIn * 0.85) * (0.94 + Math.sin(elapsed * 3.2) * 0.08);
    seedSprite.scale.set(seedS, seedS, 1);

    // 2. Contact shadow & stand emergence
    const standT = THREE.MathUtils.smoothstep(g, 0.02, 0.18);
    contactShadowMat.opacity = standT * 0.72;
    standGroup.scale.setScalar(Math.max(0.001, standT));
    standGroup.visible = standT > 0.002;

    // 3. Accelerating upward growth curve (starts slow & gentle, speeds up naturally toward top)
    const trunkT = Math.pow(THREE.MathUtils.smoothstep(g, 0.04, 0.82), 1.35);
    trunk.scale.set(Math.max(0.001, standT), Math.max(0.001, trunkT), Math.max(0.001, standT));
    trunk.visible = trunkT > 0.005;

    for (let i = 0; i < tiers.length; i++) {
      const tier = tiers[i];
      // Accelerating start threshold: lower tiers start softly with more gap, upper tiers burst faster
      const curvedPos = Math.pow(tier.heightNorm, 0.78);
      const startAt = 0.08 + curvedPos * 0.68;
      const duration = THREE.MathUtils.lerp(0.18, 0.11, tier.heightNorm);
      const raw = THREE.MathUtils.clamp((g - startAt) / duration, 0, 1);
      // Slight soft overshoot unfold
      const unfold = raw === 0 ? 0 : 1 - Math.pow(1 - raw, 3);
      tier.group.visible = unfold > 0.002;
      if (tier.group.visible) {
        const horiz = Math.max(0.001, unfold);
        const vert = Math.max(0.001, THREE.MathUtils.lerp(0.35, 1.0, unfold));
        tier.group.scale.set(horiz, vert, horiz);
        // Subtle branch opening tilt as boughs unfold
        tier.group.rotation.y = (1 - unfold) * 0.18;
      }
    }

    // Crown spire
    const crownT = THREE.MathUtils.smoothstep(g, 0.76, 0.9);
    crownMesh.visible = crownT > 0.005;
    crownMesh.scale.setScalar(Math.max(0.001, crownT));

    // Ornaments unfold gently right behind each tier
    for (let i = 0; i < ornaments.length; i++) {
      const orn = ornaments[i];
      const oStart = 0.22 + Math.pow(orn.heightNorm, 0.8) * 0.62;
      const ot = THREE.MathUtils.smoothstep(g, oStart, oStart + 0.12);
      orn.group.visible = ot > 0.005;
      if (orn.group.visible) {
        orn.group.scale.setScalar(Math.max(0.001, ot * orn.targetScale));
      }
    }

    // 4. Golden Star topper blooms once top forms
    const starT = THREE.MathUtils.smoothstep(g, 0.86, 1.0);
    starGroup.visible = starT > 0.005;
    if (starGroup.visible) {
      const starScale = starT * (reducedMotion ? 1 : 1 + Math.sin(elapsed * 2.2) * 0.04);
      starGroup.scale.setScalar(Math.max(0.001, starScale));
      const starGlow = Math.max(lw, starT * 0.85);
      starMat.emissiveIntensity = 0.7 + starGlow * (reducedMotion ? 1.2 : 1.15 + Math.sin(elapsed * 2.8) * 0.25);
      starHaloMat.opacity = starT * (0.45 + starGlow * 0.42) * (reducedMotion ? 1 : 0.9 + Math.sin(elapsed * 2.1) * 0.1);
      const hs = 1.25 + starGlow * 0.45;
      starHalo.scale.set(hs, hs, 1);
      if (!reducedMotion) {
        starMesh.rotation.y = Math.sin(elapsed * 0.65) * 0.28;
      }
    }

    // 5. Lights illuminate in a wave from bottom to top, then twinkle completely independently
    for (let i = 0; i < bulbs.length; i++) {
      const b = bulbs[i];
      const bulbThreshold = b.heightNorm * 0.86;
      const waveOn = THREE.MathUtils.smoothstep(lw, bulbThreshold, bulbThreshold + 0.16);
      if (waveOn <= 0.005) {
        b.mesh.visible = false;
        continue;
      }
      b.mesh.visible = true;

      let twinkle = 0.86;
      if (!reducedMotion) {
        // Multi-harmonic independent twinkle including soft off/dim troughs
        const s1 = Math.sin(elapsed * b.freqA + b.phaseA);
        const s2 = Math.sin(elapsed * b.freqB + b.phaseB);
        const combined = (s1 * 0.58 + s2 * 0.42) * 0.5 + 0.5;
        // Larger bulbs breathe calmly, tiny fairy bulbs sparkle more crisply
        twinkle =
          b.sizeClass === 'tiny'
            ? THREE.MathUtils.lerp(0.08, 1.18, Math.pow(combined, 1.65))
            : b.sizeClass === 'medium'
            ? THREE.MathUtils.lerp(0.28, 1.08, combined)
            : THREE.MathUtils.lerp(0.45, 1.05, combined);
      }

      const power = waveOn * twinkle;
      b.material.emissiveIntensity = b.baseIntensity * power;
      const haloMat = b.halo.material as THREE.SpriteMaterial;
      haloMat.opacity = Math.min(1, power * (b.sizeClass === 'tiny' ? 0.72 : 0.85));
      const s = b.baseScale * (0.72 + power * 0.45);
      b.halo.scale.set(s, s, 1);
    }

    // 6. Very slow, regal rotation once tree is grown
    if (!reducedMotion && g > 0.92) {
      smoothRotation += dt * 0.11;
      rotatingTreeGroup.rotation.y = smoothRotation;
    }
  }

  function dispose() {
    for (const d of disposables) {
      d.dispose();
    }
  }

  return { root, update, dispose };
}

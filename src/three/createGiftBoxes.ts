import * as THREE from 'three';
import { GiftItem } from '../data/gifts';
import {
  createBrushedGoldTexture,
  createContactShadowTexture,
  createGlowSpriteTexture,
  createLinenTexture,
  createSatinRibbonTexture,
  createVelvetTexture,
} from './proceduralTextures';

interface GiftMote {
  sprite: THREE.Sprite;
  baseX: number;
  baseZ: number;
  speed: number;
  phase: number;
  maxH: number;
}

export interface GiftBoxRig {
  data: GiftItem;
  root: THREE.Group;
  hitProxy: THREE.Mesh;
  lidGroup: THREE.Group;
  bowGroup: THREE.Group;
  ribbonMat: THREE.MeshPhysicalMaterial;
  coreLightMat: THREE.SpriteMaterial;
  coreSprite: THREE.Sprite;
  beamMat: THREE.MeshBasicMaterial;
  motes: GiftMote[];
  openProgress: number; // 0 closed -> 1 fully opened
  hoverLevel: number;
  baseY: number;
}

export interface GiftCollectionRig {
  root: THREE.Group;
  gifts: GiftBoxRig[];
  hitProxies: THREE.Mesh[];
  update: (
    elapsed: number,
    dt: number,
    selectedGiftId: number | null,
    hoveredGiftId: number | null,
    openedGiftIds: Set<number>,
    revealProgress: number,
    reducedMotion: boolean
  ) => void;
  dispose: () => void;
}

function createBowGroup(
  width: number,
  depth: number,
  ribbonMat: THREE.MeshPhysicalMaterial,
  sealMat: THREE.MeshPhysicalMaterial | null,
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const bow = new THREE.Group();
  const loopScale = Math.min(width, depth) * 0.24;

  const loopGeo = new THREE.TorusGeometry(loopScale, loopScale * 0.22, 12, 24, Math.PI * 1.68);
  disposables.push(loopGeo);

  // 4 sculpted satin loops radiating asymmetrically for authentic luxury bow volume
  const loopAngles = [0.22, Math.PI - 0.22, Math.PI + 0.26, -0.26];
  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(loopGeo, ribbonMat);
    const angle = loopAngles[i];
    loop.position.set(Math.cos(angle) * loopScale * 0.9, loopScale * 0.56, Math.sin(angle) * loopScale * 0.9);
    loop.rotation.order = 'YXZ';
    loop.rotation.y = -angle + Math.PI / 2;
    loop.rotation.x = i < 2 ? 0.58 : 0.72;
    loop.rotation.z = -0.35;
    loop.scale.set(1.12, 0.72, 0.62);
    loop.castShadow = true;
    bow.add(loop);
  }

  // Two smaller upper inner loops
  for (const dir of [-1, 1]) {
    const inner = new THREE.Mesh(loopGeo, ribbonMat);
    inner.position.set(dir * loopScale * 0.36, loopScale * 0.74, 0);
    inner.rotation.y = dir * 0.45;
    inner.rotation.x = 0.28;
    inner.scale.set(0.66, 0.55, 0.58);
    bow.add(inner);
  }

  // Crisp satin knot center
  const knotGeo = new THREE.SphereGeometry(loopScale * 0.36, 14, 12);
  knotGeo.scale(1.15, 0.78, 0.92);
  const knot = new THREE.Mesh(knotGeo, ribbonMat);
  knot.position.y = loopScale * 0.38;
  bow.add(knot);
  disposables.push(knotGeo);

  // Flowing curved ribbon tails draped gracefully off the lid
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * loopScale * 0.2, loopScale * 0.24, loopScale * 0.14),
      new THREE.Vector3(side * loopScale * 0.78, loopScale * 0.08, loopScale * 0.48),
      new THREE.Vector3(side * loopScale * 1.15, -0.02, loopScale * 0.85),
    ]);
    const tailGeo = new THREE.TubeGeometry(curve, 12, loopScale * 0.13, 6, false);
    tailGeo.scale(1, 0.28, 1);
    const tail = new THREE.Mesh(tailGeo, ribbonMat);
    bow.add(tail);
    disposables.push(tailGeo);
  }

  // Optional antique gold wax seal accent on linen / parchment boxes
  if (sealMat) {
    const sealGeo = new THREE.CylinderGeometry(loopScale * 0.34, loopScale * 0.36, 0.036, 18);
    const seal = new THREE.Mesh(sealGeo, sealMat);
    seal.position.set(0, loopScale * 0.1, depth * 0.26);
    bow.add(seal);
    disposables.push(sealGeo);
  }

  return bow;
}

export function createGiftBoxes(items: GiftItem[], anisotropy: number): GiftCollectionRig {
  const root = new THREE.Group();
  const gifts: GiftBoxRig[] = [];
  const hitProxies: THREE.Mesh[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const shadowTex = createContactShadowTexture();
  const glowTex = createGlowSpriteTexture('#FFF3CE', '#F0B14C');
  const moteTex = createGlowSpriteTexture('#FFFFFF', '#FFD985');
  disposables.push(shadowTex, glowTex, moteTex);

  const rimGoldMat = new THREE.MeshPhysicalMaterial({
    color: '#CFA963',
    metalness: 0.9,
    roughness: 0.22,
  });
  disposables.push(rimGoldMat);

  for (let idx = 0; idx < items.length; idx++) {
    const data = items[idx];
    const [w, h, d] = data.dimensions;
    const lidH = data.lidHeight;
    const boxBodyH = h - lidH * 0.45;

    const group = new THREE.Group();
    group.position.set(data.position[0], data.position[1], data.position[2]);
    group.rotation.y = data.rotationY;

    // Grounded contact shadow beneath each box
    const shGeo = new THREE.PlaneGeometry(w * 1.65, d * 1.65);
    const shMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shGeo, shMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.012;
    group.add(shadowPlane);
    disposables.push(shGeo, shMat);

    // Build bespoke wrapping PBR material per gift
    let wrapTex: THREE.CanvasTexture;
    let wrapMat: THREE.MeshPhysicalMaterial;
    if (data.wrapStyle === 'velvet' || data.wrapStyle === 'emerald-velvet') {
      wrapTex = createVelvetTexture(data.wrapColor, anisotropy, idx + 3);
      wrapMat = new THREE.MeshPhysicalMaterial({
        map: wrapTex,
        roughness: 0.82,
        metalness: 0.04,
        sheen: 1.0,
        sheenRoughness: 0.48,
        sheenColor: new THREE.Color(data.wrapColor).offsetHSL(0, 0, 0.22),
      });
    } else if (data.wrapStyle === 'silk-gold') {
      wrapTex = createBrushedGoldTexture(data.wrapColor, anisotropy);
      wrapMat = new THREE.MeshPhysicalMaterial({
        map: wrapTex,
        roughness: 0.28,
        metalness: 0.82,
        clearcoat: 0.35,
        clearcoatRoughness: 0.25,
      });
    } else if (data.wrapStyle === 'burgundy-satin') {
      wrapTex = createVelvetTexture(data.wrapColor, anisotropy, idx + 9);
      wrapMat = new THREE.MeshPhysicalMaterial({
        map: wrapTex,
        roughness: 0.36,
        metalness: 0.28,
        clearcoat: 0.55,
        clearcoatRoughness: 0.28,
      });
    } else {
      wrapTex = createLinenTexture(
        data.wrapColor,
        anisotropy,
        data.wrapStyle === 'parchment' ? '#C7B69B' : '#D9CCB8'
      );
      wrapMat = new THREE.MeshPhysicalMaterial({
        map: wrapTex,
        roughness: 0.72,
        metalness: 0.05,
        clearcoat: 0.08,
      });
    }
    disposables.push(wrapTex, wrapMat);

    // Satin ribbon material
    const ribbonTex = createSatinRibbonTexture(data.ribbonColor, anisotropy);
    const ribbonMat = new THREE.MeshPhysicalMaterial({
      map: ribbonTex,
      roughness: 0.26,
      metalness: data.ribbonMetalness,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2,
      transparent: true,
      opacity: 1,
    });
    disposables.push(ribbonTex, ribbonMat);

    const sealMat = data.sealColor
      ? new THREE.MeshPhysicalMaterial({
          color: data.sealColor,
          metalness: 0.72,
          roughness: 0.26,
          clearcoat: 0.4,
        })
      : null;
    if (sealMat) disposables.push(sealMat);

    // Box base outer body (slightly hollow look with recessed dark-gold chamber on top)
    const bodyGeo = new THREE.BoxGeometry(w, boxBodyH, d);
    const bodyMesh = new THREE.Mesh(bodyGeo, wrapMat);
    bodyMesh.position.y = boxBodyH / 2;
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);
    disposables.push(bodyGeo);

    // Thin decorative gold collar trim hugging top edge of box base
    const trimGeo = new THREE.BoxGeometry(w + 0.014, 0.024, d + 0.014);
    const trimMesh = new THREE.Mesh(trimGeo, rimGoldMat);
    trimMesh.position.y = boxBodyH - 0.01;
    group.add(trimMesh);
    disposables.push(trimGeo);

    // Recessed warm-glow interior cavity cap inside the top of the box base
    const cavityGeo = new THREE.PlaneGeometry(w * 0.88, d * 0.88);
    const cavityMat = new THREE.MeshBasicMaterial({
      color: '#46280B',
    });
    const cavity = new THREE.Mesh(cavityGeo, cavityMat);
    cavity.rotation.x = -Math.PI / 2;
    cavity.position.y = boxBodyH + 0.002;
    group.add(cavity);
    disposables.push(cavityGeo, cavityMat);

    // Vertical cross-ribbons wrapping around the box base
    const rw = Math.min(w, d) * 0.145;
    const ribXGeo = new THREE.BoxGeometry(rw, boxBodyH + 0.004, d + 0.018);
    const ribZGeo = new THREE.BoxGeometry(w + 0.018, boxBodyH + 0.004, rw);
    const ribX = new THREE.Mesh(ribXGeo, ribbonMat);
    ribX.position.y = boxBodyH / 2;
    const ribZ = new THREE.Mesh(ribZGeo, ribbonMat);
    ribZ.position.y = boxBodyH / 2;
    group.add(ribX, ribZ);
    disposables.push(ribXGeo, ribZGeo);

    // Warm golden light core revealed when lid opens
    const coreLightMat = new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const coreSprite = new THREE.Sprite(coreLightMat);
    coreSprite.position.y = boxBodyH + 0.12;
    coreSprite.scale.set(w * 1.45, w * 1.45, 1);
    group.add(coreSprite);
    disposables.push(coreLightMat);

    // Upward soft golden light beam cone inside open box
    const beamGeo = new THREE.CylinderGeometry(w * 0.56, w * 0.34, 1.35, 20, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#FFD98E',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = boxBodyH + 0.65;
    group.add(beam);
    disposables.push(beamGeo, beamMat);

    // Rising golden dust motes when opened
    const motes: GiftMote[] = [];
    for (let m = 0; m < 14; m++) {
      const mMat = new THREE.SpriteMaterial({
        map: moteTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mSprite = new THREE.Sprite(mMat);
      const s = 0.045 + (m % 4) * 0.018;
      mSprite.scale.set(s, s, 1);
      group.add(mSprite);
      disposables.push(mMat);
      motes.push({
        sprite: mSprite,
        baseX: ((m % 5) - 2) * w * 0.14,
        baseZ: ((Math.floor(m / 5) % 3) - 1) * d * 0.16,
        speed: 0.42 + (m % 5) * 0.09,
        phase: (m * 1.37) % 1,
        maxH: 1.05 + (m % 3) * 0.28,
      });
    }

    // Separate articulated LID group (pivoted cleanly around back-top edge for hinge lift)
    const lidGroup = new THREE.Group();
    const lidW = w + 0.05;
    const lidD = d + 0.05;
    lidGroup.position.set(0, boxBodyH, 0);

    const lidGeo = new THREE.BoxGeometry(lidW, lidH, lidD);
    const lidMesh = new THREE.Mesh(lidGeo, wrapMat);
    lidMesh.position.y = lidH * 0.16;
    lidMesh.castShadow = true;
    lidMesh.receiveShadow = true;
    lidGroup.add(lidMesh);
    disposables.push(lidGeo);

    // Inner gold foil lining under the lid
    const lidInnerGeo = new THREE.PlaneGeometry(lidW * 0.9, lidD * 0.9);
    const lidInnerMat = new THREE.MeshBasicMaterial({ color: '#B48844' });
    const lidInner = new THREE.Mesh(lidInnerGeo, lidInnerMat);
    lidInner.rotation.x = Math.PI / 2;
    lidInner.position.y = lidH * 0.16 - lidH / 2 - 0.002;
    lidGroup.add(lidInner);
    disposables.push(lidInnerGeo, lidInnerMat);

    // Cross ribbons on the lid
    const lRibXGeo = new THREE.BoxGeometry(rw, lidH + 0.008, lidD + 0.018);
    const lRibZGeo = new THREE.BoxGeometry(lidW + 0.018, lidH + 0.008, rw);
    const lRibX = new THREE.Mesh(lRibXGeo, ribbonMat);
    lRibX.position.y = lidH * 0.16;
    const lRibZ = new THREE.Mesh(lRibZGeo, ribbonMat);
    lRibZ.position.y = lidH * 0.16;
    lidGroup.add(lRibX, lRibZ);
    disposables.push(lRibXGeo, lRibZGeo);

    // Sculpted multi-loop bow mounted on top of lid
    const bowGroup = createBowGroup(lidW, lidD, ribbonMat, sealMat, disposables);
    bowGroup.position.y = lidH * 0.16 + lidH / 2 + 0.006;
    lidGroup.add(bowGroup);

    group.add(lidGroup);

    // Invisible slightly padded proxy mesh for forgiving mouse & touch raycasting
    const hitGeo = new THREE.BoxGeometry(w * 1.18, h * 1.24, d * 1.18);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitProxy = new THREE.Mesh(hitGeo, hitMat);
    hitProxy.position.y = h * 0.55;
    hitProxy.userData = { giftId: data.id };
    group.add(hitProxy);
    hitProxies.push(hitProxy);
    disposables.push(hitGeo, hitMat);

    root.add(group);

    gifts.push({
      data,
      root: group,
      hitProxy,
      lidGroup,
      bowGroup,
      ribbonMat,
      coreLightMat,
      coreSprite,
      beamMat,
      motes,
      openProgress: 0,
      hoverLevel: 0,
      baseY: data.position[1],
    });
  }

  function update(
    elapsed: number,
    dt: number,
    selectedGiftId: number | null,
    hoveredGiftId: number | null,
    openedGiftIds: Set<number>,
    revealProgress: number,
    reducedMotion: boolean
  ) {
    const rev = THREE.MathUtils.clamp(revealProgress, 0, 1);
    root.visible = rev > 0.01;

    for (let i = 0; i < gifts.length; i++) {
      const g = gifts[i];
      // Every gift box stays completely stationary, grounded flush at y = 0 (no jumping, bouncing, or flying)
      g.root.visible = rev > 0.01;
      g.root.position.set(g.data.position[0], g.baseY, g.data.position[2]);
      g.root.scale.setScalar(1);

      const isSelected = selectedGiftId === g.data.id;
      const isHovered = hoveredGiftId === g.data.id && selectedGiftId === null;
      const wasOpened = openedGiftIds.has(g.data.id);

      const targetOpen = isSelected ? 1 : 0;
      const openRate = reducedMotion ? 18 : isSelected ? 2.0 : 3.0;
      g.openProgress = THREE.MathUtils.damp(g.openProgress, targetOpen, openRate, dt);

      const targetHover = isHovered ? 1 : 0;
      g.hoverLevel = THREE.MathUtils.damp(g.hoverLevel, targetHover, 7.5, dt);

      const o = g.openProgress;
      const [w, h] = g.data.dimensions;
      const boxBodyH = h - g.data.lidHeight * 0.45;

      // Calm fixed resting angle; gentle face-turn only while actively selected to open
      const targetRotY = isSelected ? 0.04 : g.data.rotationY;
      g.root.rotation.y = THREE.MathUtils.damp(g.root.rotation.y, targetRotY, 3.8, dt);

      // Step 1: Loosen ribbon bow gently upward and fade slightly
      const bowLoosen = THREE.MathUtils.smoothstep(o, 0.04, 0.48);
      g.bowGroup.position.y = g.data.lidHeight * 0.16 + g.data.lidHeight / 2 + 0.006 + bowLoosen * 0.3;
      g.bowGroup.scale.set(
        1 + bowLoosen * 0.24,
        1 - bowLoosen * 0.14,
        1 + bowLoosen * 0.24
      );
      g.bowGroup.rotation.y = bowLoosen * 0.32;
      g.ribbonMat.opacity = 1 - bowLoosen * 0.62;

      // Step 2: Lift & tilt lid smoothly backward to reveal warm interior
      const lidLift = THREE.MathUtils.smoothstep(o, 0.24, 0.86);
      g.lidGroup.position.y = boxBodyH + lidLift * 0.62;
      g.lidGroup.position.z = -lidLift * 0.56;
      g.lidGroup.rotation.x = -lidLift * 0.68;

      // Step 3: Warm golden interior glow + calm hover illumination (no bounce or movement)
      const glowLevel = THREE.MathUtils.smoothstep(o, 0.32, 0.92);
      const subtleVisitedShimmer = wasOpened && !isSelected && !reducedMotion
        ? 0.11 + Math.sin(elapsed * 1.4 + i) * 0.04
        : wasOpened && !isSelected
        ? 0.1
        : 0;

      g.coreLightMat.opacity = Math.max(glowLevel * 0.92, subtleVisitedShimmer + g.hoverLevel * 0.22);
      const coreScale = w * (1.2 + glowLevel * 0.85);
      g.coreLightMat.rotation = elapsed * 0.12;
      g.coreSprite.scale.set(coreScale, coreScale, 1);

      g.beamMat.opacity = glowLevel * 0.26;

      for (let m = 0; m < g.motes.length; m++) {
        const mote = g.motes[m];
        const mMat = mote.sprite.material as THREE.SpriteMaterial;
        if (glowLevel < 0.02) {
          mMat.opacity = 0;
          continue;
        }
        const cycle = reducedMotion ? mote.phase : (elapsed * mote.speed + mote.phase) % 1;
        const fade = Math.sin(cycle * Math.PI);
        mote.sprite.position.set(
          mote.baseX + Math.sin(elapsed * 1.3 + m) * 0.07,
          boxBodyH + 0.08 + cycle * mote.maxH,
          mote.baseZ + Math.cos(elapsed * 1.1 + m) * 0.07
        );
        mMat.opacity = glowLevel * fade * 0.85;
      }
    }
  }

  function dispose() {
    for (const d of disposables) {
      d.dispose();
    }
  }

  return { root, gifts, hitProxies, update, dispose };
}

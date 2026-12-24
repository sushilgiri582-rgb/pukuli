import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GIFTS, Language, UI_COPY } from '../data/gifts';
import { TIMELINE_MARKERS } from '../data/scenes';
import { createChristmasTree } from '../three/createChristmasTree';
import { createGiftBoxes } from '../three/createGiftBoxes';
import { createSnowflakeTexture } from '../three/proceduralTextures';

interface ChristmasSceneCanvasProps {
  progressRef: React.MutableRefObject<number>;
  selectedGiftId: number | null;
  openedGiftIds: Set<number>;
  reducedMotion: boolean;
  language: Language;
  onSelectGift: (giftId: number) => void;
}

const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 1.35, -1.2);
const _pointer = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

export function ChristmasSceneCanvas({
  progressRef,
  selectedGiftId,
  openedGiftIds,
  reducedMotion,
  language,
  onSelectGift,
}: ChristmasSceneCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Store latest React state/callbacks in refs so the Three.js loop never tears down
  const stateRef = useRef({
    selectedGiftId,
    openedGiftIds,
    reducedMotion,
    onSelectGift,
  });
  stateRef.current = {
    selectedGiftId,
    openedGiftIds,
    reducedMotion,
    onSelectGift,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL once to cap rendering cost without changing scene content
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('aria-label', 'Interactive 3D Christmas tree and gift collection');
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    // Studio environment map for rich gold/brass/ornament/ribbon PBR reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 120);
    camera.position.set(0, 1.85, 6.2);
    camera.lookAt(_currentLook);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Balanced warm/cool cottage lighting rig
    const hemiLight = new THREE.HemisphereLight('#9DB9D8', '#3F2716', 0.85);
    scene.add(hemiLight);

    // Warm key light from upper front-left matching fireplace/chandelier direction
    const keyLight = new THREE.DirectionalLight('#FFE2BA', 1.65);
    keyLight.position.set(-4.5, 6.8, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -3;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
    }
    scene.add(keyLight);

    // Soft cool rim light coming from tall snowy back window
    const rimLight = new THREE.DirectionalLight('#9FC1EC', 0.9);
    rimLight.position.set(1.5, 4.2, -6.5);
    scene.add(rimLight);

    // Flickering warm hearth point light from stone fireplace on the left
    const hearthLight = new THREE.PointLight('#FFA44A', 12, 16, 1.8);
    hearthLight.position.set(-3.4, 1.25, 0.6);
    scene.add(hearthLight);

    // Subtle warm golden tree bounce light illuminating upper pine boughs & gifts
    const treeGlowLight = new THREE.PointLight('#FFCD75', 0, 10, 1.8);
    treeGlowLight.position.set(0, 1.9, -1.8);
    scene.add(treeGlowLight);

    // Invisible shadow-catcher plane at floor level so 3D tree & gifts cast real grounding shadows on the cottage oak floor
    const floorShadowGeo = new THREE.PlaneGeometry(16, 16);
    const floorShadowMat = new THREE.ShadowMaterial({ opacity: 0.36 });
    const floorShadow = new THREE.Mesh(floorShadowGeo, floorShadowMat);
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.y = 0;
    floorShadow.receiveShadow = true;
    scene.add(floorShadow);

    // --- 1. 3D Deep Space Parallax Starfield (visible 0.00 -> 0.38) ---
    const starCount = 720;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      starPositions[i3] = (Math.random() - 0.5) * 34;
      starPositions[i3 + 1] = (Math.random() - 0.5) * 22;
      starPositions[i3 + 2] = -Math.random() * 48 + 4;
      const warm = Math.random() > 0.62;
      const c = new THREE.Color(warm ? '#FFE9C6' : '#DCEBFF');
      const bright = 0.6 + Math.random() * 0.4;
      starColors[i3] = c.r * bright;
      starColors[i3 + 1] = c.g * bright;
      starColors[i3 + 2] = c.b * bright;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const snowTex = createSnowflakeTexture();
    const starMat = new THREE.PointsMaterial({
      size: 0.14,
      map: snowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // --- 2. 3D Drifting Atmospheric Snowfall (visible 0.34 -> 0.80) ---
    const snowCount = 340;
    const snowPositions = new Float32Array(snowCount * 3);
    const snowSpeeds = new Float32Array(snowCount);
    const snowDrift = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i++) {
      const i3 = i * 3;
      snowPositions[i3] = (Math.random() - 0.5) * 20;
      snowPositions[i3 + 1] = (Math.random() - 0.5) * 14;
      snowPositions[i3 + 2] = -Math.random() * 14 + 5;
      snowSpeeds[i] = 0.42 + Math.random() * 0.78;
      snowDrift[i] = Math.random() * Math.PI * 2;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowMat = new THREE.PointsMaterial({
      size: 0.18,
      map: snowTex,
      color: '#F4F8FF',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const snowPoints = new THREE.Points(snowGeo, snowMat);
    scene.add(snowPoints);

    // --- 2b. 3D Big Bang Cosmic Particle Burst (visible during 0.695 -> 0.825) ---
    const burstCount = 640;
    const burstPositions = new Float32Array(burstCount * 3);
    const burstDirs = new Float32Array(burstCount * 3);
    const burstSpeeds = new Float32Array(burstCount);
    const burstColors = new Float32Array(burstCount * 3);
    for (let i = 0; i < burstCount; i++) {
      const i3 = i * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const dx = Math.sin(phi) * Math.cos(theta);
      const dy = Math.sin(phi) * Math.sin(theta);
      const dz = Math.cos(phi);
      burstDirs[i3] = dx;
      burstDirs[i3 + 1] = dy;
      burstDirs[i3 + 2] = dz * 1.15;
      burstPositions[i3] = dx * 0.2;
      burstPositions[i3 + 1] = dy * 0.2;
      burstPositions[i3 + 2] = -2.2 + dz * 0.2;
      burstSpeeds[i] = 1.8 + Math.random() * 14.5;

      const paletteRoll = Math.random();
      const c = new THREE.Color(
        paletteRoll < 0.45 ? '#FFF5DE' : paletteRoll < 0.82 ? '#E8BE72' : '#B9D4FF'
      );
      burstColors[i3] = c.r;
      burstColors[i3 + 1] = c.g;
      burstColors[i3 + 2] = c.b;
    }
    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPositions, 3));
    burstGeo.setAttribute('color', new THREE.BufferAttribute(burstColors, 3));
    const burstMat = new THREE.PointsMaterial({
      size: 0.22,
      map: snowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const burstPoints = new THREE.Points(burstGeo, burstMat);
    burstPoints.visible = false;
    scene.add(burstPoints);

    // --- 3. Composite Growing 3D Christmas Tree ---
    const treeRig = createChristmasTree(maxAniso);
    treeRig.root.position.set(0, 0, -2.65);
    scene.add(treeRig.root);

    // --- 4. Five Distinct Stationary Luxury 3D Gift Boxes ---
    const giftsRig = createGiftBoxes(GIFTS, maxAniso);
    giftsRig.root.position.set(0, 0, 0.25);
    scene.add(giftsRig.root);

    // Interaction / Raycasting state
    let hoveredGiftId: number | null = null;
    let lastMoveCheck = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      _pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickGift = (clientX: number, clientY: number): number | null => {
      const p = progressRef.current;
      if (p < TIMELINE_MARKERS.bigBangEnd) return null;
      updatePointer(clientX, clientY);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(giftsRig.hitProxies, false);
      if (hits.length > 0) {
        return Number(hits[0].object.userData.giftId) || null;
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (stateRef.current.selectedGiftId !== null) {
        if (hoveredGiftId !== null) {
          hoveredGiftId = null;
          canvas.style.cursor = 'default';
        }
        return;
      }
      const now = performance.now();
      if (now - lastMoveCheck < 45) return;
      lastMoveCheck = now;
      const picked = pickGift(e.clientX, e.clientY);
      hoveredGiftId = picked;
      canvas.style.cursor = picked !== null ? 'pointer' : 'default';
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (stateRef.current.selectedGiftId !== null) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (dx * dx + dy * dy > 100) return; // ignore drags/scroll gestures
      const picked = pickGift(e.clientX, e.clientY);
      if (picked !== null) {
        stateRef.current.onSelectGift(picked);
      }
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('resize', onResize);

    // Pre-warm shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Software WebGL safe pacing helper
    let frameId = 0;
    let disposed = false;
    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const clock = new THREE.Clock();
    let elapsed = 0;

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;

      const p = progressRef.current;
      const { selectedGiftId: selId, openedGiftIds: opened, reducedMotion: rm } = stateRef.current;

      // 1. Update Space Starfield (0.0 -> 0.36)
      const starIn = THREE.MathUtils.smoothstep(p, 0.0, 0.08);
      const starOut = 1 - THREE.MathUtils.smoothstep(p, 0.28, 0.42);
      const starAlpha = starIn * starOut;
      starField.visible = starAlpha > 0.01;
      if (starField.visible) {
        starMat.opacity = starAlpha * 0.72;
        if (!rm) {
          starField.rotation.z = elapsed * 0.012;
          const posAttr = starGeo.getAttribute('position') as THREE.BufferAttribute;
          for (let i = 0; i < starCount; i++) {
            let z = posAttr.getZ(i) + dt * (1.2 + p * 4.5);
            if (z > 6) z -= 52;
            posAttr.setZ(i, z);
          }
          posAttr.needsUpdate = true;
        }
      }

      // 2. Update Drifting 3D Snowfall (0.34 -> 0.80)
      const snowIn = THREE.MathUtils.smoothstep(p, 0.36, 0.5);
      const snowOut = 1 - THREE.MathUtils.smoothstep(p, 0.72, 0.82);
      const snowAlpha = snowIn * snowOut;
      snowPoints.visible = snowAlpha > 0.01;
      if (snowPoints.visible) {
        snowMat.opacity = snowAlpha * 0.78;
        if (!rm) {
          const sPos = snowGeo.getAttribute('position') as THREE.BufferAttribute;
          for (let i = 0; i < snowCount; i++) {
            const x = sPos.getX(i) + Math.sin(elapsed * 0.7 + snowDrift[i]) * dt * 0.22;
            let y = sPos.getY(i) - dt * snowSpeeds[i] * 1.15;
            if (y < -7) y = 7;
            sPos.setX(i, x);
            sPos.setY(i, y);
          }
          sPos.needsUpdate = true;
        }
      }

      // 2b. Update 3D Big Bang Cosmic Burst (0.695 -> 0.825)
      const { bigBangConvergeStart, bigBangBurstPeak, bigBangEnd } = TIMELINE_MARKERS;
      if (p >= bigBangConvergeStart && p <= bigBangEnd + 0.03) {
        burstPoints.visible = true;
        const convergeT = THREE.MathUtils.smoothstep(p, bigBangConvergeStart, bigBangBurstPeak);
        const expandT = THREE.MathUtils.smoothstep(p, bigBangBurstPeak, bigBangEnd + 0.025);
        const burstAlpha =
          THREE.MathUtils.smoothstep(p, bigBangConvergeStart, bigBangConvergeStart + 0.025) *
          (1 - THREE.MathUtils.smoothstep(bigBangBurstPeak + 0.02, bigBangEnd + 0.02, p));
        burstMat.opacity = burstAlpha * 0.92;
        const bPos = burstGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < burstCount; i++) {
          const i3 = i * 3;
          // Draw particles inward toward singularity center, then blast them outward past camera
          const radius =
            p < bigBangBurstPeak
              ? THREE.MathUtils.lerp(burstSpeeds[i] * 0.42, 0.04, Math.pow(convergeT, 1.8))
              : Math.pow(expandT, 0.78) * burstSpeeds[i] * 1.45;
          bPos.setXYZ(
            i,
            burstDirs[i3] * radius,
            burstDirs[i3 + 1] * radius,
            -2.1 + burstDirs[i3 + 2] * radius * (p < bigBangBurstPeak ? 0.6 : 1.15)
          );
        }
        bPos.needsUpdate = true;
        burstPoints.rotation.z = rm ? 0 : expandT * 0.25;
      } else {
        burstPoints.visible = false;
      }

      // 3. Cottage Interior visibility & dynamic lighting
      const insideAlpha = THREE.MathUtils.smoothstep(p, 0.745, 0.80);
      const treeGrowth = THREE.MathUtils.clamp(
        (p - TIMELINE_MARKERS.treeGrowStart) /
          (TIMELINE_MARKERS.treeGrowEnd - TIMELINE_MARKERS.treeGrowStart),
        0,
        1
      );
      const treeLightWave = THREE.MathUtils.clamp(
        (p - TIMELINE_MARKERS.treeLightStart) /
          (TIMELINE_MARKERS.treeLightEnd - TIMELINE_MARKERS.treeLightStart),
        0,
        1
      );
      const giftReveal = THREE.MathUtils.clamp(
        (p - TIMELINE_MARKERS.giftsRevealStart) /
          (TIMELINE_MARKERS.giftsRevealEnd - TIMELINE_MARKERS.giftsRevealStart),
        0,
        1
      );

      // Flickering fireplace light
      const hearthFlicker = rm
        ? 1
        : 0.9 + Math.sin(elapsed * 5.2) * 0.08 + Math.sin(elapsed * 11.7) * 0.04;
      hearthLight.intensity = insideAlpha * 14 * hearthFlicker;
      treeGlowLight.intensity = insideAlpha * treeLightWave * 9.5;
      keyLight.intensity = insideAlpha * 1.8;
      rimLight.intensity = insideAlpha * 0.98;
      hemiLight.intensity = insideAlpha * 0.85;

      // Tree remains calmly anchored behind the five stationary luxury gifts
      treeRig.root.visible = insideAlpha > 0.02 && treeGrowth > 0.002;
      treeRig.root.position.set(0, 0, -2.75);
      treeRig.root.scale.setScalar(0.84);
      treeGlowLight.position.z = -2.2;
      treeRig.update(treeGrowth, treeLightWave, elapsed, dt, rm);

      // Update the five distinct stationary luxury 3D gift boxes
      giftsRig.update(elapsed, dt, selId, hoveredGiftId, opened, giftReveal, rm);

      // Responsive camera framing so mobile portrait fits all 5 gifts + hero title cleanly
      const aspect = camera.aspect;
      const mobilePullback = aspect < 0.9 ? (0.9 - aspect) * 7.8 : aspect < 1.25 ? (1.25 - aspect) * 3.1 : 0;
      const giftScaleFactor = aspect < 0.72 ? 0.72 : aspect < 1.0 ? 0.85 : 1.0;
      giftsRig.root.scale.setScalar(giftScaleFactor);

      // Smooth cinematic camera choreography keeping generous upper room for MERRY CHRISTMAS / SWOSTIKA
      if (selId !== null) {
        const chosen = GIFTS.find((g) => g.id === selId);
        if (chosen) {
          const gx = chosen.position[0] * giftScaleFactor;
          const gz = chosen.position[2] * giftScaleFactor + giftsRig.root.position.z;
          const gh = chosen.dimensions[1] * giftScaleFactor;
          const focusDist = aspect < 0.8 ? 3.25 : 2.6;
          _camTargetPos.set(gx * 0.9, gh + 1.15, gz + focusDist);
          _camTargetLook.set(gx, gh * 0.6, gz);
        }
      } else {
        const gentleSwayX = rm ? 0 : Math.sin(elapsed * 0.2) * 0.09;
        const gentleSwayY = rm ? 0 : Math.cos(elapsed * 0.17) * 0.03;
        _camTargetPos.set(
          gentleSwayX,
          2.28 + mobilePullback * 0.14 + gentleSwayY,
          5.95 + mobilePullback
        );
        _camTargetLook.set(0, 1.05, -0.5);
      }

      const camDamp = rm ? 16 : selId !== null ? 3.1 : 2.8;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, camDamp, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, camDamp, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, camDamp, dt);
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _camTargetLook.x, camDamp, dt);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _camTargetLook.y, camDamp, dt);
      _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _camTargetLook.z, camDamp, dt);
      camera.lookAt(_currentLook);

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('resize', onResize);
      treeRig.dispose();
      giftsRig.dispose();
      starGeo.dispose();
      starMat.dispose();
      snowGeo.dispose();
      snowMat.dispose();
      burstGeo.dispose();
      burstMat.dispose();
      snowTex.dispose();
      floorShadowGeo.dispose();
      floorShadowMat.dispose();
      envRT.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [progressRef]);

  if (webglUnavailable) {
    return (
      <div className="fixed inset-0 z-10 flex items-center justify-center pointer-events-none">
        <p className="text-sm text-[#F5EFE6]/75 bg-[#0A0705]/70 px-4 py-2 rounded">
          {UI_COPY.webglFallback[language]}
        </p>
      </div>
    );
  }

  return <div ref={mountRef} className="fixed inset-0 z-10" />;
}

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { TIMELINE_MARKERS } from '../data/scenes';
import { createSnowflakeTexture } from '../three/proceduralTextures';

interface ChristmasSceneCanvasProps {
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

function createSpiralGalaxyPoints(
  count: number,
  radius: number,
  colorCoreHex: string,
  colorArmHex: string,
  spriteTex: THREE.CanvasTexture
): THREE.Points {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const core = new THREE.Color(colorCoreHex);
  const arm = new THREE.Color(colorArmHex);
  const temp = new THREE.Color();

  const branches = 3;
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const r = Math.pow(Math.random(), 1.45) * radius;
    const branchAngle = ((i % branches) / branches) * Math.PI * 2;
    const spinAngle = r * 1.15;
    const spread = (1 - r / radius) * 0.65 + 0.25;
    const randomX = (Math.random() - 0.5) * spread * Math.pow(r / radius + 0.2, 0.7) * 1.6;
    const randomY = (Math.random() - 0.5) * spread * 0.62;
    const randomZ = (Math.random() - 0.5) * spread * Math.pow(r / radius + 0.2, 0.7) * 1.6;

    positions[i3] = Math.cos(branchAngle + spinAngle) * r + randomX;
    positions[i3 + 1] = randomY;
    positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * r + randomZ;

    temp.copy(core).lerp(arm, Math.min(1, r / radius));
    const bright = 0.75 + Math.random() * 0.25;
    colors[i3] = temp.r * bright;
    colors[i3 + 1] = temp.g * bright;
    colors[i3 + 2] = temp.b * bright;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.22,
    map: spriteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return new THREE.Points(geo, mat);
}

/**
 * Pure WebGL cosmic effects canvas:
 * - Intro parallax starfield
 * - Atmospheric 3D snowfall across clouds/village/cottage exterior
 * - Two colliding 3D spiral galaxies (golden-amber & deep sapphire)
 * - Massive 1,150-particle Big Bang supernova burst
 * - First-person hyper-flight streaming warp stars into the newly born universe
 *
 * Automatically pauses drawing once the visitor reaches the calm photorealistic cottage & vertical gift gallery.
 */
export function ChristmasSceneCanvas({
  progressRef,
  reducedMotion,
}: ChristmasSceneCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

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
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 160);
    camera.position.set(0, 1.1, 6.2);
    camera.lookAt(0, 1.1, -2);

    const snowTex = createSnowflakeTexture();

    // 1. Intro Parallax Starfield
    const starCount = 680;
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

    // 2. Atmospheric 3D Snowfall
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

    // 3. Two Colliding 3D Spiral Galaxies
    const galaxyLeft = createSpiralGalaxyPoints(460, 4.6, '#FFF7E4', '#E6A84C', snowTex);
    galaxyLeft.rotation.set(0.65, 0.2, 0.45);
    galaxyLeft.visible = false;
    scene.add(galaxyLeft);

    const galaxyRight = createSpiralGalaxyPoints(460, 4.6, '#F2F7FF', '#4D8CFF', snowTex);
    galaxyRight.rotation.set(-0.55, -0.25, -0.38);
    galaxyRight.visible = false;
    scene.add(galaxyRight);

    // 4. Massive 1,150-Particle 3D Big Bang Burst
    const burstCount = 1150;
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
      burstDirs[i3 + 2] = dz * 1.35;
      burstSpeeds[i] = 2.4 + Math.pow(Math.random(), 0.7) * 20;
      const roll = Math.random();
      const c = new THREE.Color(
        roll < 0.28
          ? '#FFF8EB'
          : roll < 0.54
          ? '#F4BD63'
          : roll < 0.78
          ? '#FF8A38'
          : '#64A4FF'
      );
      burstColors[i3] = c.r;
      burstColors[i3 + 1] = c.g;
      burstColors[i3 + 2] = c.b;
    }
    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPositions, 3));
    burstGeo.setAttribute('color', new THREE.BufferAttribute(burstColors, 3));
    const burstMat = new THREE.PointsMaterial({
      size: 0.25,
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

    // 5. First-Person High-Speed Warp Flight Stars
    const warpCount = 820;
    const warpPositions = new Float32Array(warpCount * 3);
    const warpColors = new Float32Array(warpCount * 3);
    const warpSpeeds = new Float32Array(warpCount);
    for (let i = 0; i < warpCount; i++) {
      const i3 = i * 3;
      const angle = Math.random() * Math.PI * 2;
      const rad = 1.4 + Math.pow(Math.random(), 0.65) * 16;
      warpPositions[i3] = Math.cos(angle) * rad;
      warpPositions[i3 + 1] = Math.sin(angle) * rad * 0.78;
      warpPositions[i3 + 2] = -Math.random() * 88 + 6;
      warpSpeeds[i] = 16 + Math.random() * 28;
      const roll = Math.random();
      const c = new THREE.Color(roll < 0.45 ? '#FFF6E3' : roll < 0.78 ? '#9AC6FF' : '#F3C06E');
      warpColors[i3] = c.r;
      warpColors[i3 + 1] = c.g;
      warpColors[i3 + 2] = c.b;
    }
    const warpGeo = new THREE.BufferGeometry();
    warpGeo.setAttribute('position', new THREE.BufferAttribute(warpPositions, 3));
    warpGeo.setAttribute('color', new THREE.BufferAttribute(warpColors, 3));
    const warpMat = new THREE.PointsMaterial({
      size: 0.24,
      map: snowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const warpPoints = new THREE.Points(warpGeo, warpMat);
    warpPoints.visible = false;
    scene.add(warpPoints);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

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
    let clearedAfterArrival = false;

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;

      const p = progressRef.current;
      const rm = reducedMotionRef.current;
      const {
        collisionStart,
        collisionImpact,
        bigBangPeak,
        bigBangEnd,
        flightStart,
        flightEnd,
        interiorFadeStart,
        interiorFadeEnd,
      } = TIMELINE_MARKERS;

      // Once safely inside the photorealistic cottage & gift gallery, clear once and skip heavy rendering
      if (p > interiorFadeEnd + 0.015) {
        if (!clearedAfterArrival) {
          clearedAfterArrival = true;
          starField.visible = false;
          snowPoints.visible = false;
          galaxyLeft.visible = false;
          galaxyRight.visible = false;
          burstPoints.visible = false;
          warpPoints.visible = false;
          renderer.clear();
        }
        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
        return;
      }
      clearedAfterArrival = false;

      // 1. Intro Starfield
      const starIn = THREE.MathUtils.smoothstep(p, 0.0, 0.05);
      const starOut = 1 - THREE.MathUtils.smoothstep(p, 0.24, 0.32);
      const starAlpha = starIn * starOut;
      starField.visible = starAlpha > 0.01;
      if (starField.visible) {
        starMat.opacity = starAlpha * 0.72;
        if (!rm) {
          starField.rotation.z = elapsed * 0.012;
          const posAttr = starGeo.getAttribute('position') as THREE.BufferAttribute;
          for (let i = 0; i < starCount; i++) {
            let z = posAttr.getZ(i) + dt * (1.4 + p * 4.5);
            if (z > 6) z -= 52;
            posAttr.setZ(i, z);
          }
          posAttr.needsUpdate = true;
        }
      }

      // 2. Intro Snowfall
      const snowIn = THREE.MathUtils.smoothstep(p, 0.25, 0.34);
      const snowOut = 1 - THREE.MathUtils.smoothstep(p, 0.45, 0.515);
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

      // 3. Two Colliding 3D Spiral Galaxies
      if (p >= collisionStart - 0.01 && p <= bigBangPeak + 0.03) {
        const approachT = THREE.MathUtils.smoothstep(p, collisionStart, collisionImpact);
        const accel = Math.pow(approachT, 1.55);
        const galAlpha =
          THREE.MathUtils.smoothstep(p, collisionStart, collisionStart + 0.03) *
          (1 - THREE.MathUtils.smoothstep(collisionImpact, bigBangPeak + 0.025, p));
        galaxyLeft.visible = galAlpha > 0.01;
        galaxyRight.visible = galAlpha > 0.01;

        const sepX = THREE.MathUtils.lerp(7.6, 0.0, accel);
        galaxyLeft.position.set(-sepX, 1.1, -4.5 + accel * 1.8);
        galaxyRight.position.set(sepX, 1.1, -4.5 + accel * 1.8);
        if (!rm) {
          galaxyLeft.rotation.y += dt * (0.45 + accel * 1.6);
          galaxyRight.rotation.y -= dt * (0.45 + accel * 1.6);
        }
        (galaxyLeft.material as THREE.PointsMaterial).opacity = galAlpha * 0.94;
        (galaxyRight.material as THREE.PointsMaterial).opacity = galAlpha * 0.94;
      } else {
        galaxyLeft.visible = false;
        galaxyRight.visible = false;
      }

      // 4. Massive Big Bang Supernova Burst
      if (p >= collisionImpact - 0.015 && p <= bigBangEnd + 0.04) {
        burstPoints.visible = true;
        const expandT = THREE.MathUtils.smoothstep(p, collisionImpact, bigBangEnd + 0.035);
        const burstAlpha =
          THREE.MathUtils.smoothstep(p, collisionImpact - 0.012, bigBangPeak + 0.005) *
          (1 - THREE.MathUtils.smoothstep(bigBangPeak + 0.03, bigBangEnd + 0.035, p));
        burstMat.opacity = burstAlpha * 0.96;

        const bPos = burstGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < burstCount; i++) {
          const i3 = i * 3;
          const r = Math.pow(expandT, 0.72) * burstSpeeds[i] * 1.4;
          bPos.setXYZ(i, burstDirs[i3] * r, 1.1 + burstDirs[i3 + 1] * r, -2.4 + burstDirs[i3 + 2] * r);
        }
        bPos.needsUpdate = true;
        burstPoints.rotation.z = rm ? 0 : expandT * 0.35;
      } else {
        burstPoints.visible = false;
      }

      // 5. High-Speed Hyper-Flight Warp Stars
      if (p >= flightStart - 0.02 && p <= interiorFadeEnd) {
        warpPoints.visible = true;
        const flightT = THREE.MathUtils.clamp((p - flightStart) / (flightEnd - flightStart), 0, 1);
        const speedCurve = Math.sin(flightT * Math.PI);
        const warpAlpha =
          THREE.MathUtils.smoothstep(p, flightStart, flightStart + 0.03) *
          (1 - THREE.MathUtils.smoothstep(interiorFadeStart, interiorFadeEnd, p));
        warpMat.opacity = warpAlpha * 0.92;

        const wPos = warpGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < warpCount; i++) {
          let z = wPos.getZ(i) + dt * warpSpeeds[i] * (rm ? 0.3 : 0.45 + speedCurve * 1.35);
          if (z > 10) z -= 94;
          wPos.setZ(i, z);
        }
        wPos.needsUpdate = true;
        warpPoints.rotation.z = rm ? 0 : elapsed * 0.14;
      } else {
        warpPoints.visible = false;
      }

      let targetFov = 38;
      let targetRoll = 0;
      if (p >= flightStart && p <= interiorFadeEnd && !rm) {
        const ft = THREE.MathUtils.clamp((p - flightStart) / (flightEnd - flightStart), 0, 1);
        const warpBell = Math.sin(ft * Math.PI);
        targetFov = 38 + warpBell * 26;
        targetRoll = Math.sin(ft * Math.PI * 2) * 0.055;
      }
      const newFov = THREE.MathUtils.damp(camera.fov, targetFov, 4.5, dt);
      if (Math.abs(newFov - camera.fov) > 0.02) {
        camera.fov = newFov;
        camera.updateProjectionMatrix();
      }
      camera.rotation.z = THREE.MathUtils.damp(camera.rotation.z, targetRoll, 4.0, dt);

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      starGeo.dispose();
      starMat.dispose();
      snowGeo.dispose();
      snowMat.dispose();
      galaxyLeft.geometry.dispose();
      (galaxyLeft.material as THREE.Material).dispose();
      galaxyRight.geometry.dispose();
      (galaxyRight.material as THREE.Material).dispose();
      burstGeo.dispose();
      burstMat.dispose();
      warpGeo.dispose();
      warpMat.dispose();
      snowTex.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [progressRef]);

  return <div ref={mountRef} className="fixed inset-0 z-[7] pointer-events-none" />;
}

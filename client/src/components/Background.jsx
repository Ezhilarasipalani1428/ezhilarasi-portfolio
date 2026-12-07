import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from 'framer-motion';

/**
 * Ambient depth layer: a sparse field of points arranged in a slowly turning
 * helix, plus one faint orbit ring. Deliberately low-contrast — it should be
 * felt, not stared at.
 */
export default function Background() {
  const hostRef = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      host.style.display = 'none';
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(host.clientWidth, host.clientHeight);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, host.clientWidth / host.clientHeight, 1, 2000);
    camera.position.set(0, 0, 640);

    const group = new THREE.Group();
    scene.add(group);

    // helix of points
    const COUNT = 720;
    const positions = new Float32Array(COUNT * 3);
    const radius = 430;
    for (let i = 0; i < COUNT; i += 1) {
      const t = i / COUNT;
      const angle = t * Math.PI * 6.2;
      const spread = 1 + Math.sin(t * Math.PI) * 0.16;
      positions[i * 3] = Math.cos(angle) * radius * spread * 1.45;
      positions[i * 3 + 1] = (t - 0.5) * 620;
      positions[i * 3 + 2] = Math.sin(angle) * radius * spread - 220;
    }
    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pointsMat = new THREE.PointsMaterial({
      color: 0x3c2318,
      size: 2.1,
      transparent: true,
      opacity: 0.24,
      sizeAttenuation: true,
      depthWrite: false,
    });
    group.add(new THREE.Points(pointsGeo, pointsMat));

    // one faint orbit ellipse
    const ringGeo = new THREE.BufferGeometry();
    const ringPoints = [];
    for (let i = 0; i <= 240; i += 1) {
      const a = (i / 240) * Math.PI * 2;
      ringPoints.push(new THREE.Vector3(Math.cos(a) * 1100, Math.sin(a) * 1100, -420));
    }
    ringGeo.setFromPoints(ringPoints);
    const ringMat = new THREE.LineBasicMaterial({ color: 0x2a1810, transparent: true, opacity: 0.13 });
    group.add(new THREE.LineLoop(ringGeo, ringMat));

    const pointer = { x: 0, y: 0 };
    const onPointer = (event) => {
      pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const onResize = () => {
      if (!host.clientWidth) return;
      renderer.setSize(host.clientWidth, host.clientHeight);
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    let visible = true;
    const onVisibility = () => {
      visible = document.visibilityState === 'visible';
    };
    document.addEventListener('visibilitychange', onVisibility);

    let frame;
    let elapsed = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!visible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!reduce) elapsed += dt;
      group.rotation.y = elapsed * 0.055 + pointer.x * 0.12;
      group.rotation.x = pointer.y * 0.06 - 0.08;
      group.position.x = pointer.x * -18;
      group.position.y = pointer.y * -12;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      pointsGeo.dispose();
      pointsMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [reduce]);

  return <div className="canvas-layer" ref={hostRef} aria-hidden="true" />;
}

"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function TerviqEmblemFallback() {
  return (
    <svg
      viewBox="-110 -115 220 220"
      className="h-full w-full drop-shadow-[0_12px_28px_rgba(23,102,213,0.45)]"
      aria-hidden="true"
    >
      {/* Top bar */}
      <polygon points="-98,-92 68,-92 98,-62 -68,-62" fill="#111318" stroke="#334155" strokeWidth="2" />
      {/* Left stem */}
      <polygon points="-98,-50 -7,-50 -7,105 -37,75 -37,-20 -98,-20" fill="#111318" stroke="#334155" strokeWidth="2" />
      {/* Right electric-blue stem */}
      <polygon points="7,-50 98,-50 68,-20 37,-20 37,75 7,105" fill="#1766D5" />
    </svg>
  );
}

function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b1220);

  const keyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 5),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }),
  );
  keyPanel.position.set(4, 5, 5);
  keyPanel.lookAt(0, 0, 0);
  envScene.add(keyPanel);

  const bluePanel = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 5),
    new THREE.MeshBasicMaterial({ color: 0x2563eb, side: THREE.DoubleSide }),
  );
  bluePanel.position.set(-5, 2, 4);
  bluePanel.lookAt(0, 0, 0);
  envScene.add(bluePanel);

  const rimPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 4),
    new THREE.MeshBasicMaterial({ color: 0x93c5fd, side: THREE.DoubleSide }),
  );
  rimPanel.position.set(0, 4, -6);
  rimPanel.lookAt(0, 0, 0);
  envScene.add(rimPanel);

  const renderTarget = pmremGenerator.fromScene(envScene, 0.04);
  keyPanel.geometry.dispose();
  (keyPanel.material as THREE.Material).dispose();
  bluePanel.geometry.dispose();
  (bluePanel.material as THREE.Material).dispose();
  rimPanel.geometry.dispose();
  (rimPanel.material as THREE.Material).dispose();
  pmremGenerator.dispose();

  return renderTarget.texture;
}

function buildTerviqLogoGroup(): {
  group: THREE.Group;
  geometries: THREE.BufferGeometry[];
  blackMaterial: THREE.MeshPhysicalMaterial;
  blueMaterial: THREE.MeshPhysicalMaterial;
} {
  const group = new THREE.Group();

  // Exact 3-part geometry matching public/brand/terviq-logo.png
  const topBarShape = new THREE.Shape();
  topBarShape.moveTo(-0.98, 0.62);
  topBarShape.lineTo(0.68, 0.62);
  topBarShape.lineTo(0.98, 0.92);
  topBarShape.lineTo(-0.68, 0.92);
  topBarShape.closePath();

  const leftStemShape = new THREE.Shape();
  leftStemShape.moveTo(-0.98, 0.50);
  leftStemShape.lineTo(-0.98, 0.20);
  leftStemShape.lineTo(-0.37, 0.20);
  leftStemShape.lineTo(-0.37, -0.75);
  leftStemShape.lineTo(-0.07, -1.05);
  leftStemShape.lineTo(-0.07, 0.50);
  leftStemShape.closePath();

  const rightStemShape = new THREE.Shape();
  rightStemShape.moveTo(0.07, 0.50);
  rightStemShape.lineTo(0.07, -1.05);
  rightStemShape.lineTo(0.37, -0.75);
  rightStemShape.lineTo(0.37, 0.20);
  rightStemShape.lineTo(0.68, 0.20);
  rightStemShape.lineTo(0.98, 0.50);
  rightStemShape.closePath();

  const depth = 0.26;
  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.042,
    bevelSize: 0.032,
    bevelSegments: 4,
    curveSegments: 8,
  };

  const topGeo = new THREE.ExtrudeGeometry(topBarShape, extrudeSettings);
  const leftGeo = new THREE.ExtrudeGeometry(leftStemShape, extrudeSettings);
  const rightGeo = new THREE.ExtrudeGeometry(rightStemShape, extrudeSettings);

  for (const geo of [topGeo, leftGeo, rightGeo]) {
    geo.translate(0, 0.06, -depth / 2);
    geo.computeVertexNormals();
  }

  const blackMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x161b24,
    metalness: 0.86,
    roughness: 0.24,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.55,
  });

  const blueMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x1766d5,
    metalness: 0.52,
    roughness: 0.2,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    emissive: new THREE.Color(0x0d47a1),
    emissiveIntensity: 0.35,
    envMapIntensity: 1.4,
  });

  const topMesh = new THREE.Mesh(topGeo, blackMaterial);
  const leftMesh = new THREE.Mesh(leftGeo, blackMaterial);
  const rightMesh = new THREE.Mesh(rightGeo, blueMaterial);

  group.add(topMesh, leftMesh, rightMesh);

  return {
    group,
    geometries: [topGeo, leftGeo, rightGeo],
    blackMaterial,
    blueMaterial,
  };
}

export function HeroLogo3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const testCanvas = document.createElement("canvas");
    const hasWebGL = Boolean(
      testCanvas.getContext("webgl2") || testCanvas.getContext("webgl"),
    );
    if (!hasWebGL) {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTexture = createStudioEnvironment(renderer);
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
    camera.position.set(0, 0, 6.4);

    const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.55);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(3.5, 4.5, 5);

    const fillLight = new THREE.DirectionalLight(0x60a5fa, 1.35);
    fillLight.position.set(-4, -1.5, 3.5);

    const rimLight = new THREE.DirectionalLight(0x3b82f6, 2.3);
    rimLight.position.set(-2.5, 3.5, -4);

    const glowLight = new THREE.PointLight(0x1766d5, 2.2, 8, 1.5);
    glowLight.position.set(0.4, -0.2, 1.8);

    scene.add(ambientLight, keyLight, fillLight, rimLight, glowLight);

    const { group, geometries, blackMaterial, blueMaterial } = buildTerviqLogoGroup();
    scene.add(group);

    const updateSize = () => {
      const width = container.clientWidth || 240;
      const height = container.clientHeight || 240;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = reducedMotionQuery.matches;
    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    };
    reducedMotionQuery.addEventListener("change", handleMotionChange);

    let pointerX = 0;
    let pointerY = 0;
    let isInteracting = false;
    let currentHover = 0;
    let baseYaw = -0.18;
    let currentTiltX = 0;
    let currentTiltY = 0;
    let currentParallaxX = 0;
    let currentParallaxY = 0;

    const updatePointerFromEvent = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
      pointerX = Math.max(-1, Math.min(1, nx));
      pointerY = Math.max(-1, Math.min(1, ny));
    };

    const onPointerEnter = (e: PointerEvent) => {
      isInteracting = true;
      updatePointerFromEvent(e.clientX, e.clientY);
    };
    const onPointerMove = (e: PointerEvent) => {
      isInteracting = true;
      updatePointerFromEvent(e.clientX, e.clientY);
    };
    const onPointerDown = (e: PointerEvent) => {
      isInteracting = true;
      updatePointerFromEvent(e.clientX, e.clientY);
    };
    const onPointerLeave = () => {
      isInteracting = false;
      pointerX = 0;
      pointerY = 0;
    };

    container.addEventListener("pointerenter", onPointerEnter);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointerup", onPointerLeave);
    container.addEventListener("pointercancel", onPointerLeave);
    container.addEventListener("pointerleave", onPointerLeave);

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden || !isVisible) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const damp = 1 - Math.exp(-6 * dt);

      if (prefersReducedMotion) {
        group.rotation.set(0.06, -0.22, 0);
        group.position.set(0, 0, 0);
        group.scale.setScalar(0.92);
        renderer.render(scene, camera);
        return;
      }

      elapsed += dt;
      baseYaw += dt * 0.36;

      const targetHover = isInteracting ? 1 : 0;
      currentHover += (targetHover - currentHover) * damp;

      const targetTiltX = isInteracting ? pointerY * 0.26 : 0.06;
      const targetTiltY = isInteracting ? pointerX * 0.4 : 0;
      const targetParallaxX = isInteracting ? pointerX * 0.1 : 0;
      const targetParallaxY = isInteracting ? -pointerY * 0.07 : 0;

      currentTiltX += (targetTiltX - currentTiltX) * damp;
      currentTiltY += (targetTiltY - currentTiltY) * damp;
      currentParallaxX += (targetParallaxX - currentParallaxX) * damp;
      currentParallaxY += (targetParallaxY - currentParallaxY) * damp;

      const floatY = Math.sin(elapsed * 1.4) * 0.055;

      group.rotation.x = currentTiltX;
      group.rotation.y = baseYaw + currentTiltY;
      group.position.x = currentParallaxX;
      group.position.y = floatY + currentParallaxY;
      group.scale.setScalar(0.92 + currentHover * 0.05);

      blueMaterial.emissiveIntensity = 0.35 + currentHover * 0.65;
      glowLight.intensity = 2.2 + currentHover * 2.8;

      renderer.render(scene, camera);
    };

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      reducedMotionQuery.removeEventListener("change", handleMotionChange);

      container.removeEventListener("pointerenter", onPointerEnter);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointerup", onPointerLeave);
      container.removeEventListener("pointercancel", onPointerLeave);
      container.removeEventListener("pointerleave", onPointerLeave);

      for (const geo of geometries) {
        geo.dispose();
      }
      blackMaterial.dispose();
      blueMaterial.dispose();
      envTexture.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative z-10 h-full w-full touch-none select-none cursor-grab active:cursor-grabbing"
    >
      {webglFailed ? <TerviqEmblemFallback /> : null}
    </div>
  );
}

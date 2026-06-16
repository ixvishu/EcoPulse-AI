'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Globe, Trophy, ShieldAlert, Sparkles } from 'lucide-react';

export default function GlobeVisualization() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [stats, setStats] = useState({
    globalSaved: '14,829,380',
    communitySaved: '42,910',
    userSaved: '185',
  });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Get container dimensions
    let width = container.clientWidth;
    let height = 320;

    // Create scene, camera, and renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 250;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Create Globe geometry
    const globeRadius = 60;
    const geometry = new THREE.SphereGeometry(globeRadius, 32, 32);

    // Wireframe material for modern SaaS aesthetic
    const material = new THREE.MeshBasicMaterial({
      color: 0x10b981, // Emerald green
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const globe = new THREE.Mesh(geometry, material);
    scene.add(globe);

    // Inner globe core glow
    const coreGeo = new THREE.SphereGeometry(globeRadius * 0.98, 16, 16);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x064e3b, // Deep green
      transparent: true,
      opacity: 0.2,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    scene.add(core);

    // Add glowing carbon hotspots (lat/long mapped to 3D Cartesian coordinates)
    const hotspots = [
      { lat: 40.7128, lon: -74.006, label: 'New York (-12,400t)' },
      { lat: 51.5074, lon: -0.1278, label: 'London (-8,900t)' },
      { lat: 35.6762, lon: 139.6503, label: 'Tokyo (-15,200t)' },
      { lat: -33.8688, lon: 151.2093, label: 'Sydney (-5,100t)' },
      { lat: 22.3193, lon: 114.1694, label: 'Hong Kong (-7,600t)' },
      { lat: -23.5505, lon: -46.6333, label: 'Sao Paulo (-6,200t)' },
    ];

    const hotspotGroup = new THREE.Group();
    const hotspotGeometry = new THREE.SphereGeometry(2.5, 8, 8);
    const hotspotMaterial = new THREE.MeshBasicMaterial({
      color: 0xf43f5e, // Rose red pulse
      transparent: true,
      opacity: 0.8,
    });

    const activeHotspots: THREE.Mesh[] = [];

    // Helper: Latitude & Longitude to 3D Sphere Vector
    const convertCoords = (lat: number, lon: number, radius: number) => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lon + 180) * (Math.PI / 180);

      const x = -(radius * Math.sin(phi) * Math.sin(theta));
      const y = radius * Math.cos(phi);
      const z = radius * Math.sin(phi) * Math.cos(theta);

      return new THREE.Vector3(x, y, z);
    };

    hotspots.forEach((spot) => {
      const position = convertCoords(spot.lat, spot.lon, globeRadius);
      const spotMesh = new THREE.Mesh(hotspotGeometry, hotspotMaterial.clone());
      spotMesh.position.copy(position);
      hotspotGroup.add(spotMesh);
      activeHotspots.push(spotMesh);
    });

    scene.add(hotspotGroup);

    // Star particle background (representing carbon offsets floating in space)
    const starsGeo = new THREE.BufferGeometry();
    const starsCount = 150;
    const starPositions = new Float32Array(starsCount * 3);

    for (let i = 0; i < starsCount * 3; i += 3) {
      // Random coordinates around the globe
      const r = globeRadius * (1.2 + Math.random() * 1.5);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      starPositions[i] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i + 2] = r * Math.cos(phi);
    }

    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({
      color: 0x34d399,
      size: 1.5,
      transparent: true,
      opacity: 0.6,
    });
    const starField = new THREE.Points(starsGeo, starMaterial);
    scene.add(starField);

    // Mouse drag interaction state
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const handleMouseDown = () => {
      isDragging = true;
    };

    const handleMouseMove = (e: MouseEvent) => {
      const deltaMove = {
        x: e.offsetX - previousMousePosition.x,
        y: e.offsetY - previousMousePosition.y,
      };

      if (isDragging) {
        globe.rotation.y += deltaMove.x * 0.005;
        globe.rotation.x += deltaMove.y * 0.005;
        hotspotGroup.rotation.y += deltaMove.x * 0.005;
        hotspotGroup.rotation.x += deltaMove.y * 0.005;
      }

      previousMousePosition = {
        x: e.offsetX,
        y: e.offsetY,
      };
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    // Add mouse listeners to renderer canvas
    const domCanvas = renderer.domElement;
    domCanvas.addEventListener('mousedown', handleMouseDown);
    domCanvas.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    // Auto resize callback
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      renderer.setSize(w, height);
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let clock = 0;
    const animate = () => {
      clock += 0.01;
      animationId = requestAnimationFrame(animate);

      // Spin globe gently if not dragging
      if (!isDragging) {
        globe.rotation.y += 0.002;
        hotspotGroup.rotation.y += 0.002;
        starField.rotation.y -= 0.0005;
      }

      // Pulsate hotspots
      activeHotspots.forEach((spot, index) => {
        const scaleVal = 1 + Math.sin(clock * 5 + index) * 0.35;
        spot.scale.set(scaleVal, scaleVal, scaleVal);
        // Fade pulse
        const mat = spot.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.5 + Math.sin(clock * 5 + index) * 0.3;
      });

      renderer.render(scene, camera);
    };

    let animationId = requestAnimationFrame(animate);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      domCanvas.removeEventListener('mousedown', handleMouseDown);
      domCanvas.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      cancelAnimationFrame(animationId);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div className="glass-panel rounded-3xl p-6 relative overflow-hidden border border-emerald-500/15">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-emerald-400" />
          <h4 className="font-outfit font-bold text-lg text-emerald-100">Global Impact Ecosystem</h4>
        </div>
        <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/15 px-2.5 py-1 rounded-full border border-emerald-500/25">
          <Sparkles className="h-3.5 w-3.5 text-emerald-400" /> Live Data
        </span>
      </div>

      <p className="text-sm text-emerald-300/60 mb-4">
        Click and drag the globe to inspect real-time ecological offset hubs. Carbon points show total emissions mitigated by EcoPulse campaigns.
      </p>

      {/* The 3D Render Area */}
      <div
        ref={mountRef}
        className="w-full flex justify-center items-center relative cursor-grab active:cursor-grabbing bg-emerald-950/20 rounded-2xl overflow-hidden border border-emerald-500/5 mb-6"
        style={{ height: '320px' }}
      >
        {/* Globe Overlay Labels */}
        <div className="absolute top-3 left-3 bg-emerald-950/60 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-emerald-500/10 text-[10px] text-emerald-300 font-mono">
          GL-08-GRID NODE // EN-EMERALD
        </div>
      </div>

      {/* Numerical Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-emerald-950/45 p-3 rounded-xl border border-emerald-500/10 text-center">
          <p className="text-[10px] uppercase font-bold text-emerald-300/60 tracking-wider">EcoPulse Global</p>
          <p className="text-base font-extrabold font-outfit text-emerald-400 mt-1">{stats.globalSaved} kg</p>
          <p className="text-[9px] text-emerald-500 font-medium mt-0.5">CO₂ Offset</p>
        </div>
        <div className="bg-emerald-950/45 p-3 rounded-xl border border-emerald-500/10 text-center">
          <p className="text-[10px] uppercase font-bold text-emerald-300/60 tracking-wider">Your Community</p>
          <p className="text-base font-extrabold font-outfit text-emerald-400 mt-1">{stats.communitySaved} kg</p>
          <p className="text-[9px] text-emerald-500 font-medium mt-0.5">Active Saved</p>
        </div>
        <div className="bg-emerald-950/45 p-3 rounded-xl border border-emerald-500/10 text-center">
          <p className="text-[10px] uppercase font-bold text-emerald-300/60 tracking-wider">Personal Contribution</p>
          <p className="text-base font-extrabold font-outfit text-yellow-400 mt-1">{stats.userSaved} kg</p>
          <p className="text-[9px] text-emerald-500 font-medium mt-0.5">Points Equivalent</p>
        </div>
      </div>
    </div>
  );
}

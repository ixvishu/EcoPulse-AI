'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Globe, Trophy, ShieldAlert, Sparkles, Terminal, Activity, Layers } from 'lucide-react';

interface Hotspot {
  lat: number;
  lon: number;
  label: string;
}

export default function GlobeVisualization() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeLayer, setActiveLayer] = useState<'offsets' | 'co2' | 'renewables'>('offsets');
  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([
    'SYSTEM INITIALIZATION ACTIVE...',
    'CONNECTING TO GREEN-GRID TELEMETRY...',
  ]);

  // Keep references to Three.js objects to mutate them on layer change
  const globeMaterialRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const coreMaterialRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const starMaterialRef = useRef<THREE.PointsMaterial | null>(null);
  const hotspotGroupRef = useRef<THREE.Group | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

  // Stats mapped to layers
  const statsMap = {
    offsets: {
      title: 'Active Reforestation Hubs',
      color: 'text-emerald-400 border-emerald-500/20',
      global: '14,829,380 kg',
      subtext: 'Carbon offset retired',
    },
    co2: {
      title: 'High CO₂ Density Warnings',
      color: 'text-red-400 border-red-500/20',
      global: '418.3 ppm',
      subtext: 'Global average CO₂ weight',
    },
    renewables: {
      title: 'Clean Energy Grid Nodes',
      color: 'text-cyan-400 border-cyan-500/20',
      global: '3,890.5 GWh',
      subtext: 'Renewable current offset',
    }
  };

  // Coordinates data mapped to layers
  const layerData = {
    offsets: {
      globeColor: 0x10b981, // Emerald green
      coreColor: 0x064e3b, // Deep green
      starColor: 0x34d399, // Greenish stars
      hotspots: [
        { lat: -18.7669, lon: 46.8691, label: 'Madagascar (-4.1M kg)' },
        { lat: -3.4653, lon: -62.2159, label: 'Amazon Basin (-6.8M kg)' },
        { lat: 1.3521, lon: 103.8198, label: 'Singapore (-1.2M kg)' },
        { lat: 40.7128, lon: -74.006, label: 'New York (-1.4M kg)' },
        { lat: -33.8688, lon: 151.2093, label: 'Sydney (-0.9M kg)' },
      ]
    },
    co2: {
      globeColor: 0xf43f5e, // Rose warning
      coreColor: 0x7f1d1d, // Deep blood red
      starColor: 0xfecdd3, // Soft pink stars
      hotspots: [
        { lat: 39.9042, lon: 116.4074, label: 'Beijing (+182.4 ppm)' },
        { lat: 28.6139, lon: 77.209, label: 'Delhi (+195.1 ppm)' },
        { lat: 34.0522, lon: -118.2437, label: 'Los Angeles (+142.8 ppm)' },
        { lat: 55.7558, lon: 37.6173, label: 'Moscow (+110.5 ppm)' },
        { lat: 24.7136, lon: 46.6753, label: 'Riyadh (+165.2 ppm)' },
      ]
    },
    renewables: {
      globeColor: 0x06b6d4, // Cyan
      coreColor: 0x083344, // Deep cyan
      starColor: 0xa5f3fc, // Pale cyan stars
      hotspots: [
        { lat: 30.9009, lon: 5.8691, label: 'Noor Solar (+580MW)' },
        { lat: 40.2469, lon: 96.9589, label: 'Gansu Wind (+7.9GW)' },
        { lat: 26.2163, lon: 72.8465, label: 'Bhadla Solar (+2.2GW)' },
        { lat: 53.8427, lon: 1.9427, label: 'Hornsea Wind (+1.2GW)' },
        { lat: 37.7749, lon: -122.4194, label: 'California Solar (+2.5GW)' },
      ]
    }
  };

  // Add random telemetry logger ticks
  useEffect(() => {
    const interval = setInterval(() => {
      const activeData = layerData[activeLayer];
      const randomSpot = activeData.hotspots[Math.floor(Math.random() * activeData.hotspots.length)];
      const logMsg = `[TELEMETRY] ${activeLayer.toUpperCase()} // PINGING LAT: ${randomSpot.lat.toFixed(4)} LON: ${randomSpot.lon.toFixed(4)} // STATUS: ECO-OK`;
      
      setTelemetryLogs(prev => [logMsg, ...prev.slice(0, 5)]);
    }, 4500);

    return () => clearInterval(interval);
  }, [activeLayer]);

  // Main Three.js builder loop
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = container.clientWidth;
    let height = 280;

    // Create scene, camera, and renderer
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 210;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Create Globe geometry
    const globeRadius = 55;
    const geometry = new THREE.SphereGeometry(globeRadius, 32, 32);

    // Initial Material Config
    const initialConfig = layerData[activeLayer];

    const globeMaterial = new THREE.MeshBasicMaterial({
      color: initialConfig.globeColor,
      wireframe: true,
      transparent: true,
      opacity: 0.20,
    });
    globeMaterialRef.current = globeMaterial;

    const globe = new THREE.Mesh(geometry, globeMaterial);
    scene.add(globe);

    // Inner globe core
    const coreGeo = new THREE.SphereGeometry(globeRadius * 0.98, 16, 16);
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: initialConfig.coreColor,
      transparent: true,
      opacity: 0.15,
    });
    coreMaterialRef.current = coreMaterial;

    const core = new THREE.Mesh(coreGeo, coreMaterial);
    scene.add(core);

    // Hotspots Group
    const hotspotGroup = new THREE.Group();
    hotspotGroupRef.current = hotspotGroup;
    scene.add(hotspotGroup);

    // Helper: Latitude & Longitude to 3D Cartesian Coordinate
    const convertCoords = (lat: number, lon: number, radius: number) => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lon + 180) * (Math.PI / 180);

      const x = -(radius * Math.sin(phi) * Math.sin(theta));
      const y = radius * Math.cos(phi);
      const z = radius * Math.sin(phi) * Math.cos(theta);

      return new THREE.Vector3(x, y, z);
    };

    // Draw hotspots
    const rebuildHotspots = (config: typeof layerData.offsets) => {
      // Clear old hotspots
      while (hotspotGroup.children.length > 0) {
        hotspotGroup.remove(hotspotGroup.children[0]);
      }

      const hotspotGeometry = new THREE.SphereGeometry(2.0, 8, 8);
      const hotspotMaterial = new THREE.MeshBasicMaterial({
        color: config.globeColor,
        transparent: true,
        opacity: 0.85,
      });

      config.hotspots.forEach((spot) => {
        const position = convertCoords(spot.lat, spot.lon, globeRadius);
        const spotMesh = new THREE.Mesh(hotspotGeometry, hotspotMaterial.clone());
        spotMesh.position.copy(position);
        
        // Add coordinates metadata to mesh
        spotMesh.userData = { label: spot.label };
        hotspotGroup.add(spotMesh);
      });
    };

    rebuildHotspots(initialConfig);

    // Stars particle background
    const starsGeo = new THREE.BufferGeometry();
    const starsCount = 120;
    const starPositions = new Float32Array(starsCount * 3);

    for (let i = 0; i < starsCount * 3; i += 3) {
      const r = globeRadius * (1.1 + Math.random() * 1.3);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      starPositions[i] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i + 2] = r * Math.cos(phi);
    }

    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    
    const starMaterial = new THREE.PointsMaterial({
      color: initialConfig.starColor,
      size: 1.2,
      transparent: true,
      opacity: 0.5,
    });
    starMaterialRef.current = starMaterial;

    const starField = new THREE.Points(starsGeo, starMaterial);
    scene.add(starField);

    // Drag interaction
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

      previousMousePosition = { x: e.offsetX, y: e.offsetY };
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        globe.rotation.y -= 0.08;
        hotspotGroup.rotation.y -= 0.08;
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        globe.rotation.y += 0.08;
        hotspotGroup.rotation.y += 0.08;
        e.preventDefault();
      } else if (e.key === 'ArrowUp') {
        globe.rotation.x -= 0.08;
        hotspotGroup.rotation.x -= 0.08;
        e.preventDefault();
      } else if (e.key === 'ArrowDown') {
        globe.rotation.x += 0.08;
        hotspotGroup.rotation.x += 0.08;
        e.preventDefault();
      }
    };

    const domCanvas = renderer.domElement;
    domCanvas.addEventListener('mousedown', handleMouseDown);
    domCanvas.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    container.addEventListener('keydown', handleKeyDown);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      renderer.setSize(w, height);
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', handleResize);

    // Loop
    let clock = 0;
    let animationId = 0;

    const animate = () => {
      clock += 0.012;
      animationId = requestAnimationFrame(animate);

      if (!isDragging) {
        globe.rotation.y += 0.0015;
        hotspotGroup.rotation.y += 0.0015;
        starField.rotation.y -= 0.0004;
      }

      // Pulse hotspots
      hotspotGroup.children.forEach((spotMesh: any, index) => {
        const scaleVal = 1 + Math.sin(clock * 4.5 + index) * 0.3;
        spotMesh.scale.set(scaleVal, scaleVal, scaleVal);
        
        const mat = spotMesh.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.55 + Math.sin(clock * 4.5 + index) * 0.35;
      });

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      domCanvas.removeEventListener('mousedown', handleMouseDown);
      domCanvas.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      container.removeEventListener('keydown', handleKeyDown);
      cancelAnimationFrame(animationId);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Mutate Three.js colors on activeLayer changes without reconstructing scene
  useEffect(() => {
    const config = layerData[activeLayer];

    // Trigger visual logging
    const stamp = new Date().toLocaleTimeString();
    setTelemetryLogs(prev => [
      `[SYS] SWITCHED LAYER TO ${activeLayer.toUpperCase()} // CONFIG_OK`,
      `[SYS] RECONFIGURED GL-MESH MAT COLOR TO #${config.globeColor.toString(16)}`,
      ...prev.slice(0, 4)
    ]);

    // Mutate colors
    if (globeMaterialRef.current) {
      globeMaterialRef.current.color.setHex(config.globeColor);
    }
    if (coreMaterialRef.current) {
      coreMaterialRef.current.color.setHex(config.coreColor);
    }
    if (starMaterialRef.current) {
      starMaterialRef.current.color.setHex(config.starColor);
    }

    // Mutate hotspots
    const hotspotGroup = hotspotGroupRef.current;
    if (hotspotGroup) {
      while (hotspotGroup.children.length > 0) {
        hotspotGroup.remove(hotspotGroup.children[0]);
      }

      const hotspotGeometry = new THREE.SphereGeometry(2.2, 8, 8);
      const hotspotMaterial = new THREE.MeshBasicMaterial({
        color: config.globeColor,
        transparent: true,
        opacity: 0.9,
      });

      config.hotspots.forEach((spot) => {
        const phi = (90 - spot.lat) * (Math.PI / 180);
        const theta = (spot.lon + 180) * (Math.PI / 180);
        const radius = 55;

        const x = -(radius * Math.sin(phi) * Math.sin(theta));
        const y = radius * Math.cos(phi);
        const z = radius * Math.sin(phi) * Math.cos(theta);

        const spotMesh = new THREE.Mesh(hotspotGeometry, hotspotMaterial.clone());
        spotMesh.position.set(x, y, z);
        hotspotGroup.add(spotMesh);
      });
    }

  }, [activeLayer]);

  const activeStats = statsMap[activeLayer];

  return (
    <div className="glass-panel rounded-3xl p-6 relative overflow-hidden border border-emerald-500/15">
      
      {/* Top Title Section */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-emerald-400" />
          <h4 className="font-outfit font-bold text-lg text-emerald-100">Scientific Climate Console</h4>
        </div>
        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/15 px-2.5 py-1 rounded-full border border-emerald-500/25">
          3D WebGL Active
        </span>
      </div>

      <p className="text-sm text-emerald-300/60 mb-5 leading-relaxed font-light">
        Interact with the multi-layer research console. Switch layers to inspect real-time satellite metrics and carbon coordinates.
      </p>

      {/* Control Switches row */}
      <div className="grid grid-cols-3 gap-2.5 mb-5">
        {[
          { id: 'offsets', label: 'Offsets Hub', color: 'hover:border-emerald-500/35 border-emerald-500/10' },
          { id: 'co2', label: 'CO₂ Warnings', color: 'hover:border-rose-500/35 border-rose-500/10' },
          { id: 'renewables', label: 'Clean Grid', color: 'hover:border-cyan-500/35 border-cyan-500/10' },
        ].map((btn) => (
          <button
            key={btn.id}
            onClick={() => setActiveLayer(btn.id as any)}
            aria-label={`Switch scientific layer to ${btn.label}`}
            className={`py-2 rounded-xl text-[10px] font-bold tracking-wide transition-all border flex items-center justify-center gap-1.5 cursor-pointer ${
              activeLayer === btn.id
                ? btn.id === 'offsets'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : btn.id === 'co2'
                    ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                    : 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                : `bg-emerald-950/45 text-foreground/60 ${btn.color}`
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {btn.label}
          </button>
        ))}
      </div>

      {/* Center 3D Globe Viewer */}
      <div
        ref={mountRef}
        role="img"
        tabIndex={0}
        aria-label="Interactive 3D Earth Globe showing active carbon hotspots. Use drag or Arrow Keys to rotate the globe."
        className="w-full flex justify-center items-center relative cursor-grab active:cursor-grabbing bg-emerald-950/20 rounded-2xl overflow-hidden border border-emerald-500/5 mb-5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
        style={{ height: '280px' }}
      >
        <div className="absolute top-3 left-3 bg-emerald-950/60 backdrop-blur-sm px-2 py-0.5 rounded text-[8px] font-mono text-emerald-400/80 border border-emerald-500/15">
          GRID LAYER // {activeLayer.toUpperCase()}
        </div>

        {/* Floating coordinates highlights */}
        <div className="absolute bottom-3 right-3 text-right bg-emerald-950/70 backdrop-blur-sm p-2 rounded-xl border border-emerald-500/10 max-w-[140px] text-[8px] text-emerald-300/80 font-mono space-y-1">
          <p className="font-bold border-b border-emerald-500/10 pb-0.5 uppercase">{activeStats.title}</p>
          <div className="space-y-0.5 text-foreground/50">
            {layerData[activeLayer].hotspots.slice(0, 2).map((spot, i) => (
              <p key={i} className="truncate">{spot.label}</p>
            ))}
          </div>
        </div>
      </div>

      {/* Telemetry Log Terminal Ticker */}
      <div className="bg-[#022c22]/10 border border-emerald-500/10 rounded-2xl p-4 mb-4 font-mono text-[9px] text-emerald-400/80 space-y-1.5 relative overflow-hidden">
        <div className="absolute top-2 right-2 text-emerald-500/30">
          <Terminal className="h-4.5 w-4.5" />
        </div>
        <p className="text-[10px] font-bold text-emerald-300/60 uppercase tracking-widest flex items-center gap-1">
          <Activity className="h-3 w-3 text-emerald-400 animate-pulse" /> LIVE TELEMETRY OUTPUT
        </p>
        <div className="space-y-1 max-h-[60px] overflow-y-auto divide-y divide-emerald-500/5">
          {telemetryLogs.map((log, i) => (
            <p key={i} className="pt-1.5 truncate text-emerald-300/70">{log}</p>
          ))}
        </div>
      </div>

      {/* Key Metric cards */}
      <div className={`border rounded-2xl p-4 text-center transition-all bg-emerald-950/45 ${activeStats.color}`}>
        <p className="text-[10px] uppercase font-bold text-emerald-300/50 tracking-wider">
          {activeStats.title} Metrics
        </p>
        <p className="text-xl font-extrabold font-outfit text-foreground mt-0.5">{activeStats.global}</p>
        <p className="text-[10px] text-emerald-500 font-medium">{activeStats.subtext}</p>
      </div>

    </div>
  );
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArrowLeft, Check, Grid, Moon, RotateCcw, Sun, Sparkles } from 'lucide-react';
import {
  formatInr,
  getScooterById,
  SCOOTER_MODELS,
  SHARED_ACCESSORIES,
} from '../../data/scooters';
import { useReducedMotion, useSectionVisible, useTouchDevice } from '../../lib/visibility';
import { computeConfigTotals, useCart } from '../../store/cartStore';
import {
  applyColourToRig,
  buildProceduralScooter,
  BuiltScooterRig,
} from '../../three/scooterGeometry';
import { LIGHTING_PRESETS, LightingExperienceMode } from '../../three/showroomLights';
import { AnimatedHeadline, AnimatedParagraph, OdometerNumber } from '../ui/AnimatedTypography';
import { AtherButton } from '../ui/AtherButton';
import { ColourComparisonSheet } from './ColourComparisonSheet';

const SLOT_POSITIONS: [number, number, number][] = [
  [-5.2, 0, -1.6],
  [-3.1, 0, -0.4],
  [-1.0, 0, 0.4],
  [1.0, 0, 0.4],
  [3.1, 0, -0.4],
  [5.2, 0, -1.6],
];

const OVERVIEW_CAM_POS = new THREE.Vector3(0, 3.3, 9.4);
const OVERVIEW_TARGET = new THREE.Vector3(0, 0.65, -0.2);
const FOCUS_CAM_POS = new THREE.Vector3(2.15, 1.45, 2.75);
const FOCUS_TARGET = new THREE.Vector3(0, 0.58, 0);

const _tmpColor = new THREE.Color();

export const ShowroomConfigurator: React.FC = () => {
  const [sectionRef, isVisible] = useSectionVisible<HTMLElement>(false);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const touch = useTouchDevice();

  const {
    activeScooterId,
    setActiveScooterId,
    editDraft,
    clearEditingCartItem,
    addOrUpdateConfiguration,
    openCart,
    openTestRide,
  } = useCart();

  const [lightingMode, setLightingMode] = useState<LightingExperienceMode>('studio');
  const [variantId, setVariantId] = useState<string>('');
  const [batteryId, setBatteryId] = useState<string>('');
  const [colourId, setColourId] = useState<string>('');
  const [accessoryIds, setAccessoryIds] = useState<string[]>([]);
  const [showColourSheet, setShowColourSheet] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const selectedModel = useMemo(
    () => (activeScooterId ? getScooterById(activeScooterId) : null),
    [activeScooterId]
  );

  // Sync valid defaults or editDraft when a scooter is opened
  useEffect(() => {
    if (!selectedModel) return;

    if (editDraft && editDraft.modelId === selectedModel.id) {
      setVariantId(editDraft.variantId);
      setBatteryId(editDraft.batteryId);
      setColourId(editDraft.colourId);
      setAccessoryIds(editDraft.accessoryIds);
      setLightingMode('studio');
      return;
    }

    const defVariant = selectedModel.variants[0];
    setVariantId(defVariant.id);
    setBatteryId(defVariant.availableBatteryIds[0]);
    setColourId(defVariant.availableColourIds[0]);
    setAccessoryIds([]);
    setLightingMode('studio');
  }, [selectedModel, editDraft]);

  // Enforce valid battery & colour whenever variant changes
  const activeVariant = useMemo(() => {
    if (!selectedModel) return null;
    return selectedModel.variants.find((v) => v.id === variantId) ?? selectedModel.variants[0];
  }, [selectedModel, variantId]);

  useEffect(() => {
    if (!activeVariant) return;
    if (!activeVariant.availableBatteryIds.includes(batteryId)) {
      setBatteryId(activeVariant.availableBatteryIds[0]);
    }
    if (!activeVariant.availableColourIds.includes(colourId)) {
      setColourId(activeVariant.availableColourIds[0]);
    }
  }, [activeVariant, batteryId, colourId]);

  const compatibleAccessories = useMemo(() => {
    if (!selectedModel) return [];
    return SHARED_ACCESSORIES.filter((a) => a.compatibleModels.includes(selectedModel.id));
  }, [selectedModel]);

  const pricing = useMemo(() => {
    if (!selectedModel) return null;
    return computeConfigTotals({
      modelId: selectedModel.id,
      variantId: activeVariant?.id ?? selectedModel.variants[0].id,
      batteryId: batteryId || selectedModel.batteryOptions[0].id,
      colourId: colourId || selectedModel.colours[0].id,
      accessoryIds,
    });
  }, [selectedModel, activeVariant, batteryId, colourId, accessoryIds]);

  // Mutable refs for Three.js loop without re-initializing WebGL
  const stateRef = useRef({
    activeScooterId: activeScooterId,
    lightingMode: lightingMode,
    isVisible: isVisible,
    colourId: colourId,
    userDragging: false,
    needsCameraTransition: false,
  });

  stateRef.current.activeScooterId = activeScooterId;
  stateRef.current.lightingMode = lightingMode;
  stateRef.current.isVisible = isVisible;
  stateRef.current.colourId = colourId;

  const rigsRef = useRef<Map<string, BuiltScooterRig>>(new Map());
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraTransitionRef = useRef(false);

  // Trigger smooth camera glide whenever selection changes
  useEffect(() => {
    cameraTransitionRef.current = true;
    if (controlsRef.current) {
      controlsRef.current.enableRotate = Boolean(activeScooterId);
      controlsRef.current.enableZoom = Boolean(activeScooterId);
    }
  }, [activeScooterId]);

  // Update 3D paint colour smoothly whenever colourId changes
  useEffect(() => {
    if (!selectedModel) return;
    const rig = rigsRef.current.get(selectedModel.id);
    const colour = selectedModel.colours.find((c) => c.id === colourId);
    if (rig && colour) {
      applyColourToRig(rig, colour);
    }
  }, [selectedModel, colourId]);

  // Mount Three.js Showroom once
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    let isSoftwareGl = false;

    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) {
        isSoftwareGl = true;
      } else {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      }

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 640;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(LIGHTING_PRESETS.studio.bgHex);
    scene.fog = new THREE.FogExp2(LIGHTING_PRESETS.studio.fogHex, 0.032);

    // Procedural Studio Environment Map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.copy(OVERVIEW_CAM_POS);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 6.5;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.enableRotate = false;
    controls.enableZoom = false;
    controls.target.copy(OVERVIEW_TARGET);
    controlsRef.current = controls;

    controls.addEventListener('start', () => {
      cameraTransitionRef.current = false;
    });

    // 3-Point Studio Rig
    const hemiLight = new THREE.HemisphereLight(
      LIGHTING_PRESETS.studio.hemiSky,
      LIGHTING_PRESETS.studio.hemiGround,
      LIGHTING_PRESETS.studio.hemiIntensity
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(
      LIGHTING_PRESETS.studio.keyColor,
      LIGHTING_PRESETS.studio.keyIntensity
    );
    keyLight.position.set(...LIGHTING_PRESETS.studio.keyPosition);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(
      LIGHTING_PRESETS.studio.rimColor,
      LIGHTING_PRESETS.studio.rimIntensity
    );
    rimLight.position.set(-4, 4.5, -5.5);
    scene.add(rimLight);

    // Glossy Architectural Floor with custom GLSL subtle electric grid lines
    const floorMat = new THREE.MeshStandardMaterial({
      color: LIGHTING_PRESETS.studio.floorHex,
      roughness: LIGHTING_PRESETS.studio.floorRoughness,
      metalness: 0.45,
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(28, 64), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Architectural Illuminated Wall Panels & Ceiling Light Strips
    const stripMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(LIGHTING_PRESETS.studio.stripEmissiveHex),
      emissiveIntensity: LIGHTING_PRESETS.studio.stripIntensity,
      roughness: 0.2,
    });

    for (let i = -3; i <= 3; i++) {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 5.4, 0.24),
        new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.5, metalness: 0.4 })
      );
      pillar.position.set(i * 2.5, 2.7, -4.6);
      scene.add(pillar);

      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 4.6, 0.04), stripMat);
      strip.position.set(i * 2.5, 2.5, -4.46);
      scene.add(strip);
    }

    // Ceiling linear strips
    for (let i = -1; i <= 1; i++) {
      const ceilingBar = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.05, 0.14), stripMat);
      ceilingBar.position.set(0, 4.8, i * 2.2 - 0.8);
      scene.add(ceilingBar);
    }

    // Soft Ambient Particles (InstancedMesh / Points)
    const particleCount = 110;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 14;
      pPositions[i * 3 + 1] = Math.random() * 4.2 + 0.3;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 9;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        color: 0xb5e61d,
        size: 0.038,
        transparent: true,
        opacity: 0.45,
      })
    );
    scene.add(particles);

    // Build all 6 Ather Scooters
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const hitBoxes: THREE.Object3D[] = [];
    const builtMap = new Map<string, BuiltScooterRig>();

    SCOOTER_MODELS.forEach((model, idx) => {
      const rig = buildProceduralScooter(model, maxAniso);
      const slot = SLOT_POSITIONS[idx];
      // Start slightly offset behind for staggered parking entrance
      rig.root.position.set(slot[0], slot[1], slot[2] - (reduced ? 0 : 2.2 + idx * 0.4));
      scene.add(rig.root);
      builtMap.set(model.id, rig);
      hitBoxes.push(rig.hitBox);
    });
    rigsRef.current = builtMap;

    // Pre-warm shaders on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting for clicking a scooter directly in 3D
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 8) return; // ignore drags

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitBoxes, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.scooterId as string | undefined;
        if (hitId) {
          setActiveScooterId(hitId);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };
    window.addEventListener('resize', onResize);

    // Animation Loop
    let frameId = 0;
    let lastTime = performance.now();
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (stateRef.current.isVisible) {
        const activeId = stateRef.current.activeScooterId;
        const preset = LIGHTING_PRESETS[stateRef.current.lightingMode];
        const dampFactor = reduced ? 1 : 1 - Math.exp(-5.5 * dt);

        // Smoothly transition lighting & environment
        _tmpColor.setHex(preset.bgHex);
        (scene.background as THREE.Color).lerp(_tmpColor, dampFactor);
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.lerp(_tmpColor, dampFactor);
        }

        _tmpColor.setHex(preset.keyColor);
        keyLight.color.lerp(_tmpColor, dampFactor);
        keyLight.intensity = THREE.MathUtils.lerp(keyLight.intensity, preset.keyIntensity, dampFactor);
        keyLight.position.lerp(
          new THREE.Vector3(...preset.keyPosition),
          dampFactor
        );

        _tmpColor.setHex(preset.hemiSky);
        hemiLight.color.lerp(_tmpColor, dampFactor);
        _tmpColor.setHex(preset.hemiGround);
        hemiLight.groundColor.lerp(_tmpColor, dampFactor);
        hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, preset.hemiIntensity, dampFactor);

        _tmpColor.setHex(preset.rimColor);
        rimLight.color.lerp(_tmpColor, dampFactor);
        rimLight.intensity = THREE.MathUtils.lerp(rimLight.intensity, preset.rimIntensity, dampFactor);

        _tmpColor.setHex(preset.floorHex);
        floorMat.color.lerp(_tmpColor, dampFactor);
        floorMat.roughness = THREE.MathUtils.lerp(floorMat.roughness, preset.floorRoughness, dampFactor);

        _tmpColor.setHex(preset.stripEmissiveHex);
        stripMat.emissive.lerp(_tmpColor, dampFactor);
        stripMat.emissiveIntensity = THREE.MathUtils.lerp(
          stripMat.emissiveIntensity,
          preset.stripIntensity,
          dampFactor
        );
        renderer.toneMappingExposure = THREE.MathUtils.lerp(
          renderer.toneMappingExposure,
          preset.exposure,
          dampFactor
        );

        // Animate scooters (center selected or park in 6 showroom slots) & smoothly morph paint colour
        SCOOTER_MODELS.forEach((model, idx) => {
          const rig = builtMap.get(model.id);
          if (!rig) return;
          const slot = SLOT_POSITIONS[idx];

          const isSelected = activeId === model.id;
          const someoneSelected = activeId !== null;

          const targetX = isSelected ? 0 : slot[0];
          const targetZ = isSelected ? 0 : someoneSelected ? slot[2] - 4.5 : slot[2];
          const targetScale = someoneSelected && !isSelected ? 0.55 : 1.0;

          rig.root.position.x = THREE.MathUtils.lerp(rig.root.position.x, targetX, dampFactor);
          rig.root.position.z = THREE.MathUtils.lerp(rig.root.position.z, targetZ, dampFactor);
          rig.root.scale.setScalar(THREE.MathUtils.lerp(rig.root.scale.x, targetScale, dampFactor));

          // Subtle showroom turntable rotation when configured (unless user is dragging)
          if (isSelected && !reduced) {
            rig.modelGroup.rotation.y += dt * 0.14;
          } else {
            rig.modelGroup.rotation.y = THREE.MathUtils.lerp(
              rig.modelGroup.rotation.y,
              Math.PI * 0.22 - (idx - 2.5) * 0.08,
              dampFactor
            );
          }

          // ~0.5s smooth factory paint colour transition
          const colorDamp = reduced ? 1 : 1 - Math.exp(-7.5 * dt);
          for (const pm of rig.paintMaterials) {
            pm.color.lerp(rig.targetPrimaryColor, colorDamp);
          }
          for (const sm of rig.secondaryPaintMaterials) {
            sm.color.lerp(rig.targetSecondaryColor, colorDamp);
          }
        });

        // Gentle particle float
        if (!reduced) {
          particles.rotation.y += dt * 0.025;
        }

        // Camera glide between overview and focused configurator
        if (cameraTransitionRef.current) {
          const goalPos = activeId ? FOCUS_CAM_POS : OVERVIEW_CAM_POS;
          const goalTarget = activeId ? FOCUS_TARGET : OVERVIEW_TARGET;
          camera.position.lerp(goalPos, dampFactor);
          controls.target.lerp(goalTarget, dampFactor);
          if (camera.position.distanceTo(goalPos) < 0.03) {
            cameraTransitionRef.current = false;
          }
        }

        controls.update();
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(() => tick(performance.now()));
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reduced, setActiveScooterId]);

  const toggleAccessory = (id: string) => {
    setAccessoryIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveToCart = () => {
    if (!pricing) return;
    addOrUpdateConfiguration({
      modelId: pricing.model.id,
      modelName: pricing.model.name,
      variantId: pricing.variant.id,
      variantName: pricing.variant.name,
      batteryId: pricing.battery.id,
      batteryLabel: pricing.battery.label,
      idcRangeKm: pricing.battery.idcRangeKm,
      trueRangeKm: pricing.battery.trueRangeKm,
      colourId: pricing.colour.id,
      colourName: pricing.colour.name,
      colourHex: pricing.colour.hex,
      accessoryIds: pricing.validAccIds,
      basePriceInr: pricing.model.startingPriceInr,
      variantDeltaInr: pricing.variant.priceDelta,
      batteryDeltaInr: pricing.battery.priceDelta,
      accessoriesTotalInr: pricing.accessoriesTotalInr,
      totalPriceInr: pricing.totalPriceInr,
    });
    openCart();
  };

  const handleResetView = () => {
    cameraTransitionRef.current = true;
  };

  return (
    <section
      id="scooters"
      ref={sectionRef}
      aria-label="Interactive 3D Scooter Showroom and Configurator"
      className="relative bg-[#101113] border-t border-[#F7F7F2]/10 py-16 sm:py-24"
    >
      <div className="ae-container">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#B5E61D] mb-2">
              3D Experience Centre · Six Official Models
            </p>
            <AnimatedHeadline
              as="h2"
              text="EXPLORE YOUR ATHER"
              highlightWords={['ATHER']}
              className="text-4xl sm:text-6xl font-extrabold text-[#F7F7F2]"
            />
            <AnimatedParagraph
              text="Find the electric scooter that fits your lifestyle. Select any model in 3D or below to configure variants, batteries, factory colours, and genuine accessories."
              className="mt-3 text-base text-[#BFC3C7] max-w-2xl"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowColourSheet(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] border border-[#F7F7F2]/18 bg-[#1B1D20] text-xs font-medium text-[#F7F7F2] hover:border-[#B5E61D] hover:text-[#B5E61D] transition-colors cursor-pointer"
            >
              <Grid className="w-4 h-4" />
              <span>Model & Colour Sheet</span>
            </button>

            {selectedModel && (
              <button
                type="button"
                onClick={() => {
                  clearEditingCartItem();
                  setActiveScooterId(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] border border-[#B5E61D]/50 bg-[#1B1D20] text-xs font-semibold text-[#B5E61D] hover:bg-[#B5E61D] hover:text-[#101113] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to All Scooters</span>
              </button>
            )}
          </div>
        </div>

        {/* Main 3D Stage + Configurator Layout */}
        <div
          className={`grid gap-6 items-stretch ${
            selectedModel ? 'lg:grid-cols-12' : 'grid-cols-1'
          }`}
        >
          {/* 3D WebGL Viewport */}
          <div
            className={`relative rounded-[10px] border border-[#F7F7F2]/12 bg-[#121417] overflow-hidden ${
              selectedModel
                ? 'lg:col-span-7 h-[420px] sm:h-[520px] lg:h-[680px]'
                : 'h-[400px] sm:h-[520px] lg:h-[560px]'
            }`}
          >
            {webglError ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                <p className="font-display text-2xl text-[#F7F7F2]">
                  3D Showroom Fallback Active
                </p>
                <p className="text-sm text-[#BFC3C7] mt-2 max-w-md">
                  WebGL context was unavailable on this browser. Select any Ather scooter card below to inspect verified pricing and configurations.
                </p>
              </div>
            ) : (
              <div
                ref={canvasMountRef}
                className="w-full h-full cursor-grab active:cursor-grabbing"
                aria-label="Interactive Three.js Ather scooter stage"
              />
            )}

            {/* Top-left subtle interaction hint */}
            <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-3">
              <div className="px-3 py-1.5 rounded-[4px] bg-[#101113]/85 border border-[#F7F7F2]/12 text-xs text-[#F7F7F2]">
                {selectedModel
                  ? `${selectedModel.name} · ${
                      touch ? 'Drag to rotate 360°' : 'Drag to inspect 360° · Scroll to zoom'
                    }`
                  : 'Click any scooter on the floor or select a model card below'}
              </div>

              {selectedModel && (
                <button
                  type="button"
                  onClick={handleResetView}
                  aria-label="Reset 3D camera angle"
                  className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#101113]/90 border border-[#F7F7F2]/15 text-xs text-[#BFC3C7] hover:text-[#B5E61D] hover:border-[#B5E61D] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Reset Angle</span>
                </button>
              )}
            </div>

            {/* Bottom-center Lighting Mode Dock (Studio / Daylight / Night) */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1 rounded-[6px] bg-[#101113]/92 border border-[#F7F7F2]/15">
              {(
                [
                  { id: 'studio', label: 'Studio', Icon: Sparkles },
                  { id: 'daylight', label: 'Daylight', Icon: Sun },
                  { id: 'night', label: 'Night', Icon: Moon },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = lightingMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLightingMode(id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#B5E61D] text-[#101113] font-semibold'
                        : 'text-[#BFC3C7] hover:text-[#F7F7F2]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Configurator Panel (when a scooter is selected) */}
          {selectedModel && pricing && activeVariant && (
            <aside
              aria-label={`${selectedModel.name} Configurator`}
              className="lg:col-span-5 rounded-[10px] border border-[#F7F7F2]/12 bg-[#1B1D20] p-5 sm:p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-5">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#F7F7F2]/10">
                  <div>
                    <div className="text-xs text-[#B5E61D] uppercase tracking-[0.16em]">
                      {selectedModel.category} · {activeVariant.displayType}
                    </div>
                    <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[#F7F7F2] mt-1">
                      {selectedModel.name}
                    </h3>
                    <p className="text-xs text-[#BFC3C7] mt-1">{selectedModel.tagline}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-[11px] uppercase tracking-wider text-[#BFC3C7]">
                      Est. Ex-Showroom
                    </div>
                    <div className="font-display text-2xl sm:text-3xl font-bold text-[#B5E61D]">
                      <OdometerNumber value={pricing.totalPriceInr} prefix="₹" />
                    </div>
                  </div>
                </div>

                {/* Variant Selection */}
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#BFC3C7] mb-2">
                    01. Select Variant
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedModel.variants.map((v) => {
                      const active = v.id === activeVariant.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setVariantId(v.id)}
                          aria-pressed={active}
                          className={`p-3 rounded-[6px] border text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#B5E61D] bg-[#101113]'
                              : 'border-[#F7F7F2]/10 bg-[#101113]/50 hover:border-[#F7F7F2]/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#F7F7F2]">
                              {v.name}
                            </span>
                            {v.priceDelta > 0 && (
                              <span className="font-mono-tabular text-xs text-[#B5E61D]">
                                +{formatInr(v.priceDelta)}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#BFC3C7] mt-1 truncate">
                            {v.highlights[0]}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Battery Selection */}
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#BFC3C7] mb-2">
                    02. Battery & Range
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedModel.batteryOptions
                      .filter((b) => activeVariant.availableBatteryIds.includes(b.id))
                      .map((bat) => {
                        const active = bat.id === pricing.battery.id;
                        return (
                          <button
                            key={bat.id}
                            type="button"
                            onClick={() => setBatteryId(bat.id)}
                            aria-pressed={active}
                            className={`p-3 rounded-[6px] border text-left transition-colors cursor-pointer ${
                              active
                                ? 'border-[#B5E61D] bg-[#101113]'
                                : 'border-[#F7F7F2]/10 bg-[#101113]/50 hover:border-[#F7F7F2]/30'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-[#F7F7F2] font-mono-tabular">
                                {bat.label}
                              </span>
                              <span className="font-mono-tabular text-xs text-[#B5E61D]">
                                {bat.priceDelta > 0 ? `+${formatInr(bat.priceDelta)}` : 'Included'}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#BFC3C7] mt-1 font-mono-tabular">
                              IDC {bat.idcRangeKm} km · TrueRange {bat.trueRangeKm} km
                            </div>
                          </button>
                        );
                      })}
                  </div>
                  <p className="mt-2 text-xs text-[#BFC3C7]">
                    Charging (0–80%):{' '}
                    <span className="text-[#F7F7F2] font-mono-tabular">
                      {pricing.battery.chargingTime0To80}
                    </span>
                  </p>
                </div>

                {/* Factory Colours */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#BFC3C7]">
                      03. Factory Colour
                    </span>
                    <span className="text-xs font-medium text-[#F7F7F2]">
                      {pricing.colour.name}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {selectedModel.colours
                      .filter((c) => activeVariant.availableColourIds.includes(c.id))
                      .map((col) => {
                        const active = col.id === pricing.colour.id;
                        return (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => setColourId(col.id)}
                            aria-label={`Select ${col.name} (${col.finish})`}
                            aria-pressed={active}
                            title={`${col.name} (${col.finish})`}
                            className={`w-10 h-10 rounded-full border-2 transition-transform cursor-pointer relative ${
                              active
                                ? 'border-[#B5E61D] scale-110'
                                : 'border-[#F7F7F2]/25 hover:scale-105'
                            }`}
                            style={{
                              background: col.secondaryHex
                                ? `linear-gradient(135deg, ${col.hex} 62%, ${col.secondaryHex} 62%)`
                                : col.hex,
                            }}
                          />
                        );
                      })}
                  </div>
                </div>

                {/* Genuine Accessories */}
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#BFC3C7] mb-2">
                    04. Genuine Ather Accessories
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {compatibleAccessories.map((acc) => {
                      const checked = accessoryIds.includes(acc.id);
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => toggleAccessory(acc.id)}
                          aria-pressed={checked}
                          className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-[6px] border text-left transition-colors cursor-pointer ${
                            checked
                              ? 'border-[#B5E61D] bg-[#101113]'
                              : 'border-[#F7F7F2]/10 bg-[#101113]/45 hover:border-[#F7F7F2]/25'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-4 h-4 rounded-[3px] border flex items-center justify-center shrink-0 ${
                                checked
                                  ? 'bg-[#B5E61D] border-[#B5E61D] text-[#101113]'
                                  : 'border-[#F7F7F2]/30'
                              }`}
                            >
                              {checked && <Check className="w-3 h-3 stroke-[3]" />}
                            </span>
                            <span className="text-xs font-medium text-[#F7F7F2] truncate">
                              {acc.name}
                            </span>
                          </div>
                          <span className="font-mono-tabular text-xs text-[#B5E61D] shrink-0">
                            +{formatInr(acc.priceInr)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Verified 6-Spec Table */}
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#F7F7F2]/10">
                  {selectedModel.specRows.map((row) => (
                    <div key={row.label} className="bg-[#101113]/70 rounded-[4px] p-2">
                      <div className="text-[10px] text-[#BFC3C7] truncate">{row.label}</div>
                      <div className="text-xs font-semibold text-[#F7F7F2] font-mono-tabular mt-0.5 truncate">
                        {row.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Footer */}
              <div className="pt-4 border-t border-[#F7F7F2]/10 space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <AtherButton
                    variant="primary"
                    label={editDraft ? 'Update Configuration' : 'Add to Cart'}
                    className="flex-1"
                    onClick={handleSaveToCart}
                  />
                  <AtherButton
                    variant="outline"
                    label="Book a Test Ride"
                    className="flex-1"
                    onClick={() => openTestRide(selectedModel.id)}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#BFC3C7]">
                  <span>Warranty: {selectedModel.warranty.vehicle}</span>
                  <a
                    href={selectedModel.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#B5E61D] hover:underline"
                  >
                    Official Ather Specs
                  </a>
                </div>
              </div>
            </aside>
          )}
        </div>

        {/* 6-Scooter Showroom Floor Selector Cards */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SCOOTER_MODELS.map((model) => {
            const isSelected = activeScooterId === model.id;
            return (
              <button
                key={model.id}
                type="button"
                onClick={() => {
                  clearEditingCartItem();
                  setActiveScooterId(model.id);
                }}
                aria-pressed={isSelected}
                className={`group rounded-[8px] border p-5 text-left transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                  isSelected
                    ? 'border-[#B5E61D] bg-[#1B1D20]'
                    : 'border-[#F7F7F2]/10 bg-[#1B1D20]/60 hover:border-[#F7F7F2]/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-[#BFC3C7]">
                      {model.category} · {model.topSpeed} Top Speed
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F7F2] group-hover:text-[#B5E61D] transition-colors mt-1">
                      {model.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 pt-1">
                    {model.colours.slice(0, 4).map((c) => (
                      <span
                        key={c.id}
                        aria-hidden="true"
                        className="w-3 h-3 rounded-full border border-white/25"
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-[#BFC3C7] line-clamp-2">{model.description}</p>

                <div className="pt-3 border-t border-[#F7F7F2]/10 flex items-center justify-between text-xs font-mono-tabular">
                  <span className="text-[#B5E61D] font-semibold">
                    From {formatInr(model.startingPriceInr)}
                  </span>
                  <span className="text-[#F7F7F2]">IDC {model.idcRangeKm}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <ColourComparisonSheet
        open={showColourSheet}
        onClose={() => setShowColourSheet(false)}
        onSelectCombo={(modelId, selectedColourId) => {
          clearEditingCartItem();
          setActiveScooterId(modelId);
          window.setTimeout(() => setColourId(selectedColourId), 40);
        }}
      />
    </section>
  );
};

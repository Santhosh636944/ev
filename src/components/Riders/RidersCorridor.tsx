import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { BatteryCharging, ShieldCheck, Smartphone, Wrench, Zap } from 'lucide-react';
import { SCOOTER_MODELS } from '../../data/scooters';
import { useReducedMotion, useSectionVisible, useTouchDevice } from '../../lib/visibility';
import { buildProceduralScooter } from '../../three/scooterGeometry';
import { AnimatedHeadline, AnimatedParagraph } from '../ui/AnimatedTypography';

interface CorridorZone {
  id: string;
  num: string;
  title: string;
  summary: string;
  metric: string;
}

const CORRIDOR_ZONES: CorridorZone[] = [
  {
    id: 'urban',
    num: '01',
    title: 'Urban Mobility',
    summary: 'Silent instant torque engineered for dense city avenues and effortless filtering.',
    metric: '90 km/h · 22–26 Nm Torque',
  },
  {
    id: 'performance',
    num: '02',
    title: 'Performance',
    summary: 'Cast aluminium chassis geometry paired with Warp+ acceleration and MagicTwist regen.',
    metric: '0–40 km/h in 2.9s (450 Apex)',
  },
  {
    id: 'family',
    num: '03',
    title: 'Family Comfort',
    summary: 'Wide two-up seating, 34L under-seat storage, and SkidControl traction across wet roads.',
    metric: '34 Litres Storage · IP67 Pack',
  },
  {
    id: 'tech',
    num: '04',
    title: 'Electric Technology',
    summary: 'Over-the-air AtherStack updates, onboard navigation, and India’s largest EV fast-charging grid.',
    metric: '3,000+ Ather Grid Points',
  },
];

interface GalleryPhoto {
  id: string;
  title: string;
  category: string;
  caption: string;
  image?: string;
  alt: string;
  accentHex: string;
}

const RIDER_GALLERY: GalleryPhoto[] = [
  {
    id: 'city-commute',
    title: 'City Commuting',
    category: 'Bengaluru Dusk',
    caption: 'Ather 450X navigating evening traffic with crisp LED illumination and silent power.',
    image: '/src/assets/images/rider_urban_commute_1797518168352.jpg',
    alt: 'Urban rider on a matte grey Ather electric scooter riding along a modern glass boulevard at dusk',
    accentHex: '#B5E61D',
  },
  {
    id: 'family-journeys',
    title: 'Family Journeys',
    category: 'Weekend Cafe Stop',
    caption: 'Ather Rizta delivers generous two-up comfort and 34L storage for everyday family plans.',
    image: '/src/assets/images/rider_family_rizta_1797518169148.jpg',
    alt: 'Couple seated outside an architectural cafe beside a pastel teal family electric scooter',
    accentHex: '#639BB5',
  },
  {
    id: 'performance-riding',
    title: 'Performance Riding',
    category: 'Western Ghats Switchbacks',
    caption: 'Ather 450 Apex carving hill corners with a balanced aluminium chassis and 100 km/h Warp+.',
    image: '/src/assets/images/rider_performance_apex_1797518173912.jpg',
    alt: 'Rider cornering on a twilight mountain road aboard a translucent Indium Blue electric scooter',
    accentHex: '#3B6FD8',
  },
  {
    id: 'charging-network',
    title: 'Ather Grid Access',
    category: 'Fast Charging Canopy',
    caption: 'Quick top-ups across 3,000+ Ather Grid locations keep intercity and daily rides seamless.',
    image: '/src/assets/images/rider_charging_grid_1797518169325.jpg',
    alt: 'Electric scooter plugged into an illuminated green fast-charging pillar at night',
    accentHex: '#C7F000',
  },
  {
    id: 'weekend-rides',
    title: 'Weekend Dawn Runs',
    category: 'Long-Distance Touring',
    caption: 'Up to 161 km IDC certified range lets riders explore beyond city limits with confidence.',
    image: '/src/assets/images/exchange_trade_studio_1797518171206.jpg',
    alt: 'Side silhouette of a sleek electric scooter highlighted by an electric green architectural line',
    accentHex: '#B5E61D',
  },
  {
    id: 'community-events',
    title: 'Ather Community Rides',
    category: 'Rider Collective',
    caption: 'City meetups, charging trail expeditions, and early access to AtherStack software drops.',
    image: '/src/assets/images/hero_showroom_backdrop_1797518166143.jpg',
    alt: 'Inside a minimalist electric vehicle experience centre with vertical electric green architectural pillars',
    accentHex: '#B5E61D',
  },
];

const OWNERSHIP_BENEFITS = [
  {
    icon: Smartphone,
    title: 'Connected AtherStack',
    detail: '7" TFT touchscreen, Google Maps navigation, WhatsApp alerts, and live theft tracking.',
  },
  {
    icon: Zap,
    title: 'Ather Grid Network',
    detail: '3,000+ fast-charging points across Indian cities with app-guided bay availability.',
  },
  {
    icon: BatteryCharging,
    title: 'Eight70 Battery Cover',
    detail: 'Optional 8-year / 80,000 km battery warranty guaranteeing 70% minimum state of health.',
  },
  {
    icon: ShieldCheck,
    title: 'SkidControl & FallSafe',
    detail: 'Active rear-wheel traction control and automatic motor cut-off upon impact detection.',
  },
  {
    icon: Wrench,
    title: 'Genuine Service & Parts',
    detail: 'Transparent scheduled maintenance and direct access to OEM Ather accessories.',
  },
];

export const RidersCorridor: React.FC = () => {
  const [sectionRef, isVisible] = useSectionVisible<HTMLElement>(false);
  const corridorRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const touch = useTouchDevice();

  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const isVisibleRef = useRef(isVisible);
  isVisibleRef.current = isVisible;

  // Precomputed smooth camera path & lookAt path (avoid per-frame heavy allocations)
  const precomputedPath = useMemo(() => {
    const camCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.75, 16),
      new THREE.Vector3(-1.3, 1.65, 8),
      new THREE.Vector3(1.2, 1.6, 0),
      new THREE.Vector3(-1.1, 1.65, -8),
      new THREE.Vector3(0, 1.75, -16),
    ]);
    const lookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.2, 10),
      new THREE.Vector3(0.4, 1.0, 2),
      new THREE.Vector3(-0.3, 1.0, -5),
      new THREE.Vector3(0.2, 1.0, -12),
      new THREE.Vector3(0, 1.2, -24),
    ]);
    const samples = 160;
    const camPoints: THREE.Vector3[] = [];
    const lookPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      camPoints.push(camCurve.getPoint(t));
      lookPoints.push(lookCurve.getPoint(t));
    }
    return { camPoints, lookPoints, samples };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = corridorRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / scrollable));
      progressRef.current = p;
      setProgress(p);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Three.js Corridor Scene
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    let isSoftwareGl = false;

    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) {
        isSoftwareGl = true;
      } else {
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const gpu = String(probe.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      }
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const w = container.clientWidth || 1000;
    const h = container.clientHeight || 520;
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x141619);
    scene.fog = new THREE.FogExp2(0x141619, 0.036);

    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 80);

    // Lighting
    scene.add(new THREE.HemisphereLight(0xf7f7f2, 0x16181c, 1.25));
    const dir = new THREE.DirectionalLight(0xffffff, 1.4);
    dir.position.set(4, 9, 6);
    scene.add(dir);

    // Reflective Dark Corridor Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 52),
      new THREE.MeshStandardMaterial({ color: 0x111316, roughness: 0.18, metalness: 0.55 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // White Architectural Walls with Electric Green Light Strips
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xebece6, roughness: 0.72 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 50), wallMat);
    leftWall.position.set(-5.8, 3, 0);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 50), wallMat);
    rightWall.position.set(5.8, 3, 0);
    scene.add(rightWall);

    const stripMat = new THREE.MeshBasicMaterial({ color: 0xb5e61d });
    for (let z = -18; z <= 18; z += 4.5) {
      const lStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.8, 0.12), stripMat);
      lStrip.position.set(-5.6, 2.6, z);
      scene.add(lStrip);

      const rStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.8, 0.12), stripMat);
      rStrip.position.set(5.6, 2.6, z);
      scene.add(rStrip);

      // Ceiling arch strip
      const cStrip = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.08, 0.12), stripMat);
      cStrip.position.set(0, 5.2, z);
      scene.add(cStrip);
    }

    // 5 Scooters on Display Platforms alternating left & right along corridor
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    SCOOTER_MODELS.slice(0, 5).forEach((model, idx) => {
      const rig = buildProceduralScooter(model, maxAniso);
      const side = idx % 2 === 0 ? -2.3 : 2.3;
      const zPos = 10 - idx * 6.2;
      rig.root.position.set(side, 0, zPos);
      rig.modelGroup.rotation.y = side < 0 ? Math.PI * 0.35 : -Math.PI * 0.35;
      scene.add(rig.root);
    });

    // Charging Technology Pillar Displays
    for (let i = 0; i < 3; i++) {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 2.1, 0.35),
        new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.35, metalness: 0.5 })
      );
      pillar.position.set(i % 2 === 0 ? 3.8 : -3.8, 1.05, 6 - i * 8);
      scene.add(pillar);

      const led = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.37), stripMat);
      led.position.copy(pillar.position);
      led.position.y = 1.65;
      scene.add(led);
    }

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (nw > 0 && nh > 0) {
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let smoothedP = 0;
    let disposed = false;

    const updateCamera = (p: number) => {
      const idxFloat = p * precomputedPath.samples;
      const i0 = Math.min(precomputedPath.samples - 1, Math.floor(idxFloat));
      const frac = idxFloat - i0;
      camera.position.lerpVectors(
        precomputedPath.camPoints[i0],
        precomputedPath.camPoints[i0 + 1],
        frac
      );
      const target = new THREE.Vector3().lerpVectors(
        precomputedPath.lookPoints[i0],
        precomputedPath.lookPoints[i0 + 1],
        frac
      );
      camera.lookAt(target);
    };

    if (reduced) {
      updateCamera(0.35);
      renderer.render(scene, camera);
      return () => {
        window.removeEventListener('resize', onResize);
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }

    const renderTick = () => {
      if (disposed) return;
      if (isVisibleRef.current) {
        smoothedP += (progressRef.current - smoothedP) * 0.1;
        updateCamera(smoothedP);
        renderer.render(scene, camera);
      }
      if (isSoftwareGl) {
        rafId = window.setTimeout(() => renderTick(), 90);
      } else {
        rafId = requestAnimationFrame(renderTick);
      }
    };

    updateCamera(0);
    renderer.render(scene, camera);
    renderTick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(rafId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [precomputedPath, reduced]);

  const activeZoneIdx = Math.min(
    CORRIDOR_ZONES.length - 1,
    Math.floor(progress * CORRIDOR_ZONES.length * 0.999)
  );
  const activeZone = CORRIDOR_ZONES[activeZoneIdx];

  return (
    <section
      id="riders"
      ref={sectionRef}
      aria-label="Riders Mobility Corridor and Community Gallery"
      className="bg-[#101113] border-t border-[#F7F7F2]/10"
    >
      {/* Part A: Scroll-Driven 3D Architectural Corridor */}
      <div
        ref={corridorRef}
        className="relative w-full"
        style={{ height: reduced ? 'auto' : touch ? '190vh' : '260vh' }}
      >
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col justify-between">
          <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#101113]/85 via-transparent to-[#101113]/90 pointer-events-none"
          />

          <div className="relative z-10 ae-container pt-24 sm:pt-28 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#B5E61D]">
                Electric Mobility Gallery
              </p>
              <AnimatedHeadline
                as="h2"
                text={progress > 0.78 ? 'BUILT FOR EVERY JOURNEY' : 'THE FUTURE IS ELECTRIC'}
                highlightWords={['ELECTRIC', 'JOURNEY']}
                className="text-4xl sm:text-6xl font-extrabold text-[#F7F7F2] mt-1"
              />
            </div>

            <div className="flex items-center gap-2 font-mono-tabular text-xs text-[#BFC3C7]">
              {CORRIDOR_ZONES.map((z, idx) => (
                <span
                  key={z.id}
                  className={`px-2 py-1 rounded-[3px] border ${
                    idx === activeZoneIdx
                      ? 'border-[#B5E61D] text-[#B5E61D] bg-[#101113]/80'
                      : 'border-[#F7F7F2]/12 text-[#777D82]'
                  }`}
                >
                  {z.num}
                </span>
              ))}
            </div>
          </div>

          <div className="relative z-10 ae-container pb-8 sm:pb-12">
            <div className="max-w-xl rounded-[8px] border border-[#F7F7F2]/15 bg-[#101113]/90 p-5 sm:p-6">
              <div className="text-xs font-mono-tabular text-[#B5E61D]">
                Zone {activeZone.num} · {activeZone.metric}
              </div>
              <h3 className="font-display text-3xl font-bold text-[#F7F7F2] mt-1">
                {activeZone.title}
              </h3>
              <p className="text-sm text-[#BFC3C7] mt-2">{activeZone.summary}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Part B: 6 Rider Photography Cards + Ownership Benefits */}
      <div className="ae-container py-16 sm:py-24">
        <div className="max-w-2xl mb-10">
          <p className="text-xs uppercase tracking-[0.18em] text-[#B5E61D] mb-2">
            Everyday India on Electric
          </p>
          <AnimatedHeadline
            as="h3"
            text="RIDERS IN MOTION"
            highlightWords={['MOTION']}
            className="text-3xl sm:text-5xl font-extrabold text-[#F7F7F2]"
          />
          <AnimatedParagraph
            text="From weekday office sprints to family errands and weekend hill runs, discover how Ather scooters move across India."
            className="mt-3 text-base text-[#BFC3C7]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {RIDER_GALLERY.map((photo) => (
            <article
              key={photo.id}
              className="group rounded-[8px] border border-[#F7F7F2]/10 bg-[#1B1D20] overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#101113]">
                {photo.image ? (
                  <img
                    src={photo.image}
                    alt={photo.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                  />
                ) : null}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#101113]/85 via-transparent to-transparent"
                />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-[#F7F7F2]">
                  <span className="font-medium text-[#B5E61D]">{photo.category}</span>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-display text-2xl font-bold text-[#F7F7F2]">
                    {photo.title}
                  </h4>
                  <p className="text-sm text-[#BFC3C7] mt-2 leading-relaxed">{photo.caption}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* 5 Ownership Benefits */}
        <div className="mt-14 pt-12 border-t border-[#F7F7F2]/10">
          <div className="text-xs uppercase tracking-[0.2em] text-[#B5E61D] mb-6">
            Ather Ownership Ecosystem
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {OWNERSHIP_BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-[6px] border border-[#F7F7F2]/10 bg-[#1B1D20]/60 p-4"
                >
                  <Icon className="w-5 h-5 text-[#B5E61D] mb-3" />
                  <h4 className="text-sm font-semibold text-[#F7F7F2]">{item.title}</h4>
                  <p className="text-xs text-[#BFC3C7] mt-1.5 leading-relaxed">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

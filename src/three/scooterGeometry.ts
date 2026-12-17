import * as THREE from 'three';
import { ScooterColour, ScooterModel } from '../data/scooters';

export interface BuiltScooterRig {
  root: THREE.Group;
  modelGroup: THREE.Group;
  pedestalRing: THREE.Mesh;
  paintMaterials: THREE.MeshPhysicalMaterial[];
  secondaryPaintMaterials: THREE.MeshPhysicalMaterial[];
  headlightMaterial: THREE.MeshStandardMaterial;
  targetPrimaryColor: THREE.Color;
  targetSecondaryColor: THREE.Color;
  currentFinish: ScooterColour['finish'];
  hitBox: THREE.Mesh;
}

function createDashboardTexture(model: ScooterModel): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 144;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0D1014';
  ctx.fillRect(0, 0, 256, 144);

  // Subtle green accent line
  ctx.fillStyle = '#B5E61D';
  ctx.fillRect(14, 14, 228, 3);

  ctx.fillStyle = '#F7F7F2';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(model.shortName, 18, 72);

  ctx.fillStyle = '#B5E61D';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`IDC ${model.idcRangeKm.split(' ')[0]} KM`, 18, 108);

  ctx.fillStyle = '#BFC3C7';
  ctx.font = '14px sans-serif';
  ctx.fillText('READY · 100%', 18, 130);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.35)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

let sharedShadowTex: THREE.CanvasTexture | null = null;

export function buildProceduralScooter(
  model: ScooterModel,
  maxAnisotropy = 4
): BuiltScooterRig {
  const root = new THREE.Group();
  root.name = `scooter_slot_${model.id}`;

  const modelGroup = new THREE.Group();
  modelGroup.name = `scooter_body_${model.id}`;

  const initialColour = model.colours[0];
  const targetPrimaryColor = new THREE.Color(initialColour.hex);
  const targetSecondaryColor = new THREE.Color(
    initialColour.secondaryHex ?? '#1B1D20'
  );

  // Primary body paint material (with custom subtle fresnel clearcoat feel via MeshPhysicalMaterial)
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: targetPrimaryColor.clone(),
    roughness:
      initialColour.finish === 'matte'
        ? 0.62
        : initialColour.finish === 'satin'
        ? 0.38
        : 0.2,
    metalness: initialColour.finish === 'matte' ? 0.15 : 0.32,
    clearcoat: initialColour.finish === 'matte' ? 0.15 : 0.9,
    clearcoatRoughness: initialColour.finish === 'matte' ? 0.45 : 0.12,
    transparent: initialColour.finish === 'translucent',
    opacity: initialColour.finish === 'translucent' ? 0.84 : 1,
  });

  // Secondary panel material (for Duo / Apex exposed subframe or two-tone)
  const secondaryMat = new THREE.MeshPhysicalMaterial({
    color: targetSecondaryColor.clone(),
    roughness: 0.28,
    metalness: 0.24,
    clearcoat: 0.7,
    clearcoatRoughness: 0.15,
  });

  const darkPlasticMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.72,
    metalness: 0.12,
  });

  const tyreMat = new THREE.MeshStandardMaterial({
    color: 0x111214,
    roughness: 0.88,
    metalness: 0.05,
  });

  const alloyMat = new THREE.MeshStandardMaterial({
    color: model.id === '450-apex' ? 0xff5b1f : 0x2c3036,
    roughness: 0.28,
    metalness: 0.82,
  });

  const metalForkMat = new THREE.MeshStandardMaterial({
    color: 0xa6adb5,
    roughness: 0.22,
    metalness: 0.88,
  });

  const seatMat = new THREE.MeshStandardMaterial({
    color: 0x191b1f,
    roughness: 0.85,
    metalness: 0.05,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf7f7f2,
    emissive: new THREE.Color(0xc7f000),
    emissiveIntensity: 1.5,
    roughness: 0.1,
  });

  const isRizta = model.silhouette === 'rizta-family';
  const isApex = model.silhouette === 'apex-translucent';
  const isKonarc = model.silhouette === 'konarc-el';

  // Wheel sizing (Konarc has larger 14-inch front wheel)
  const rearWheelR = 0.27;
  const frontWheelR = isKonarc ? 0.305 : 0.275;
  const wheelZRear = -0.66;
  const wheelZFront = 0.68;

  const buildWheel = (zPos: number, radius: number, isFront: boolean) => {
    const wg = new THREE.Group();
    wg.position.set(0, radius, zPos);

    const tyre = new THREE.Mesh(
      new THREE.TorusGeometry(radius - 0.055, 0.062, 16, 36),
      tyreMat
    );
    tyre.rotation.y = Math.PI / 2;
    tyre.castShadow = true;
    wg.add(tyre);

    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, 0.09, 20),
      alloyMat
    );
    rim.rotation.z = Math.PI / 2;
    wg.add(rim);

    if (isFront) {
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.42, radius * 0.42, 0.015, 20),
        metalForkMat
      );
      disc.rotation.z = Math.PI / 2;
      disc.position.x = 0.06;
      wg.add(disc);

      // Front suspension forks
      const forkGeo = new THREE.CylinderGeometry(0.022, 0.02, 0.56, 12);
      const leftFork = new THREE.Mesh(forkGeo, metalForkMat);
      leftFork.position.set(-0.085, 0.24, -0.05);
      leftFork.rotation.x = -0.26;
      wg.add(leftFork);

      const rightFork = new THREE.Mesh(forkGeo, metalForkMat);
      rightFork.position.set(0.085, 0.24, -0.05);
      rightFork.rotation.x = -0.26;
      wg.add(rightFork);
    }
    return wg;
  };

  modelGroup.add(buildWheel(wheelZRear, rearWheelR, false));
  modelGroup.add(buildWheel(wheelZFront, frontWheelR, true));

  // Floorboard & Battery Chassis Deck
  const floorboard = new THREE.Mesh(
    new THREE.BoxGeometry(isRizta ? 0.44 : 0.36, 0.11, isRizta ? 0.72 : 0.66),
    darkPlasticMat
  );
  floorboard.position.set(0, 0.27, 0.02);
  floorboard.castShadow = true;
  floorboard.receiveShadow = true;
  modelGroup.add(floorboard);

  // Under-deck Battery Skid Plate
  const skidPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.06, 0.56),
    metalForkMat
  );
  skidPlate.position.set(0, 0.2, 0.02);
  modelGroup.add(skidPlate);

  // Front Apron (Extruded sculpted geometry)
  const apronShape = new THREE.Shape();
  apronShape.moveTo(-0.18, 0);
  apronShape.lineTo(0.18, 0);
  apronShape.lineTo(0.14, 0.68);
  apronShape.lineTo(0, 0.76);
  apronShape.lineTo(-0.14, 0.68);
  apronShape.closePath();

  const apronGeo = new THREE.ExtrudeGeometry(apronShape, {
    depth: isRizta ? 0.24 : 0.2,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.028,
    bevelSegments: 3,
  });
  apronGeo.center();
  const apronMesh = new THREE.Mesh(apronGeo, paintMat);
  apronMesh.position.set(0, 0.62, 0.49);
  apronMesh.rotation.x = -0.26;
  apronMesh.castShadow = true;
  modelGroup.add(apronMesh);

  // Front Fender
  const fender = new THREE.Mesh(
    new THREE.CylinderGeometry(frontWheelR + 0.04, frontWheelR + 0.04, 0.16, 18, 1, true, -0.9, 1.8),
    paintMat
  );
  fender.rotation.z = Math.PI / 2;
  fender.position.set(0, frontWheelR + 0.02, wheelZFront);
  modelGroup.add(fender);

  // Rear Body Cowl & Subframe
  const rearBodyWidth = isRizta ? 0.45 : isKonarc ? 0.4 : 0.35;
  const rearBodyLen = isRizta ? 0.86 : 0.78;
  const rearCowlGeo = new THREE.BoxGeometry(rearBodyWidth, 0.32, rearBodyLen);
  const rearCowl = new THREE.Mesh(rearCowlGeo, isRizta && model.id === 'rizta-z' ? secondaryMat : paintMat);
  rearCowl.position.set(0, 0.64, -0.45);
  rearCowl.rotation.x = isApex || model.silhouette === 'sport-450' ? 0.14 : 0.03;
  rearCowl.castShadow = true;
  modelGroup.add(rearCowl);

  // Apex exposed orange aluminium cast trellis frame inside translucent rear cowl
  if (isApex) {
    const trellisMat = new THREE.MeshStandardMaterial({
      color: 0xff5b1f,
      roughness: 0.25,
      metalness: 0.75,
    });
    const frameBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.56), trellisMat);
    frameBar.position.set(0, 0.62, -0.46);
    frameBar.rotation.x = 0.14;
    modelGroup.add(frameBar);
  }

  // Sculpted Seat (Rizta gets wider two-up family saddle + backrest on Z)
  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(isRizta ? 0.34 : 0.26, 0.1, isRizta ? 0.76 : 0.66),
    seatMat
  );
  seat.position.set(0, 0.83, -0.42);
  seat.rotation.x = isRizta ? 0.02 : 0.09;
  seat.castShadow = true;
  modelGroup.add(seat);

  if (model.id === 'rizta-z') {
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.07), seatMat);
    backrest.position.set(0, 0.94, -0.82);
    backrest.rotation.x = -0.22;
    modelGroup.add(backrest);
  }

  // Handlebar Stem, Cowl & 7" Dashboard
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 0.44, 12), darkPlasticMat);
  stem.position.set(0, 0.96, 0.36);
  stem.rotation.x = -0.22;
  modelGroup.add(stem);

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 12), darkPlasticMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.14, 0.33);
  modelGroup.add(handlebar);

  const headCowl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.16), paintMat);
  headCowl.position.set(0, 1.15, 0.36);
  headCowl.rotation.x = -0.22;
  modelGroup.add(headCowl);

  // 7" Smart Dashboard Screen
  const dashTex = createDashboardTexture(model);
  dashTex.anisotropy = maxAnisotropy;
  const dashMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.17, 0.1),
    new THREE.MeshBasicMaterial({ map: dashTex })
  );
  dashMesh.position.set(0, 1.19, 0.31);
  dashMesh.rotation.x = -0.75;
  dashMesh.rotation.y = Math.PI;
  modelGroup.add(dashMesh);

  // Mirrors
  const mirrorArmGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.14, 8);
  const mirrorHeadGeo = new THREE.BoxGeometry(0.11, 0.06, 0.025);
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(mirrorArmGeo, darkPlasticMat);
    arm.position.set(side * 0.25, 1.22, 0.33);
    arm.rotation.z = side * -0.3;
    modelGroup.add(arm);

    const mirror = new THREE.Mesh(mirrorHeadGeo, darkPlasticMat);
    mirror.position.set(side * 0.28, 1.28, 0.33);
    modelGroup.add(mirror);
  });

  // Signature Front LED Headlight Blade & Rear LED Tail Bar
  const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.03), headlightMat);
  headlight.position.set(0, 0.72, 0.62);
  headlight.rotation.x = -0.25;
  modelGroup.add(headlight);

  const tailLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.035, 0.03),
    new THREE.MeshStandardMaterial({
      color: 0xff2b2b,
      emissive: 0xff2222,
      emissiveIntensity: 1.8,
    })
  );
  tailLight.position.set(0, 0.74, -0.84);
  modelGroup.add(tailLight);

  // Contact shadow grounding plane
  if (!sharedShadowTex) {
    sharedShadowTex = createContactShadowTexture();
  }
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 2.0),
    new THREE.MeshBasicMaterial({
      map: sharedShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.015;
  modelGroup.add(contactShadow);

  // Rotate scooter nicely for 3/4 showroom presentation
  modelGroup.rotation.y = Math.PI * 0.25;
  root.add(modelGroup);

  // Individual Illuminated Display Pedestal
  const pedestalRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.12, 0.06, 48),
    new THREE.MeshStandardMaterial({
      color: 0x16181c,
      roughness: 0.32,
      metalness: 0.65,
    })
  );
  pedestalRing.position.y = -0.03;
  pedestalRing.receiveShadow = true;
  root.add(pedestalRing);

  const accentRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.06, 0.014, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0xb5e61d })
  );
  accentRim.rotation.x = Math.PI / 2;
  accentRim.position.y = 0.004;
  root.add(accentRim);

  // Invisible simplified collision box on Layer 1 for fast raycasting
  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.6, 1.9),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.y = 0.75;
  hitBox.layers.set(1);
  hitBox.userData.scooterId = model.id;
  root.add(hitBox);

  return {
    root,
    modelGroup,
    pedestalRing,
    paintMaterials: [paintMat],
    secondaryPaintMaterials: [secondaryMat],
    headlightMaterial: headlightMat,
    targetPrimaryColor,
    targetSecondaryColor,
    currentFinish: initialColour.finish,
    hitBox,
  };
}

export function applyColourToRig(rig: BuiltScooterRig, colour: ScooterColour): void {
  rig.targetPrimaryColor.set(colour.hex);
  rig.targetSecondaryColor.set(colour.secondaryHex ?? '#1B1D20');
  rig.currentFinish = colour.finish;

  for (const mat of rig.paintMaterials) {
    mat.roughness =
      colour.finish === 'matte'
        ? 0.62
        : colour.finish === 'satin'
        ? 0.38
        : 0.2;
    mat.metalness = colour.finish === 'matte' ? 0.15 : 0.32;
    mat.clearcoat = colour.finish === 'matte' ? 0.15 : 0.9;
    mat.clearcoatRoughness = colour.finish === 'matte' ? 0.45 : 0.12;
    mat.transparent = colour.finish === 'translucent';
    mat.opacity = colour.finish === 'translucent' ? 0.84 : 1;
    mat.needsUpdate = true;
  }
}

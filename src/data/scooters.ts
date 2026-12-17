export type ScooterCategory =
  | 'Performance'
  | 'Family'
  | 'Urban'
  | 'Premium'
  | 'Everyday Mobility';

export type BodySilhouetteType = 'sport-450' | 'apex-translucent' | 'rizta-family' | 'konarc-el';

export interface ScooterColour {
  id: string;
  name: string;
  hex: string;
  secondaryHex?: string;
  finish: 'gloss' | 'matte' | 'satin' | 'translucent';
  priceDelta: number;
}

export interface BatteryOption {
  id: string;
  capacityKwh: number;
  label: string;
  idcRangeKm: number;
  trueRangeKm: number;
  chargingTime0To80: string;
  priceDelta: number;
}

export interface ScooterVariant {
  id: string;
  name: string;
  priceDelta: number;
  displayType: string;
  availableBatteryIds: string[];
  availableColourIds: string[];
  highlights: string[];
}

export interface SpecRow {
  label: string;
  value: string;
}

export interface ScooterAccessory {
  id: string;
  name: string;
  description: string;
  priceInr: number;
  compatibleModels: string[];
}

export interface NormalizedImagePoints {
  rearTyreContact: { x: number; y: number };
  frontTyreContact: { x: number; y: number };
  headlightPosition: { x: number; y: number };
}

export interface ScooterModel {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  category: ScooterCategory;
  categories: ScooterCategory[];
  silhouette: BodySilhouetteType;
  startingPriceInr: number;
  batteryCapacityKwh: string;
  idcRangeKm: string;
  trueRangeKm: string;
  topSpeed: string;
  acceleration0To40: string;
  peakMotorPower: string;
  torque: string;
  chargingTime: string;
  weight: string;
  bootStorage: string;
  displayType: string;
  description: string;
  specRows: SpecRow[];
  variants: ScooterVariant[];
  batteryOptions: BatteryOption[];
  colours: ScooterColour[];
  warranty: {
    vehicle: string;
    battery: string;
    charger: string;
  };
  officialUrl: string;
  imagePoints: NormalizedImagePoints;
  showroomSlotIndex: number;
}

export const SHARED_ACCESSORIES: ScooterAccessory[] = [
  {
    id: 'ather-duo-charger',
    name: 'Ather Duo 700W Fast Charger',
    description: 'Home wall-mounted charger cutting 0-80% charge time down to 3h 25m.',
    priceInr: 14500,
    compatibleModels: ['450s', '450x', '450-apex', 'rizta-s', 'rizta-z'],
  },
  {
    id: 'halo-smart-helmet',
    name: 'Ather Halo Smart Helmet',
    description: 'Auto-wear detection, integrated Harman Kardon audio, and pillion intercom.',
    priceInr: 12999,
    compatibleModels: ['450s', '450x', '450-apex', 'rizta-s', 'rizta-z', 'konarc'],
  },
  {
    id: 'frunk-organiser',
    name: '22L Front Storage Frunk',
    description: 'Weather-sealed quick-access front storage bin engineered for daily errands.',
    priceInr: 3499,
    compatibleModels: ['rizta-s', 'rizta-z'],
  },
  {
    id: 'tpms-kit',
    name: 'Tyre Pressure Monitoring System',
    description: 'Live front and rear PSI telemetry displayed directly on the dashboard.',
    priceInr: 4999,
    compatibleModels: ['450s', '450x', '450-apex', 'rizta-z'],
  },
  {
    id: 'side-step-guard',
    name: 'Cast Aluminium Side Step & Guard',
    description: 'Ergonomic pillion footrest and side perimeter body protection.',
    priceInr: 2799,
    compatibleModels: ['450s', '450x', 'rizta-s', 'rizta-z', 'konarc'],
  },
];

export const SCOOTER_MODELS: ScooterModel[] = [
  {
    id: '450s',
    name: 'Ather 450S',
    shortName: '450S',
    tagline: 'Precision electric agility for daily urban sprints.',
    category: 'Urban',
    categories: ['Urban', 'Performance'],
    silhouette: 'sport-450',
    startingPriceInr: 122999,
    batteryCapacityKwh: '2.9 kWh / 3.7 kWh',
    idcRangeKm: '115 – 150 km',
    trueRangeKm: '105 – 130 km',
    topSpeed: '90 km/h',
    acceleration0To40: '3.9 s',
    peakMotorPower: '5.4 kW',
    torque: '22 Nm',
    chargingTime: '3h 25m – 6h 36m (0–80%)',
    weight: '108 kg',
    bootStorage: '22 Litres',
    displayType: '7" DeepView LCD',
    description:
      'Entry into the Ather 450 performance chassis with an aluminium cast frame, crisp DeepView LCD dash, and balanced city torque.',
    specRows: [
      { label: 'Peak Motor Power', value: '5.4 kW PMSM' },
      { label: 'Max Torque', value: '22 Nm' },
      { label: 'Top Speed', value: '90 km/h' },
      { label: '0–40 km/h Sprint', value: '3.9 sec' },
      { label: 'Boot Storage', value: '22 Litres' },
      { label: 'Kerb Weight', value: '108 kg' },
    ],
    batteryOptions: [
      {
        id: '2.9kwh',
        capacityKwh: 2.9,
        label: '2.9 kWh',
        idcRangeKm: 115,
        trueRangeKm: 105,
        chargingTime0To80: '6h 36m (Home) / 3h 25m (Fast)',
        priceDelta: 0,
      },
      {
        id: '3.7kwh',
        capacityKwh: 3.7,
        label: '3.7 kWh',
        idcRangeKm: 150,
        trueRangeKm: 130,
        chargingTime0To80: '5h 10m (Home) / 4h 30m (Duo)',
        priceDelta: 17000,
      },
    ],
    colours: [
      { id: 'still-white', name: 'Still White', hex: '#F1F2EC', finish: 'gloss', priceDelta: 0 },
      { id: 'space-grey', name: 'Space Grey', hex: '#4B5056', finish: 'matte', priceDelta: 0 },
      { id: 'cosmic-black', name: 'Cosmic Black', hex: '#1B1D21', finish: 'matte', priceDelta: 0 },
      { id: 'salt-green', name: 'Salt Green', hex: '#83B09A', finish: 'satin', priceDelta: 0 },
    ],
    variants: [
      {
        id: '450s-core',
        name: '450S Standard',
        priceDelta: 0,
        displayType: '7" DeepView LCD',
        availableBatteryIds: ['2.9kwh'],
        availableColourIds: ['still-white', 'space-grey', 'cosmic-black', 'salt-green'],
        highlights: ['AutoHold & FallSafe', 'Turn-by-Turn Navigation', 'Aluminium Chassis'],
      },
      {
        id: '450s-pro',
        name: '450S Pro Pack',
        priceDelta: 14000,
        displayType: '7" DeepView LCD + AtherStack',
        availableBatteryIds: ['2.9kwh', '3.7kwh'],
        availableColourIds: ['still-white', 'space-grey', 'cosmic-black', 'salt-green'],
        highlights: ['Ride Modes (Smart Eco to Sport)', 'Coast Regen', 'OTA Updates'],
      },
    ],
    warranty: {
      vehicle: '3 Years / 30,000 km',
      battery: '3 Years / 30,000 km (Upgradeable to Eight70: 8 Years / 80,000 km)',
      charger: '3 Years Standard',
    },
    officialUrl: 'https://www.atherenergy.com/450s',
    imagePoints: {
      rearTyreContact: { x: 0.24, y: 0.88 },
      frontTyreContact: { x: 0.76, y: 0.89 },
      headlightPosition: { x: 0.78, y: 0.36 },
    },
    showroomSlotIndex: 0,
  },
  {
    id: '450x',
    name: 'Ather 450X',
    shortName: '450X',
    tagline: 'The benchmark electric performance scooter with Warp mode.',
    category: 'Performance',
    categories: ['Performance', 'Premium'],
    silhouette: 'sport-450',
    startingPriceInr: 147999,
    batteryCapacityKwh: '2.9 kWh / 3.7 kWh',
    idcRangeKm: '126 – 161 km',
    trueRangeKm: '105 – 130 km',
    topSpeed: '90 km/h',
    acceleration0To40: '3.3 s',
    peakMotorPower: '6.4 kW',
    torque: '26 Nm',
    chargingTime: '3h 25m – 4h 30m (0–80%)',
    weight: '111.6 kg',
    bootStorage: '22 Litres',
    displayType: '7" TFT Touchscreen',
    description:
      'Flagship performance architecture combining 26 Nm instant torque, Warp mode acceleration, MagicTwist regen braking, and multi-mode traction control.',
    specRows: [
      { label: 'Peak Motor Power', value: '6.4 kW PMSM' },
      { label: 'Max Torque', value: '26 Nm' },
      { label: 'Top Speed', value: '90 km/h' },
      { label: '0–40 km/h Sprint', value: '3.3 sec' },
      { label: 'Boot Storage', value: '22 Litres' },
      { label: 'Kerb Weight', value: '111.6 kg' },
    ],
    batteryOptions: [
      {
        id: '2.9kwh',
        capacityKwh: 2.9,
        label: '2.9 kWh',
        idcRangeKm: 126,
        trueRangeKm: 105,
        chargingTime0To80: '3h 25m (Ather Duo)',
        priceDelta: 0,
      },
      {
        id: '3.7kwh',
        capacityKwh: 3.7,
        label: '3.7 kWh',
        idcRangeKm: 161,
        trueRangeKm: 130,
        chargingTime0To80: '4h 30m (Ather Duo)',
        priceDelta: 15000,
      },
    ],
    colours: [
      { id: 'cosmic-black', name: 'Cosmic Black', hex: '#181A1F', finish: 'matte', priceDelta: 0 },
      { id: 'lunar-grey', name: 'Lunar Grey', hex: '#888E96', finish: 'satin', priceDelta: 0 },
      { id: 'true-red', name: 'True Red', hex: '#B9292B', finish: 'gloss', priceDelta: 0 },
      { id: 'salt-green', name: 'Salt Green', hex: '#83B09A', finish: 'satin', priceDelta: 0 },
      { id: 'still-white', name: 'Still White', hex: '#F1F2EC', finish: 'gloss', priceDelta: 0 },
      { id: 'space-grey', name: 'Space Grey', hex: '#4B5056', finish: 'matte', priceDelta: 0 },
    ],
    variants: [
      {
        id: '450x-std',
        name: '450X Core',
        priceDelta: 0,
        displayType: '7" TFT Touchscreen',
        availableBatteryIds: ['2.9kwh', '3.7kwh'],
        availableColourIds: ['cosmic-black', 'lunar-grey', 'true-red', 'salt-green', 'still-white', 'space-grey'],
        highlights: ['MagicTwist Regen', 'Multi-Mode Traction Control', 'Cruise Control'],
      },
      {
        id: '450x-pro',
        name: '450X Pro Pack',
        priceDelta: 17000,
        displayType: '7" TFT Touchscreen + AtherStack Pro',
        availableBatteryIds: ['2.9kwh', '3.7kwh'],
        availableColourIds: ['cosmic-black', 'lunar-grey', 'true-red', 'salt-green', 'still-white', 'space-grey'],
        highlights: ['Warp Mode Unlocked', 'Google Maps Onboard', 'WhatsApp & Call Controls'],
      },
    ],
    warranty: {
      vehicle: '3 Years / 30,000 km',
      battery: 'Ather Eight70 Eligible (8 Years / 80,000 km)',
      charger: '3 Years Standard',
    },
    officialUrl: 'https://www.atherenergy.com/450x',
    imagePoints: {
      rearTyreContact: { x: 0.24, y: 0.88 },
      frontTyreContact: { x: 0.76, y: 0.89 },
      headlightPosition: { x: 0.78, y: 0.36 },
    },
    showroomSlotIndex: 1,
  },
  {
    id: '450-apex',
    name: 'Ather 450 Apex',
    shortName: '450 Apex',
    tagline: 'Translucent rear panels. Warp+ 100 km/h engineering showcase.',
    category: 'Premium',
    categories: ['Premium', 'Performance'],
    silhouette: 'apex-translucent',
    startingPriceInr: 193999,
    batteryCapacityKwh: '3.7 kWh',
    idcRangeKm: '157 km',
    trueRangeKm: '130 km',
    topSpeed: '100 km/h',
    acceleration0To40: '2.9 s',
    peakMotorPower: '7.0 kW',
    torque: '26 Nm',
    chargingTime: '3h 25m (0–80% Duo)',
    weight: '111.6 kg',
    bootStorage: '22 Litres',
    displayType: '7" TFT Touchscreen (Warp+)',
    description:
      'Limited-run flagship featuring exposed translucent rear body panels revealing the bright orange cast subframe, 7.0 kW motor output, and MagicTwist.',
    specRows: [
      { label: 'Peak Motor Power', value: '7.0 kW PMSM' },
      { label: 'Max Torque', value: '26 Nm' },
      { label: 'Top Speed', value: '100 km/h' },
      { label: '0–40 km/h Sprint', value: '2.9 sec' },
      { label: 'Boot Storage', value: '22 Litres' },
      { label: 'Kerb Weight', value: '111.6 kg' },
    ],
    batteryOptions: [
      {
        id: '3.7kwh',
        capacityKwh: 3.7,
        label: '3.7 kWh High-Density',
        idcRangeKm: 157,
        trueRangeKm: 130,
        chargingTime0To80: '3h 25m (Ather Duo Included)',
        priceDelta: 0,
      },
    ],
    colours: [
      {
        id: 'indium-blue',
        name: 'Indium Blue (Translucent)',
        hex: '#1E3C72',
        secondaryHex: '#FF5B1F',
        finish: 'translucent',
        priceDelta: 0,
      },
    ],
    variants: [
      {
        id: 'apex-edition',
        name: '450 Apex Edition',
        priceDelta: 0,
        displayType: '7" TFT Touchscreen + Warp+ Suite',
        availableBatteryIds: ['3.7kwh'],
        availableColourIds: ['indium-blue'],
        highlights: ['Translucent Rear Panels', 'Warp+ 100 km/h Top Speed', 'Indium Blue Satin Finish'],
      },
    ],
    warranty: {
      vehicle: '3 Years / 30,000 km',
      battery: '5 Years / 60,000 km Extended Included',
      charger: '3 Years Standard',
    },
    officialUrl: 'https://www.atherenergy.com/apex',
    imagePoints: {
      rearTyreContact: { x: 0.24, y: 0.88 },
      frontTyreContact: { x: 0.76, y: 0.89 },
      headlightPosition: { x: 0.78, y: 0.36 },
    },
    showroomSlotIndex: 2,
  },
  {
    id: 'rizta-s',
    name: 'Ather Rizta S',
    shortName: 'Rizta S',
    tagline: 'Built for family comfort with India’s largest scooter seat.',
    category: 'Family',
    categories: ['Family', 'Everyday Mobility'],
    silhouette: 'rizta-family',
    startingPriceInr: 111999,
    batteryCapacityKwh: '2.9 kWh / 3.7 kWh',
    idcRangeKm: '123 – 159 km',
    trueRangeKm: '100 – 125 km',
    topSpeed: '80 km/h',
    acceleration0To40: '4.7 s',
    peakMotorPower: '4.3 kW',
    torque: '22 Nm',
    chargingTime: '3h 25m – 5h 45m (0–80%)',
    weight: '119 kg',
    bootStorage: '34 Litres',
    displayType: '7" DeepView LCD',
    description:
      'Engineered from the ground up for daily family errands with a wide two-up seat, flat floorboard, IP67 waterproof battery, and 34L under-seat storage.',
    specRows: [
      { label: 'Peak Motor Power', value: '4.3 kW PMSM' },
      { label: 'Max Torque', value: '22 Nm' },
      { label: 'Top Speed', value: '80 km/h' },
      { label: '0–40 km/h Sprint', value: '4.7 sec' },
      { label: 'Boot Storage', value: '34 Litres' },
      { label: 'Kerb Weight', value: '119 kg' },
    ],
    batteryOptions: [
      {
        id: '2.9kwh',
        capacityKwh: 2.9,
        label: '2.9 kWh',
        idcRangeKm: 123,
        trueRangeKm: 100,
        chargingTime0To80: '5h 45m (Home Charger)',
        priceDelta: 0,
      },
      {
        id: '3.7kwh',
        capacityKwh: 3.7,
        label: '3.7 kWh',
        idcRangeKm: 159,
        trueRangeKm: 125,
        chargingTime0To80: '4h 30m (Duo Charger)',
        priceDelta: 15000,
      },
    ],
    colours: [
      { id: 'siachen-white', name: 'Siachen White', hex: '#F3F4EF', finish: 'gloss', priceDelta: 0 },
      { id: 'deccan-grey', name: 'Deccan Grey', hex: '#5D646B', finish: 'matte', priceDelta: 0 },
      { id: 'pangong-blue', name: 'Pangong Blue', hex: '#639BB5', finish: 'gloss', priceDelta: 0 },
    ],
    variants: [
      {
        id: 'rizta-s-std',
        name: 'Rizta S Mono',
        priceDelta: 0,
        displayType: '7" DeepView LCD',
        availableBatteryIds: ['2.9kwh', '3.7kwh'],
        availableColourIds: ['siachen-white', 'deccan-grey', 'pangong-blue'],
        highlights: ['34L Under-Seat Boot', 'SkidControl Ready', 'Wide Family Seat'],
      },
      {
        id: 'rizta-s-pro',
        name: 'Rizta S Pro Pack',
        priceDelta: 13000,
        displayType: '7" DeepView LCD + AtherStack',
        availableBatteryIds: ['2.9kwh', '3.7kwh'],
        availableColourIds: ['siachen-white', 'deccan-grey', 'pangong-blue'],
        highlights: ['SkidControl Traction', 'MagicTwist Regen', 'AutoHold & FallSafe'],
      },
    ],
    warranty: {
      vehicle: '3 Years / 30,000 km',
      battery: 'Ather Eight70 Eligible (8 Years / 80,000 km)',
      charger: '3 Years Standard',
    },
    officialUrl: 'https://www.atherenergy.com/rizta',
    imagePoints: {
      rearTyreContact: { x: 0.23, y: 0.89 },
      frontTyreContact: { x: 0.77, y: 0.89 },
      headlightPosition: { x: 0.79, y: 0.42 },
    },
    showroomSlotIndex: 3,
  },
  {
    id: 'rizta-z',
    name: 'Ather Rizta Z',
    shortName: 'Rizta Z',
    tagline: 'Dual-tone family flagship with SkidControl and TFT navigation.',
    category: 'Family',
    categories: ['Family', 'Premium'],
    silhouette: 'rizta-family',
    startingPriceInr: 130999,
    batteryCapacityKwh: '2.9 kWh / 3.7 kWh',
    idcRangeKm: '123 – 159 km',
    trueRangeKm: '100 – 125 km',
    topSpeed: '80 km/h',
    acceleration0To40: '4.7 s',
    peakMotorPower: '4.3 kW',
    torque: '22 Nm',
    chargingTime: '3h 25m – 4h 30m (0–80%)',
    weight: '125 kg',
    bootStorage: '34 Litres',
    displayType: '7" TFT Touchscreen',
    description:
      'Top-spec family electric scooter pairing signature Duo paintwork, integrated backrest, live location sharing, WhatsApp alerts, and SkidControl.',
    specRows: [
      { label: 'Peak Motor Power', value: '4.3 kW PMSM' },
      { label: 'Max Torque', value: '22 Nm' },
      { label: 'Top Speed', value: '80 km/h' },
      { label: '0–40 km/h Sprint', value: '4.7 sec' },
      { label: 'Boot Storage', value: '34 Litres' },
      { label: 'Kerb Weight', value: '125 kg' },
    ],
    batteryOptions: [
      {
        id: '2.9kwh',
        capacityKwh: 2.9,
        label: '2.9 kWh',
        idcRangeKm: 123,
        trueRangeKm: 100,
        chargingTime0To80: '3h 25m (Ather Duo)',
        priceDelta: 0,
      },
      {
        id: '3.7kwh',
        capacityKwh: 3.7,
        label: '3.7 kWh',
        idcRangeKm: 159,
        trueRangeKm: 125,
        chargingTime0To80: '4h 30m (Ather Duo)',
        priceDelta: 17000,
      },
    ],
    colours: [
      {
        id: 'pangong-blue-duo',
        name: 'Pangong Blue Duo',
        hex: '#4C8DAE',
        secondaryHex: '#F3F4EF',
        finish: 'gloss',
        priceDelta: 0,
      },
      {
        id: 'terracotta-duo',
        name: 'Terracotta Red Duo',
        hex: '#B34B39',
        secondaryHex: '#F3F4EF',
        finish: 'gloss',
        priceDelta: 0,
      },
      {
        id: 'alphonso-yellow-duo',
        name: 'Alphonso Yellow Duo',
        hex: '#DFA726',
        secondaryHex: '#F3F4EF',
        finish: 'gloss',
        priceDelta: 0,
      },
      {
        id: 'cardamom-green-duo',
        name: 'Cardamom Green Duo',
        hex: '#6B997C',
        secondaryHex: '#F3F4EF',
        finish: 'satin',
        priceDelta: 0,
      },
      {
        id: 'deccan-grey-duo',
        name: 'Deccan Grey Duo',
        hex: '#596067',
        secondaryHex: '#F3F4EF',
        finish: 'matte',
        priceDelta: 0,
      },
    ],
    variants: [
      {
        id: 'rizta-z-std',
        name: 'Rizta Z Duo',
        priceDelta: 0,
        displayType: '7" TFT Touchscreen',
        availableBatteryIds: ['2.9kwh', '3.7kwh'],
        availableColourIds: [
          'pangong-blue-duo',
          'terracotta-duo',
          'alphonso-yellow-duo',
          'cardamom-green-duo',
          'deccan-grey-duo',
        ],
        highlights: ['Integrated Pillion Backrest', '34L Under-Seat Boot', 'Dual-Tone Bodywork'],
      },
      {
        id: 'rizta-z-pro',
        name: 'Rizta Z Pro Pack',
        priceDelta: 15000,
        displayType: '7" TFT Touchscreen + AtherStack Pro',
        availableBatteryIds: ['2.9kwh', '3.7kwh'],
        availableColourIds: [
          'pangong-blue-duo',
          'terracotta-duo',
          'alphonso-yellow-duo',
          'cardamom-green-duo',
          'deccan-grey-duo',
        ],
        highlights: ['SkidControl Traction', 'Live Location Share', 'Google Maps Navigation'],
      },
    ],
    warranty: {
      vehicle: '3 Years / 30,000 km',
      battery: 'Ather Eight70 Eligible (8 Years / 80,000 km)',
      charger: '3 Years Standard',
    },
    officialUrl: 'https://www.atherenergy.com/rizta',
    imagePoints: {
      rearTyreContact: { x: 0.23, y: 0.89 },
      frontTyreContact: { x: 0.77, y: 0.89 },
      headlightPosition: { x: 0.79, y: 0.42 },
    },
    showroomSlotIndex: 4,
  },
  {
    id: 'konarc',
    name: 'Ather Konarc',
    shortName: 'Konarc',
    tagline: 'EL platform everyday commuter built with steel-body durability.',
    category: 'Everyday Mobility',
    categories: ['Everyday Mobility', 'Urban'],
    silhouette: 'konarc-el',
    startingPriceInr: 99999,
    batteryCapacityKwh: '2.1 kWh / 2.7 kWh / 3.5 kWh',
    idcRangeKm: '100 – 161 km',
    trueRangeKm: '80 – 130 km',
    topSpeed: '70 km/h',
    acceleration0To40: 'Not published',
    peakMotorPower: '4.0 – 4.7 kW',
    torque: '16 Nm',
    chargingTime: '4h 00m – 5h 40m (0–80%)',
    weight: '126.5 kg',
    bootStorage: '31 Litres',
    displayType: '7" Smart Cluster',
    description:
      'Accessible everyday mobility on Ather’s EL platform featuring a robust metal-body stance, 14-inch front wheel geometry, and up to 161 km IDC range.',
    specRows: [
      { label: 'Peak Motor Power', value: '4.0 – 4.7 kW PMSM' },
      { label: 'Max Torque', value: '16 Nm' },
      { label: 'Top Speed', value: '70 km/h' },
      { label: '0–40 km/h Sprint', value: 'Not published' },
      { label: 'Boot Storage', value: '31 Litres' },
      { label: 'Kerb Weight', value: '126.5 kg' },
    ],
    batteryOptions: [
      {
        id: '2.1kwh',
        capacityKwh: 2.1,
        label: '2.1 kWh',
        idcRangeKm: 100,
        trueRangeKm: 80,
        chargingTime0To80: '4h 00m (450W On-board)',
        priceDelta: 0,
      },
      {
        id: '2.7kwh',
        capacityKwh: 2.7,
        label: '2.7 kWh',
        idcRangeKm: 125,
        trueRangeKm: 100,
        chargingTime0To80: '4h 50m (450W On-board)',
        priceDelta: 12000,
      },
      {
        id: '3.5kwh',
        capacityKwh: 3.5,
        label: '3.5 kWh',
        idcRangeKm: 161,
        trueRangeKm: 130,
        chargingTime0To80: '5h 40m (450W On-board)',
        priceDelta: 24000,
      },
    ],
    colours: [
      { id: 'majestic-grey', name: 'Majestic Grey', hex: '#585D63', finish: 'matte', priceDelta: 0 },
      { id: 'lumen-copper', name: 'Lumen Copper', hex: '#B46945', finish: 'satin', priceDelta: 0 },
      { id: 'quartz-white', name: 'Quartz White', hex: '#EEEFE9', finish: 'gloss', priceDelta: 0 },
      { id: 'celestial-gold', name: 'Celestial Gold', hex: '#C6A667', finish: 'satin', priceDelta: 0 },
    ],
    variants: [
      {
        id: 'konarc-s-line',
        name: 'Konarc S Line',
        priceDelta: 0,
        displayType: '7" DeepView Cluster',
        availableBatteryIds: ['2.1kwh', '2.7kwh'],
        availableColourIds: ['majestic-grey', 'quartz-white'],
        highlights: ['31L Under-Seat Boot', 'On-board 450W Charger', 'AutoHold & Park Assist'],
      },
      {
        id: 'konarc-z-line',
        name: 'Konarc Z Line',
        priceDelta: 14000,
        displayType: '7" Connected Smart Cluster',
        availableBatteryIds: ['2.7kwh', '3.5kwh'],
        availableColourIds: ['majestic-grey', 'lumen-copper', 'quartz-white', 'celestial-gold'],
        highlights: ['Keyless Ignition', '14-inch Front Wheel', 'FallSafe & Combined Braking'],
      },
    ],
    warranty: {
      vehicle: '3 Years / 30,000 km',
      battery: '3 Years / 30,000 km',
      charger: '3 Years Integrated On-board',
    },
    officialUrl: 'https://www.atherenergy.com',
    imagePoints: {
      rearTyreContact: { x: 0.24, y: 0.89 },
      frontTyreContact: { x: 0.77, y: 0.88 },
      headlightPosition: { x: 0.77, y: 0.39 },
    },
    showroomSlotIndex: 5,
  },
];

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getScooterById(id: string): ScooterModel {
  return SCOOTER_MODELS.find((m) => m.id === id) ?? SCOOTER_MODELS[0];
}

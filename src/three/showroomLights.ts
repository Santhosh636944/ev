import * as THREE from 'three';

export type LightingExperienceMode = 'studio' | 'daylight' | 'night';

export interface LightingTargetConfig {
  bgHex: number;
  fogHex: number;
  keyColor: number;
  keyIntensity: number;
  keyPosition: [number, number, number];
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  floorHex: number;
  floorRoughness: number;
  stripEmissiveHex: number;
  stripIntensity: number;
  exposure: number;
}

export const LIGHTING_PRESETS: Record<LightingExperienceMode, LightingTargetConfig> = {
  studio: {
    bgHex: 0x121417,
    fogHex: 0x121417,
    keyColor: 0xffffff,
    keyIntensity: 2.3,
    keyPosition: [4.5, 7.5, 5.5],
    hemiSky: 0xdbe2ea,
    hemiGround: 0x1e2024,
    hemiIntensity: 0.95,
    rimColor: 0xf7f7f2,
    rimIntensity: 1.4,
    floorHex: 0x16181c,
    floorRoughness: 0.24,
    stripEmissiveHex: 0xb5e61d,
    stripIntensity: 0.7,
    exposure: 1.1,
  },
  daylight: {
    bgHex: 0x262d36,
    fogHex: 0x262d36,
    keyColor: 0xffe6c7,
    keyIntensity: 2.9,
    keyPosition: [7.0, 9.5, 4.0],
    hemiSky: 0xbfe0ff,
    hemiGround: 0x3b352c,
    hemiIntensity: 1.35,
    rimColor: 0xfff5e0,
    rimIntensity: 1.1,
    floorHex: 0x2b3038,
    floorRoughness: 0.36,
    stripEmissiveHex: 0xf7f7f2,
    stripIntensity: 0.35,
    exposure: 1.22,
  },
  night: {
    bgHex: 0x08090b,
    fogHex: 0x08090b,
    keyColor: 0xcbe8ff,
    keyIntensity: 1.15,
    keyPosition: [3.0, 6.0, 4.5],
    hemiSky: 0x2b3e30,
    hemiGround: 0x090a0c,
    hemiIntensity: 0.55,
    rimColor: 0xb5e61d,
    rimIntensity: 2.8,
    floorHex: 0x0b0d0f,
    floorRoughness: 0.14,
    stripEmissiveHex: 0xc7f000,
    stripIntensity: 1.85,
    exposure: 1.0,
  },
};

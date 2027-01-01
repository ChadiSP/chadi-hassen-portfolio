/**
 * ============================================================================
 * MODULAR PORTFOLIO DATA — CHADI HASSEN
 * Swap personal info, projects (01–04), skills, synth patches, and links here.
 * ============================================================================
 */

export type ProjectCategory = 'SWE' | 'AUDIO';
export type FilterMode = 'ALL' | ProjectCategory;
export type SynthPatchId = 'ALL' | 'SWE' | 'AUDIO' | 'SECRET';

export interface SocialLink {
  label: string;
  handle: string;
  href: string;
}

export interface ProjectLink {
  label: string;
  href: string;
}

export interface PortfolioProject {
  id: string;
  index: '01' | '02' | '03' | '04';
  category: ProjectCategory;
  title: string;
  subtitle: string;
  year: string;
  role: string;
  summary: string;
  highlights: string[];
  stack: string[];
  metrics: { label: string; value: string }[];
  links: ProjectLink[];
  /** Signature chord/note sequence (Hz) for the modal [PREVIEW SIGNAL] button */
  synthPreviewFreqs: number[];
  /** Subtle blip pitch (Hz) on node hover */
  hoverBlipHz: number;
}

export interface SynthPadConfig {
  index: number;
  id: string;
  keyHint: string;
  numHint: string;
  label: string;
  channelName?: 'KICK' | 'SNARE' | 'BASS' | 'ARP';
  kind: 'pad' | 'knob';
}

export interface SynthPatchConfig {
  id: SynthPatchId;
  name: string;
  bpm: number;
  bassWaveform: OscillatorType;
  arpWaveform: OscillatorType;
  filterCutoff: number;
  filterQ: number;
  arpNotes: number[]; // MIDI note numbers
  bassNotes: number[]; // MIDI note numbers (0 = rest)
}

export type AchievementId =
  | 'signal-live'
  | 'groove-locked'
  | 'speedrunner'
  | 'anomaly-found'
  | 'signal-corrupted';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
  code: string;
}

export interface ProfileData {
  name: string;
  firstName: string;
  lastName: string;
  initials: string;
  role: string;
  location: string;
  availability: string;
  email: string;
  tagline: string;
  bio: string;
  resumeFileName: string;
  resumeHighlights: string[];
  skills: {
    swe: string[];
    audio: string[];
  };
  socials: SocialLink[];
}

export const PROFILE: ProfileData = {
  name: 'Chadi Hassen',
  firstName: 'CHADI',
  lastName: 'HASSEN',
  initials: 'CH',
  role: 'SWE / AUDIO',
  location: 'AVAILABLE WORLDWIDE // REMOTE',
  availability: 'OPEN TO SWE & AUDIO-TECH ROLES',
  email: 'chadi@chadihassen.dev',
  tagline:
    'Building low-latency systems, interactive tools, and tactile digital audio instruments.',
  bio: 'Software engineer and audio technologist operating at the intersection of real-time systems, creative tooling, and electronic sound design. Focused on sub-millisecond performance, clean architecture, and interfaces that feel like physical hardware.',
  resumeFileName: 'Chadi_Hassen_Resume_Summary.txt',
  resumeHighlights: [
    'Full-stack & systems software engineering — TypeScript, Rust, C++, real-time graphics & web architectures.',
    'Audio DSP & synthesis — low-latency Web Audio / native audio graphs, modular sound design, generative sequencing.',
    'Product craft — zero-bloat developer interfaces, tactile micro-interactions, and high-throughput visual tools.',
  ],
  skills: {
    swe: [
      'TypeScript',
      'Rust',
      'C++',
      'React',
      'Node.js',
      'WebGL / GLSL',
      'WebAssembly',
      'Systems Design',
      'PostgreSQL',
      'CI/CD',
    ],
    audio: [
      'Web Audio API',
      'Audio DSP',
      'JUCE / VST3',
      'Modular Synthesis',
      'Sound Design',
      'Mixing & Mastering',
      'MIDI / OSC',
      'Ableton Live',
    ],
  },
  socials: [
    { label: 'GITHUB', handle: 'github.com/chadihassen', href: 'https://github.com/chadihassen' },
    {
      label: 'LINKEDIN',
      handle: 'linkedin.com/in/chadihassen',
      href: 'https://linkedin.com/in/chadihassen',
    },
    {
      label: 'SOUNDCLOUD',
      handle: 'soundcloud.com/chadihassen',
      href: 'https://soundcloud.com/chadihassen',
    },
  ],
};

/**
 * 4 Isometric Node Slots (01–02 SWE, 03–04 AUDIO)
 * Replace titles, summaries, stacks, and URLs with your real projects anytime.
 */
export const PROJECTS: PortfolioProject[] = [
  {
    id: 'synthgrid',
    index: '01',
    category: 'SWE',
    title: 'SYNTHGRID',
    subtitle: 'RUST DSP',
    year: '2026',
    role: 'LEAD SYSTEMS ENGINEER',
    summary:
      'Placeholder SWE Slot 01 — Lock-free polyphonic audio graph and modular DSP runtime compiled to native + WebAssembly with zero-allocation audio callbacks.',
    highlights: [
      'SIMD-accelerated oscillator and ladder filter kernels running under 1.8ms round-trip buffer latency.',
      'Deterministic state-snapshot engine enabling instant patch recall and headless regression audio testing.',
      'Hot-reloadable node topology bridged cleanly to a React canvas inspector over shared ring buffers.',
    ],
    stack: ['Rust', 'WebAssembly', 'SIMD', 'AudioWorklet', 'TypeScript'],
    metrics: [
      { label: 'LATENCY', value: '1.8 MS' },
      { label: 'VOICES', value: '64 POLY' },
      { label: 'HEAP ALLOCS', value: '0 / BLOCK' },
    ],
    links: [
      { label: 'SOURCE CODE', href: 'https://github.com/chadihassen' },
      { label: 'ARCHITECTURE NOTES', href: 'https://github.com/chadihassen' },
    ],
    synthPreviewFreqs: [293.66, 349.23, 440.0, 587.33],
    hoverBlipHz: 520,
  },
  {
    id: 'kinetic-os',
    index: '02',
    category: 'SWE',
    title: 'KINETIC OS',
    subtitle: 'WEBGL KERNEL',
    year: '2026',
    role: 'FRONTEND & GRAPHICS ENGINEER',
    summary:
      'Placeholder SWE Slot 02 — High-frame-rate browser workspace and shader compositor engineered for live telemetry visualization and tactile keyboard-first navigation.',
    highlights: [
      'Custom instanced WebGL2 renderer sustaining locked 120 FPS across 40k+ interactive geometry primitives.',
      'Zero-dependency spatial layout engine with deterministic command palette and time-travel undo tree.',
      'Sub-120KB production bundle budget with strict TypeScript contracts and automated visual diff tests.',
    ],
    stack: ['TypeScript', 'WebGL2', 'GLSL', 'React', 'Vite'],
    metrics: [
      { label: 'FRAME RATE', value: '120 FPS' },
      { label: 'BUNDLE', value: '112 KB' },
      { label: 'PRIMITIVES', value: '40K+' },
    ],
    links: [
      { label: 'SOURCE CODE', href: 'https://github.com/chadihassen' },
      { label: 'LIVE BUILD', href: 'https://github.com/chadihassen' },
    ],
    synthPreviewFreqs: [329.63, 440.0, 523.25, 659.25],
    hoverBlipHz: 620,
  },
  {
    id: 'nocturne',
    index: '03',
    category: 'AUDIO',
    title: 'NOCTURNE',
    subtitle: 'MODULAR EP',
    year: '2025',
    role: 'PRODUCER & COMPOSER',
    summary:
      'Placeholder AUDIO Slot 03 — Four-track hybrid hardware/software electronic EP built around generative Euclidean percussion, analog bass architecture, and tape-saturated spaces.',
    highlights: [
      'Recorded live from custom hybrid Eurorack + custom DSP patch bay with zero quantized grid edits.',
      'Engineered spatial stem masters tailored for both club sub-bass translation and binaural headphone clarity.',
      'Paired with a real-time generative visual system reacting directly to sub-60Hz and transient bands.',
    ],
    stack: ['Modular Synth', 'Analog Mixing', 'Custom DSP', 'Spatial Mastering'],
    metrics: [
      { label: 'TRACKS', value: '04 STEMS' },
      { label: 'BPM RANGE', value: '116–128' },
      { label: 'DYNAMIC', value: '-9.2 LUFS' },
    ],
    links: [
      { label: 'STREAM EP', href: 'https://soundcloud.com/chadihassen' },
      { label: 'PATCH NOTES', href: 'https://soundcloud.com/chadihassen' },
    ],
    synthPreviewFreqs: [146.83, 220.0, 261.63, 329.63],
    hoverBlipHz: 392,
  },
  {
    id: 'sub-zero',
    index: '04',
    category: 'AUDIO',
    title: 'SUB-ZERO',
    subtitle: 'SOUND DESIGN',
    year: '2025',
    role: 'LEAD SOUND DESIGNER',
    summary:
      'Placeholder AUDIO Slot 04 — Procedural UI foley, adaptive combat stems, and sub-harmonic synthesizer library designed for interactive games and hardware interfaces.',
    highlights: [
      'Constructed 180+ micro-tactile UI triggers, glitch transitions, and resonant bass impacts from raw synthesis.',
      'Built velocity-mapped interactive audio stems enabling seamless tension transitions without loop seams.',
      'Delivered cleanly tagged 96kHz/24-bit WAV assets alongside lightweight Web Audio procedural equivalents.',
    ],
    stack: ['Procedural Foley', 'FM Synthesis', 'FMOD / Wwise', '96kHz / 24-Bit'],
    metrics: [
      { label: 'ASSETS', value: '180+ SFX' },
      { label: 'SAMPLE RATE', value: '96 KHZ' },
      { label: 'ENGINE', value: 'ADAPTIVE' },
    ],
    links: [
      { label: 'AUDIO REEL', href: 'https://soundcloud.com/chadihassen' },
      { label: 'ASSET SPEC', href: 'https://soundcloud.com/chadihassen' },
    ],
    synthPreviewFreqs: [110.0, 164.81, 220.0, 311.13],
    hoverBlipHz: 311,
  },
];

export const SYNTH_PADS: SynthPadConfig[] = [
  { index: 0, id: 'pad-0', keyHint: 'A', numHint: '1', label: 'KICK', channelName: 'KICK', kind: 'pad' },
  { index: 1, id: 'pad-1', keyHint: 'S', numHint: '2', label: 'SNARE', channelName: 'SNARE', kind: 'pad' },
  { index: 2, id: 'pad-2', keyHint: 'D', numHint: '3', label: 'BASS', channelName: 'BASS', kind: 'pad' },
  { index: 3, id: 'pad-3', keyHint: 'F', numHint: '4', label: 'ARP', channelName: 'ARP', kind: 'pad' },
  { index: 4, id: 'pad-4', keyHint: 'G', numHint: '5', label: 'CHORD', kind: 'knob' },
  { index: 5, id: 'pad-5', keyHint: 'H', numHint: '6', label: 'SHIMMER', kind: 'knob' },
];

export const SYNTH_PRESETS: Record<SynthPatchId, SynthPatchConfig> = {
  ALL: {
    id: 'ALL',
    name: 'MONOLITH HYBRID',
    bpm: 120,
    bassWaveform: 'sawtooth',
    arpWaveform: 'triangle',
    filterCutoff: 1450,
    filterQ: 4.5,
    bassNotes: [38, 0, 38, 0, 41, 0, 38, 43, 38, 0, 36, 0, 41, 0, 45, 0],
    arpNotes: [62, 65, 69, 72, 69, 65, 62, 67, 62, 65, 69, 74, 72, 69, 67, 65],
  },
  SWE: {
    id: 'SWE',
    name: '8-BIT DSP CORE',
    bpm: 126,
    bassWaveform: 'square',
    arpWaveform: 'square',
    filterCutoff: 2400,
    filterQ: 2.2,
    bassNotes: [40, 0, 40, 40, 43, 0, 45, 0, 40, 0, 47, 0, 45, 43, 40, 0],
    arpNotes: [64, 67, 71, 76, 71, 67, 64, 71, 64, 69, 72, 76, 74, 71, 67, 64],
  },
  AUDIO: {
    id: 'AUDIO',
    name: 'ANALOG MODULAR',
    bpm: 116,
    bassWaveform: 'sawtooth',
    arpWaveform: 'sawtooth',
    filterCutoff: 980,
    filterQ: 7.2,
    bassNotes: [36, 0, 0, 36, 39, 0, 41, 0, 36, 0, 36, 43, 41, 0, 39, 0],
    arpNotes: [60, 63, 67, 70, 67, 63, 72, 67, 60, 65, 67, 72, 70, 67, 63, 62],
  },
  SECRET: {
    id: 'SECRET',
    name: 'ANOMALY OVERDRIVE',
    bpm: 132,
    bassWaveform: 'sawtooth',
    arpWaveform: 'square',
    filterCutoff: 2900,
    filterQ: 9.5,
    bassNotes: [38, 50, 38, 41, 38, 50, 45, 43, 38, 50, 38, 48, 45, 43, 41, 40],
    arpNotes: [62, 74, 69, 77, 74, 81, 69, 74, 65, 77, 72, 81, 79, 74, 72, 69],
  },
};

export const ACHIEVEMENTS: Record<AchievementId, AchievementDef> = {
  'signal-live': {
    id: 'signal-live',
    title: 'SIGNAL LIVE',
    description: 'Triggered the monolith synthesizer deck.',
    code: 'ACH // 01',
  },
  'groove-locked': {
    id: 'groove-locked',
    title: 'GROOVE LOCKED',
    description: 'Engaged the 4-channel Web Audio loop engine.',
    code: 'ACH // 02',
  },
  speedrunner: {
    id: 'speedrunner',
    title: 'SPEEDRUNNER',
    description: 'Entered Fast Mode recruiter overview.',
    code: 'ACH // 03',
  },
  'anomaly-found': {
    id: 'anomaly-found',
    title: 'ANOMALY FOUND',
    description: 'Unlocked secret Overdrive Arp via orbiting cube.',
    code: 'ACH // 04',
  },
  'signal-corrupted': {
    id: 'signal-corrupted',
    title: 'SIGNAL CORRUPTED',
    description: 'Activated Konami Code Overclock sequence.',
    code: 'ACH // 05',
  },
};

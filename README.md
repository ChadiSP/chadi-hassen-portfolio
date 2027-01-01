# CHADI HASSEN — SWE / AUDIO

Interactive isometric portfolio and native Web Audio API synthesizer built with **Vite + React + TypeScript + Tailwind CSS**.

**Live Site:** https://chadisp.github.io/chadi-hassen-portfolio/

## Highlights
- **Cursor-Reactive Void & 2.5D Parallax:** 30° isometric spotlight grid with 3-layer mouse-driven depth.
- **Playable Central Monolith:** Clickable deck pads (`A–H` / `1–6`), 4-channel lookahead `[LOOP]` sequencer (`KICK` / `SNARE` / `BASS` / `ARP`), and real-time `AnalyserNode` waveform visualizer.
- **Floating Isometric Project Nodes (`01`–`04`):** Z-axis hover lift, animated signal-trace pulses into the monolith, cyber-pixel scramble, dual-class `SWE / AUDIO` filtering, and slide-over detail inspector.
- **Fast Mode & Secrets:** One-click `[FAST MODE]` recruiter view, clickable orbiting satellite mini-cubes, Konami Code Overclock mode, and micro-achievement notifications.

## Quick Customization
Swap personal details, bio, email, links, skills, and project slots (`01`–`04`) in a single file:

```
src/data/portfolio.ts
```

## Development
```bash
npm install
npm run dev      # Start local dev server
npm run build    # Type-check & build production bundle
npm run lint     # Run oxlint
```

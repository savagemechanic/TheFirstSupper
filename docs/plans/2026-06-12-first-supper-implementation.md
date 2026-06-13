# The First Supper Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a first playable Three.js rooftop restaurant scene in Lagos where ten archetypal figures question a central young girl and the city transforms into recognition.

**Architecture:** Use Vite, React, React Three Fiber, Drei, and postprocessing. Keep narrative state in plain TypeScript data/helpers so tests can verify the archetype contract and transformation progression without depending on WebGL.

**Tech Stack:** React 19, TypeScript, Three.js, @react-three/fiber, @react-three/drei, @react-three/postprocessing, Vitest, Playwright.

---

### Task 1: Scene Model

**Files:**
- Create: `src/data/archetypes.ts`
- Create: `src/world/progression.ts`
- Test: `src/data/archetypes.test.ts`

**Steps:**
1. Write failing tests for the ten archetypes, Lagos rooftop transformation beats, and finale progression.
2. Run `npm test -- --run` and confirm the imports fail because production files do not exist yet.
3. Implement the minimal data/helper modules.
4. Run `npm test -- --run` and confirm the scene model passes.

### Task 2: Three.js World

**Files:**
- Replace: `src/App.tsx`
- Replace: `src/App.css`
- Replace: `src/index.css`
- Create: `src/world/FirstSupperScene.tsx`
- Create: `src/world/CameraRig.tsx`
- Create: `src/world/Lighting.tsx`
- Create: `src/world/RooftopRestaurant.tsx`
- Create: `src/world/DinnerTable.tsx`
- Create: `src/world/Characters.tsx`
- Create: `src/world/TableObjects.tsx`
- Create: `src/world/TransformationEffects.tsx`
- Create: `src/ui/DialoguePanel.tsx`
- Create: `src/ui/ProgressRail.tsx`

**Steps:**
1. Build the rooftop terrace, skyline, lagoon shimmer, table, candles, table objects, and archetype figures using procedural geometry.
2. Add click interactions and dialogue state.
3. Add progressive lighting, skyline, object glow, and finale state.
4. Keep the first screen as the actual full-screen experience.

### Task 3: Verification

**Files:**
- Create: `scripts/verify-scene.mjs`

**Steps:**
1. Run `npm test -- --run`.
2. Run `npm run build`.
3. Start the dev server.
4. Run a Playwright script against desktop and mobile viewports that verifies the canvas is nonblank and captures screenshots.
5. Leave the dev server running and report the local URL.

# Focused Recognition Flow Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the ten-archetype dinner ritual with one questioner, one exact question, the girl's answer and continuation, a shock pause, and an Olive-centered recognition moment.

**Architecture:** Move narrative text and phase order into `src/data/exchange.ts`. Drive `App`, `DialoguePanel`, `Characters`, and scene effects from a linear `ExchangePhase` state machine instead of `activeIndex` and `answeredIndexes`.

**Tech Stack:** React 19, TypeScript, Three.js, React Three Fiber, Drei, Vitest, Playwright.

---

### Task 1: Exchange Model Tests

**Files:**
- Create: `src/data/exchange.test.ts`
- Delete: `src/data/archetypes.test.ts`

**Steps:**
1. Write tests for the exact question, exact answer, exact continuation, Olive, the phase order, and absence of old archetype labels.
2. Run `npm test -- --run` and verify the new exchange import fails before implementation.
3. Implement `src/data/exchange.ts`.
4. Run `npm test -- --run` and verify the model tests pass.

### Task 2: Linear UI Tests

**Files:**
- Modify: `src/ui/DialoguePanel.test.tsx`
- Modify: `src/ui/DialoguePanel.tsx`

**Steps:**
1. Rewrite the dialogue panel test around the `idle -> question -> answer -> shock -> continuation -> recognition` flow.
2. Run the test and verify it fails against the old props.
3. Implement the new dialogue panel props and rendering.
4. Run the full test suite.

### Task 3: Scene Refactor

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/world/FirstSupperScene.tsx`
- Modify: `src/world/Characters.tsx`
- Modify: `src/world/TransformationEffects.tsx`
- Modify: `src/world/progression.ts`
- Modify: `src/App.css`
- Delete or stop using: `src/ui/ProgressRail.tsx`
- Delete: `src/data/archetypes.ts`

**Steps:**
1. Replace archetype state with phase state.
2. Render one clickable questioner, the central girl, Olive, and silent witnesses.
3. Add shock posture and Olive-centered recognition light.
4. Run tests, lint, build, and Playwright canvas verification.

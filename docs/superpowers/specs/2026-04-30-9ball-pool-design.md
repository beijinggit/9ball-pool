# 9-Ball Pool Game Design Spec

## Overview

A 9-ball pool game built with HTML5 Canvas 2D and a custom physics engine. Supports AI versus player and local two-player modes. Full physics simulation including spin, cushion elasticity, cloth friction, and angular momentum transfer. 2.5D visual style with radial gradient ball rendering.

## Tech Stack

- **Platform:** Web (HTML5 Canvas 2D)
- **Physics:** Custom-built engine (no third-party dependency)
- **Language:** Vanilla JavaScript (ES modules)
- **Rendering:** Canvas 2D with requestAnimationFrame at 60fps, physics sub-stepping at 240Hz

## Project Structure

```
台球/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js             # Entry point, game loop
│   ├── Game.js             # State machine
│   ├── Table.js            # Table geometry
│   ├── Ball.js             # Ball data model
│   ├── physics/
│   │   ├── PhysicsEngine.js
│   │   ├── Collision.js    # Ball-ball collision with spin
│   │   ├── Cushion.js      # Cushion rebound
│   │   ├── Pocket.js       # Pocket detection
│   │   └── Friction.js     # Cloth friction & spin decay
│   ├── render/
│   │   ├── Renderer.js     # Main render controller
│   │   ├── TableRenderer.js
│   │   ├── BallRenderer.js # 2.5D ball with stripe/solid
│   │   └── CueRenderer.js  # Aiming line, power bar
│   ├── input/
│   │   └── InputManager.js # Mouse events
│   ├── ai/
│   │   └── AIPlayer.js
│   └── audio/
│       └── SoundManager.js # Optional, deferred
```

## Core Loop

```
Input → Game(state) → Physics(step at 240Hz) → Render(draw) → repeat
```

requestAnimationFrame-driven, fixed-timestep physics.

## 9-Ball Rules

- Balls 1-9 racked in diamond: 1 at apex, 9 in center
- Each shot must strike the lowest-numbered ball first
- Any legal pocket continues the turn; otherwise switch player
- Pocketing the 9 ball legally wins
- Fouls (cue ball pockets, wrong ball first, no cushion contact, ball off table) → opponent gets ball-in-hand (free placement anywhere)
- Win condition: 9 ball pocketed on a legal shot

## State Machine

```
RACKING → AIMING → SHOOTING → SIMULATING
                            ↑         ↓
TURN_END ←────────────── POCKETED ←─┘
    ↓ (foul or no pocket)
SWITCH_PLAYER (or FREE_BALL if foul)
    ↓
AIMING
```

## UI Layout (Option B)

```
┌──────────────────────────────────┐
│  Player 1 🔴   3-2   Player 2 🔵  │  ← Top bar: score + target indicator
├──────────────────────────────────┤
│                                  │
│         Canvas (table)           │  ← Full-width play area
│                                  │
├──────────────────────────────────┤
│   [Power: ████░░]    [New Game]    │  ← Bottom controls
└──────────────────────────────────┘
```

## Physics Engine

### Ball-Ball Collision

- Discrete collision detection per pair (distance ≤ 2R)
- Resolve velocity into normal (elastic) and tangential (spin-affected) components
- Contact point relative velocity includes spin contribution: `v_rel = Δv_center + R × (ω_a + ω_b)`

### Spin Model

- Scalar angular velocity ω per ball (positive = clockwise)
- Side-spin (english) applied via offset cue strike, producing initial ω
- Spin affects cushion rebound angle and ball-ball energy transfer

### Cloth Friction (Friction.js)

- Linear deceleration: `v -= μ_linear · v · dt` (μ ≈ 0.15–0.3)
- Angular deceleration: `ω -= μ_angular · ω · dt` (slower than linear)
- Static friction preventer: stop ball when |v| falls below threshold

### Cushion Rebound (Cushion.js)

- Cushions modeled as line segments
- Normal velocity reversed with restitution coefficient e ≈ 0.7–0.85
- Tangential velocity corrected by friction at contact point
- Spin at contact modifies rebound angle

### Pocket Detection (Pocket.js)

- 6 pockets modeled as circular zones with radius slightly larger than ball radius
- Ball center enters zone + speed below threshold → pocketed
- Gravity assist: ball pulled into pocket when in approach hemisphere (prevents lip-out jitter)

### Numerical Stability

- 240Hz fixed-timestep sub-stepping (4 steps per frame at 60fps)
- Prevent interpenetration for fast-moving balls
- Out-of-bounds check per step

## Rendering

### Ball Rendering (2.5D)

- Radial gradient: light source at upper-left (34%, 34%)
- Shadow below ball (translate Y + blur)
- Solid balls (1–8): uniform base color + highlight + number circle
- Stripe balls (9): yellow base + white equatorial band + number circle (9-ball is the only stripe ball in 9-ball)
- Cue ball: white gradient, no number

### Table Rendering

- Green felt with subtle noise/darkening toward edges
- Brown wooden rails with rounded corners
- 6 black pockets
- Head string line, foot spot, center spot markers

### Aiming Display

- Solid line from cue ball through contact point
- Dashed line from target ball to intended pocket
- Ghost ball preview at contact position

### Power Control (Option B: Power Bar)

- Bottom bar with green→yellow→red gradient
- Bar oscillates when shooting phase active
- Click to stop and set power level
- Visual feedback: cue stick draw distance proportional to power

## Input

- **Aim:** Mouse position relative to cue ball determines aim direction
- **Power:** Power bar oscillation, click to set
- **Spin:** Optional — click position on cue ball surface determines spin offset (top/bottom/left/right)
- **Release:** Click on power bar fires the shot

## AI Player (AIPlayer.js)

### Decision Pipeline

1. Scan table → find lowest-numbered ball (target by rule)
2. Evaluate 6 pockets → rank by distance + path to target
3. Shot planning:
   - Direct shot feasible → compute contact point, angle, power
   - Blocked → try 1-cushion, then 2-cushion kick shots
   - No offensive option → safety (hide cue ball behind obstacles)
4. Power: soft for close pockets, firm for distance
5. English: control cue ball position, avoid scratches

### Difficulty Levels

| Level  | Aim Error | Power Error | Capabilities                      |
|--------|-----------|-------------|-----------------------------------|
| Easy   | ±5°       | ±15%        | Direct shots only                 |
| Medium | ±2°       | ±8%         | 1-cushion kicks, basic positioning|
| Hard   | ±0.5°     | ±3%         | Multi-cushion, precise cue control|

## Game Modes

- **vs AI:** Player selects difficulty, plays against AI
- **Local 2P:** Two players alternate on same device

## Out of Scope (v1)

- Network multiplayer
- Sound effects (deferred)
- Tournament/bracket mode
- Ball animation / spin visualization on ball surface
- Save/load game state (beyond current session)

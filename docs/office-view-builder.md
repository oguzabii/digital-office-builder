# Office View & Builder

The Office View (`/office`) is the wow factor of Digital Office Builder. It is a
**visual office**, not a dashboard: departments are rooms, AI workers sit in
them, and furniture/decor make it feel like a real space.

## v0.1.1 realism upgrade

To move away from a flat "UI grid", the floor now uses:

- a **tiled floor** background (`.office-floor`) with a soft inset shadow;
- **room-like zones** (`.office-room`) with wall borders, a colored accent tab
  per department and a layered shadow;
- **worker desks** — each worker is an avatar on a small wooden desk
  (`.office-desk`) with a status-colored ring (active workers pulse/glow);
- locked departments shown as dashed "unbuilt" rooms.

These are pure CSS/HTML/Tailwind (no game engine, no new dependency). Edit Mode
still adds/moves/removes furniture and assigns workers to rooms.

## Layout

The office floor is a responsive canvas (16:10, horizontally scrollable on small
screens) with a subtle grid texture. Departments are laid out as the spec
describes:

- **Top:** CEO Control Panel / Büro-Leitung (full-width band).
- **Row 1:** Sales, Customer Success, Product & Growth, Finance & Control.
- **Row 2:** Security & Infrastructure, Data Intelligence, Partnerships,
  Strategy & Expansion.

Each department zone shows its bilingual name, glyph, accent color, assigned
workers (avatars), worker count and status. Departments above the current plan
show a **locked / upgrade** state.

Department and accent definitions live in `src/lib/departments.ts`.

## Two modes

The mode is ephemeral view state in `OfficeStateProvider` (`mode`,
`setMode`).

### Live Mode
- Shows current worker status (active workers pulse).
- Shows which departments are active and how many workers they hold.
- Reads, never edits — it feels like the office is working.

### Edit Mode
- A toolbar to **add furniture/decor** items.
- **Drag to move** any item (pointer drag, snapped to a percentage grid).
- **× to delete** an item.
- Click a department to open its panel and **assign / remove workers**
  (respecting the plan's worker limit). Workers can be added to the office and
  placed in a specific department from here.
- **Reset layout** restores the furnished default floor.

## Items (`src/lib/office-layout.ts`)

Placeable item types: `desk`, `chair`, `sofa`, `meeting_table`, `reception`,
`shelf`, `plant`, `vase`, `window`, `glass_wall`, `decor`. (`worker` is a
modeled type too, but workers are assigned to departments rather than dropped as
loose items.) Some items are plan-gated (e.g. meeting table from Starter, glass
wall from Pro).

Each item stores its type and a centre position as a **percentage** of the
canvas (`x`, `y`), so layouts stay correct at any size. `createDefaultLayout()`
seeds a furnished floor (windows, plants, reception, a lounge) so the office is
never empty. The layout is saved to `localStorage` as part of `OfficeState`.

## Workers (`src/lib/workers.ts`)

Ten digital workers, each with a German label, home department, avatar, sample
tasks, a minimum plan and a base status. Statuses: **aktiv, bereit, wartet,
Freigabe nötig, gesperrt**. The effective status shown in Live Mode is computed
from the plan and whether the worker is in the office
(`effectiveWorkerStatus`).

Workers appear in onboarding, the dashboard, the Workers catalog and on the
office floor — all from the same catalog.

## Side panel

The Office View has a context-aware side panel:
- **No selection:** office status summary (worker count, active departments,
  plan) and a list of locked departments with an upgrade link.
- **Department selected:** department detail; in Edit Mode it becomes the
  worker-assignment panel (workers here + add candidates).

## Persistence

Furniture positions and worker assignments are part of `OfficeState` and persist
to `localStorage`. No backend is required for the builder in v0.1; the shapes
are ready to move to Supabase later.

/**
 * Office layout model — the furniture and decor placed on the office floor.
 *
 * Department zones are structural (rendered from `departments.ts`); the items
 * here are the movable furniture/decor the user adds in Edit Mode. Positions
 * are stored as percentages of the canvas (x/y = item centre) so the layout
 * stays correct at any canvas size.
 */

import type { PlanId } from "./pricing";

export type OfficeItemType =
  | "desk"
  | "chair"
  | "sofa"
  | "plant"
  | "vase"
  | "window"
  | "glass_wall"
  | "meeting_table"
  | "reception"
  | "shelf"
  | "decor"
  | "worker";

export interface PlacedItem {
  id: string;
  type: OfficeItemType;
  /** Centre X as a percentage of canvas width (0–100). */
  x: number;
  /** Centre Y as a percentage of canvas height (0–100). */
  y: number;
}

export interface ItemTypeMeta {
  type: OfficeItemType;
  labelDe: string;
  /** Base width in px (canvas scales it responsively). */
  w: number;
  /** Base height in px. */
  h: number;
  /** Fill colour for the shape body. */
  fill: string;
  /** Corner radius in px. */
  radius: number;
  /** Optional emoji rendered on top of the shape. */
  glyph?: string;
  category: "furniture" | "decor" | "structure" | "people";
  /** Whether it can be added from the Edit Mode toolbar. */
  placeable: boolean;
  /** Minimum plan required to place this item (locked otherwise). */
  minPlan?: PlanId;
}

export const ITEM_TYPES: Record<OfficeItemType, ItemTypeMeta> = {
  desk: {
    type: "desk",
    labelDe: "Schreibtisch",
    w: 66,
    h: 40,
    fill: "#d8c19c",
    radius: 8,
    category: "furniture",
    placeable: true,
  },
  chair: {
    type: "chair",
    labelDe: "Stuhl",
    w: 30,
    h: 30,
    fill: "#aeb6c4",
    radius: 8,
    category: "furniture",
    placeable: true,
  },
  sofa: {
    type: "sofa",
    labelDe: "Sofa",
    w: 96,
    h: 44,
    fill: "#8fa6c4",
    radius: 14,
    category: "furniture",
    placeable: true,
  },
  meeting_table: {
    type: "meeting_table",
    labelDe: "Besprechungstisch",
    w: 112,
    h: 60,
    fill: "#c7b083",
    radius: 16,
    category: "furniture",
    placeable: true,
    minPlan: "starter",
  },
  reception: {
    type: "reception",
    labelDe: "Empfang",
    w: 92,
    h: 50,
    fill: "#e3d7bf",
    radius: 12,
    glyph: "🛎️",
    category: "structure",
    placeable: true,
  },
  shelf: {
    type: "shelf",
    labelDe: "Regal",
    w: 72,
    h: 26,
    fill: "#c9b291",
    radius: 6,
    glyph: "📚",
    category: "furniture",
    placeable: true,
  },
  window: {
    type: "window",
    labelDe: "Fenster",
    w: 74,
    h: 16,
    fill: "#bfe1f2",
    radius: 4,
    category: "structure",
    placeable: true,
  },
  glass_wall: {
    type: "glass_wall",
    labelDe: "Glaswand",
    w: 16,
    h: 92,
    fill: "rgba(149, 206, 234, 0.55)",
    radius: 4,
    category: "structure",
    placeable: true,
    minPlan: "pro",
  },
  plant: {
    type: "plant",
    labelDe: "Pflanze",
    w: 38,
    h: 38,
    fill: "transparent",
    radius: 0,
    glyph: "🪴",
    category: "decor",
    placeable: true,
  },
  vase: {
    type: "vase",
    labelDe: "Vase",
    w: 30,
    h: 30,
    fill: "transparent",
    radius: 0,
    glyph: "🏺",
    category: "decor",
    placeable: true,
  },
  decor: {
    type: "decor",
    labelDe: "Deko",
    w: 38,
    h: 38,
    fill: "transparent",
    radius: 0,
    glyph: "🖼️",
    category: "decor",
    placeable: true,
  },
  worker: {
    type: "worker",
    labelDe: "Mitarbeiter",
    w: 40,
    h: 40,
    fill: "transparent",
    radius: 0,
    category: "people",
    // Workers are assigned to departments, not dropped as loose items.
    placeable: false,
  },
};

/** Item types offered in the Edit Mode toolbar, in display order. */
export const PLACEABLE_ITEMS: OfficeItemType[] = [
  "desk",
  "chair",
  "sofa",
  "meeting_table",
  "reception",
  "shelf",
  "plant",
  "vase",
  "window",
  "glass_wall",
  "decor",
];

let itemCounter = 0;

/** Creates a new placed item with a unique id. */
export function makeItem(type: OfficeItemType, x: number, y: number): PlacedItem {
  itemCounter += 1;
  const id = `item-${Date.now().toString(36)}-${itemCounter}`;
  return { id, type, x: clampPct(x), y: clampPct(y) };
}

export function clampPct(value: number): number {
  return Math.max(2, Math.min(98, Math.round(value * 10) / 10));
}

/**
 * A furnished starter floor — windows along the top, plants in the corners,
 * a reception desk and a small lounge — so the office never looks empty.
 */
export function createDefaultLayout(): PlacedItem[] {
  const seed: Array<[OfficeItemType, number, number]> = [
    ["window", 30, 3],
    ["window", 45, 3],
    ["window", 60, 3],
    ["window", 70, 3],
    ["reception", 9, 10],
    ["vase", 92, 9],
    ["plant", 4, 40],
    ["plant", 96, 40],
    ["plant", 4, 95],
    ["plant", 96, 95],
    ["sofa", 50, 56],
    ["meeting_table", 50, 95],
  ];
  return seed.map(([type, x, y]) => makeItem(type, x, y));
}

import { PARTS_ATTENTION } from "./attention";
import { PARTS_CODES } from "./codes";
import { PARTS_DECODE } from "./decode";
import { PARTS_DEV } from "./dev";
import { PARTS_GONE } from "./gone";
import { PARTS_MAC } from "./mac";
import type { ToolParts } from "./parts";

export const PARTS: Record<string, ToolParts> = { ...PARTS_GONE, ...PARTS_ATTENTION, ...PARTS_CODES, ...PARTS_DECODE, ...PARTS_MAC, ...PARTS_DEV };

import { TOOLS_ATTENTION } from "./attention";
import { TOOLS_CODES } from "./codes";
import { TOOLS_DECODE } from "./decode";
import { TOOLS_DEV } from "./dev";
import { TOOLS_GONE } from "./gone";
import { TOOLS_MAC } from "./mac";
export { GROUPS, type GroupId, type ToolMeta } from "./types";

export const TOOLS = [...TOOLS_GONE, ...TOOLS_ATTENTION, ...TOOLS_CODES, ...TOOLS_DECODE, ...TOOLS_MAC, ...TOOLS_DEV];
export const toolBySlug = (slug: string) => TOOLS.find((t) => t.slug === slug);

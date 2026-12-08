import type { ToolParts } from "../parts";
import { CharLimits, CharLimitsGuide, CharLimitsPreview } from "./char-limits";
import { NotificationPreview, NotificationPreviewGuide, NotificationPreviewPreview } from "./notification-preview";
import { OsascriptGenerator, OsascriptGuide, OsascriptPreview } from "./osascript";

export const PARTS_DEV: Record<string, ToolParts> = {
  "macos-notification-preview": { Tool: NotificationPreview, Guide: NotificationPreviewGuide, Preview: NotificationPreviewPreview },
  "push-notification-character-limits": { Tool: CharLimits, Guide: CharLimitsGuide, Preview: CharLimitsPreview },
  "osascript-notification-generator": { Tool: OsascriptGenerator, Guide: OsascriptGuide, Preview: OsascriptPreview },
};

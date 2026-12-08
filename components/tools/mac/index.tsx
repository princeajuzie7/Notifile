import type { ToolParts } from "../parts";
import { FocusVsDnd, FocusVsDndGuide, FocusVsDndPreview } from "./focus-vs-dnd";
import { FullDiskAccess, FullDiskAccessGuide, FullDiskAccessPreview } from "./full-disk-access";
import { SettingsChecklist, SettingsChecklistGuide, SettingsChecklistPreview } from "./settings-checklist";
import { Shortcuts, ShortcutsGuide, ShortcutsPreview } from "./shortcuts";

export const PARTS_MAC: Record<string, ToolParts> = {
  "full-disk-access-guide": { Tool: FullDiskAccess, Guide: FullDiskAccessGuide, Preview: FullDiskAccessPreview },
  "mac-notification-settings-checklist": { Tool: SettingsChecklist, Guide: SettingsChecklistGuide, Preview: SettingsChecklistPreview },
  "focus-vs-do-not-disturb": { Tool: FocusVsDnd, Guide: FocusVsDndGuide, Preview: FocusVsDndPreview },
  "notification-center-shortcuts": { Tool: Shortcuts, Guide: ShortcutsGuide, Preview: ShortcutsPreview },
};

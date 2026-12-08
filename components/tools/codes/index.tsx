import type { ToolParts } from "../parts";
import { BackupChecklist, BackupChecklistGuide, BackupChecklistPreview } from "./backup-checklist";
import { CodeExtractor, CodeExtractorGuide, CodeExtractorPreview } from "./code-extractor";
import { CodeScamChecker, CodeScamGuide, CodeScamPreview } from "./code-scam";
import { ScamTextChecker, ScamTextGuide, ScamTextPreview } from "./scam-text";

export const PARTS_CODES: Record<string, ToolParts> = {
  "verification-code-scam-checker": { Tool: CodeScamChecker, Guide: CodeScamGuide, Preview: CodeScamPreview },
  "verification-code-extractor": { Tool: CodeExtractor, Guide: CodeExtractorGuide, Preview: CodeExtractorPreview },
  "scam-text-checker": { Tool: ScamTextChecker, Guide: ScamTextGuide, Preview: ScamTextPreview },
  "2fa-backup-checklist": { Tool: BackupChecklist, Guide: BackupChecklistGuide, Preview: BackupChecklistPreview },
};

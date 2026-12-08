import type { ToolParts } from "../parts";
import { DeletedWhatsApp, DeletedWhatsAppGuide, DeletedWhatsAppPreview } from "./deleted-whatsapp";
import { HowLong, HowLongGuide, HowLongPreview } from "./how-long";
import { MacHistory, MacHistoryGuide, MacHistoryPreview } from "./mac-history";
import { ReadWithoutSeen, ReadWithoutSeenGuide, ReadWithoutSeenPreview } from "./read-without-seen";

export const PARTS_GONE: Record<string, ToolParts> = {
  "mac-notification-history": { Tool: MacHistory, Guide: MacHistoryGuide, Preview: MacHistoryPreview },
  "deleted-whatsapp-message-checker": { Tool: DeletedWhatsApp, Guide: DeletedWhatsAppGuide, Preview: DeletedWhatsAppPreview },
  "how-long-mac-keeps-notifications": { Tool: HowLong, Guide: HowLongGuide, Preview: HowLongPreview },
  "read-without-seen": { Tool: ReadWithoutSeen, Guide: ReadWithoutSeenGuide, Preview: ReadWithoutSeenPreview },
};

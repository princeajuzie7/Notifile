import type { ToolParts } from "../parts";
import { BankAlertDecoder, BankAlertGuide, BankAlertPreview } from "./bank-alert";
import { NotificationClassifier, NotificationClassifierGuide, NotificationClassifierPreview } from "./classifier";
import { PushGraderGuide, PushGraderPreview, PushNotificationGrader } from "./push-grader";
import { TrackingGuide, TrackingNumberFinder, TrackingPreview } from "./tracking";

export const PARTS_DECODE: Record<string, ToolParts> = {
  "notification-classifier": { Tool: NotificationClassifier, Guide: NotificationClassifierGuide, Preview: NotificationClassifierPreview },
  "bank-alert-decoder": { Tool: BankAlertDecoder, Guide: BankAlertGuide, Preview: BankAlertPreview },
  "tracking-number-finder": { Tool: TrackingNumberFinder, Guide: TrackingGuide, Preview: TrackingPreview },
  "push-notification-grader": { Tool: PushNotificationGrader, Guide: PushGraderGuide, Preview: PushGraderPreview },
};

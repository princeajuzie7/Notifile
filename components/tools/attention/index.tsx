import type { ToolParts } from "../parts";
import { FocusPlanner, FocusPlannerGuide, FocusPlannerPreview } from "./focus-planner";
import { InterruptionQuiz, InterruptionQuizGuide, InterruptionQuizPreview } from "./interruption-quiz";
import { NoisiestApps, NoisiestAppsGuide, NoisiestAppsPreview } from "./noisiest-apps";
import { NotificationCost, NotificationCostGuide, NotificationCostPreview } from "./notification-cost";
import { NotificationWrapped, NotificationWrappedGuide, NotificationWrappedPreview } from "./notification-wrapped";
import { PerDay, PerDayGuide, PerDayPreview } from "./per-day";

export const PARTS_ATTENTION: Record<string, ToolParts> = {
  "notification-cost-calculator": { Tool: NotificationCost, Guide: NotificationCostGuide, Preview: NotificationCostPreview },
  "interruption-score-quiz": { Tool: InterruptionQuiz, Guide: InterruptionQuizGuide, Preview: InterruptionQuizPreview },
  "notification-wrapped": { Tool: NotificationWrapped, Guide: NotificationWrappedGuide, Preview: NotificationWrappedPreview },
  "focus-schedule-planner": { Tool: FocusPlanner, Guide: FocusPlannerGuide, Preview: FocusPlannerPreview },
  "noisiest-apps-ranking": { Tool: NoisiestApps, Guide: NoisiestAppsGuide, Preview: NoisiestAppsPreview },
  "notifications-per-day-calculator": { Tool: PerDay, Guide: PerDayGuide, Preview: PerDayPreview },
};

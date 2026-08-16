import type { NotificationService } from "./types";
import { consoleNotificationService } from "./consoleDriver";

export * from "./types";

export function getNotificationService(): NotificationService {
  // NOTIFICATIONS_DRIVER will select a real provider (e.g. Twilio) once credentials are supplied.
  return consoleNotificationService;
}

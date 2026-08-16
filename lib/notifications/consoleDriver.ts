import type { NotificationService, NotificationPayload, NotificationResult } from "./types";

export const consoleNotificationService: NotificationService = {
  async send(payload: NotificationPayload): Promise<NotificationResult> {
    console.log(`[notifications:console] ${payload.channel} -> ${payload.to}: ${payload.message}`);
    return { status: "SKIPPED", errorMessage: "Console driver does not send real notifications." };
  },
};

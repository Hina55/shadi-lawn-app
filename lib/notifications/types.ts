export type NotificationChannel = "WHATSAPP" | "SMS";

export type NotificationPayload = {
  to: string;
  channel: NotificationChannel;
  message: string;
};

export type NotificationResult = {
  status: "SENT" | "FAILED" | "SKIPPED";
  errorMessage?: string;
};

export interface NotificationService {
  send(payload: NotificationPayload): Promise<NotificationResult>;
}

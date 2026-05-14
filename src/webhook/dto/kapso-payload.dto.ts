export interface KapsoMediaItem {
  url?: string;
  mime_type?: string;
  type?: 'image' | 'document' | 'audio' | 'voice';
}

export interface KapsoIncomingMessage {
  message_id: string;
  phone: string;
  text?: string;
  media?: KapsoMediaItem[];
  timestamp?: number;
}

export interface KapsoWebhookBody {
  event?: string;
  message?: KapsoIncomingMessage;
  // Some providers wrap differently — accept both
  message_id?: string;
  phone?: string;
  text?: string;
  media?: KapsoMediaItem[];
}

export function normalizePayload(body: KapsoWebhookBody): KapsoIncomingMessage | null {
  if (body.message?.message_id && body.message.phone) return body.message;
  if (body.message_id && body.phone) {
    return {
      message_id: body.message_id,
      phone: body.phone,
      text: body.text,
      media: body.media,
    };
  }
  return null;
}

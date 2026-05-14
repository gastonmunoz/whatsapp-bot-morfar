import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class KapsoClient {
  private readonly logger = new Logger(KapsoClient.name);

  async sendText(phone: string, text: string): Promise<void> {
    const apiKey = process.env.KAPSO_API_KEY;
    const baseUrl = process.env.KAPSO_BASE_URL ?? 'https://api.kapso.ai';
    const phoneNumberId = process.env.KAPSO_PHONE_NUMBER_ID;

    if (!apiKey || !phoneNumberId) {
      this.logger.warn('Kapso creds missing, skipping send');
      return;
    }

    try {
      await axios.post(
        `${baseUrl}/v1/messages`,
        {
          phone_number_id: phoneNumberId,
          to: phone,
          type: 'text',
          text: { body: text },
        },
        {
          headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
          timeout: 10_000,
        },
      );
    } catch (e) {
      this.logger.error(`kapso send failed: ${(e as Error).message}`);
    }
  }
}

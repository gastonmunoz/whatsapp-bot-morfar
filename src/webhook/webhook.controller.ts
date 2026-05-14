import { Body, Controller, Headers, HttpCode, HttpException, HttpStatus, Logger, Post } from '@nestjs/common';
import * as crypto from 'crypto';
import { WebhookService } from './webhook.service';
import { StateService } from '../state/state.service';
import { KapsoClient } from '../kapso/kapso.client';
import { normalizePayload, type KapsoWebhookBody } from './dto/kapso-payload.dto';

@Controller('api')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(
    private readonly webhook: WebhookService,
    private readonly state: StateService,
    private readonly kapso: KapsoClient,
  ) {}

  @Post('webhook')
  @HttpCode(200)
  async receive(@Body() body: KapsoWebhookBody, @Headers('x-kapso-signature') signature?: string) {
    const secret = process.env.KAPSO_WEBHOOK_SECRET;
    if (secret) {
      if (!signature) throw new HttpException('missing signature', HttpStatus.UNAUTHORIZED);
      const expected = crypto.createHmac('sha256', secret).update(JSON.stringify(body)).digest('hex');
      const a = Buffer.from(expected);
      const b = Buffer.from(signature);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        throw new HttpException('invalid signature', HttpStatus.UNAUTHORIZED);
      }
    }

    const msg = normalizePayload(body);
    if (!msg) return { ok: true, skipped: 'no message' };
    if (this.state.isDuplicate(msg.message_id)) return { ok: true, skipped: 'duplicate' };

    const result = await this.webhook.process(msg);
    await this.kapso.sendText(msg.phone, result.bot_response);
    return { ok: true };
  }

  @Post('test')
  @HttpCode(200)
  async test(@Body() body: { phone?: string; message?: string; image_url?: string }) {
    const phone = body.phone ?? '+5491150000000';
    const message = body.message ?? '';
    const result = await this.webhook.process({
      message_id: `test-${Date.now()}`,
      phone,
      text: message,
      media: body.image_url ? [{ url: body.image_url, type: 'image', mime_type: 'image/jpeg' }] : undefined,
    });
    return { ok: true, ...result };
  }
}

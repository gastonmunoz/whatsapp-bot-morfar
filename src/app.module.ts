import { Module } from '@nestjs/common';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { WebhookController } from './webhook/webhook.controller';
import { WebhookService } from './webhook/webhook.service';
import { StateService } from './state/state.service';
import { IntentService } from './intent/intent.service';
import { LlmService } from './llm/llm.service';
import { VisionService } from './media/vision.service';
import { AudioService } from './media/audio.service';
import { KapsoClient } from './kapso/kapso.client';
import { HealthController } from './health/health.controller';

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 30 }]),
  ],
  controllers: [WebhookController, HealthController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    WebhookService,
    StateService,
    IntentService,
    LlmService,
    VisionService,
    AudioService,
    KapsoClient,
  ],
})
export class AppModule {}

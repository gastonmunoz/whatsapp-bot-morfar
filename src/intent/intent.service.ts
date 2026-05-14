import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../llm/llm.service';
import { INTENTS, INTENT_DESCRIPTIONS, Intent } from './intents.config';

@Injectable()
export class IntentService {
  private readonly logger = new Logger(IntentService.name);

  constructor(private readonly llm: LlmService) {}

  async classify(message: string, hasMedia: boolean): Promise<Intent> {
    const trimmed = message.trim().toLowerCase();
    if (!trimmed && hasMedia) return 'analyze_fridge';
    if (/^(hola|buenas|buen dia|buenos dias|hey|holis|que tal|ola)/.test(trimmed)) return 'greeting';
    if (hasMedia && trimmed.length < 40) return 'analyze_fridge';
    if (/^[123]$/.test(trimmed) || /paso a paso|dame la receta|receta de|como (la|lo) hago/.test(trimmed)) return 'recipe_detail';

    const sys = `Sos un clasificador de intents para un bot chef de heladera AR. Devolves SOLO el nombre del intent.\nIntents validos:\n${INTENTS.map((i) => `- ${i}: ${INTENT_DESCRIPTIONS[i]}`).join('\n')}`;
    const user = `Mensaje del usuario: """${message}"""\nTiene archivo adjunto: ${hasMedia ? 'si' : 'no'}\nIntent:`;

    try {
      const out = await this.llm.haiku(sys, user, 20);
      const cleaned = out.trim().toLowerCase().replace(/[^a-z_]/g, '');
      const found = (INTENTS as readonly string[]).find((i) => cleaned.includes(i));
      return (found as Intent) ?? 'other';
    } catch (e) {
      this.logger.warn(`intent fallback: ${(e as Error).message}`);
      return hasMedia ? 'analyze_fridge' : 'cooking_question';
    }
  }
}

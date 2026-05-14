import { Injectable, Logger } from '@nestjs/common';
import { StateService } from '../state/state.service';
import { IntentService } from '../intent/intent.service';
import { LlmService } from '../llm/llm.service';
import { VisionService } from '../media/vision.service';
import { AudioService } from '../media/audio.service';
import type { KapsoIncomingMessage } from './dto/kapso-payload.dto';

export interface ProcessResult {
  bot_response: string;
  intent_detected: string;
  latency_ms: number;
}

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(
    private readonly state: StateService,
    private readonly intent: IntentService,
    private readonly llm: LlmService,
    private readonly vision: VisionService,
    private readonly audio: AudioService,
  ) {}

  async process(msg: KapsoIncomingMessage): Promise<ProcessResult> {
    const t0 = Date.now();
    const phone = msg.phone;
    let userText = (msg.text ?? '').trim();
    let extractedInventory: string | undefined;

    const imageMedia = msg.media?.find((m) => m.type === 'image' || (m.mime_type ?? '').startsWith('image/'));
    const audioMedia = msg.media?.find((m) => m.type === 'audio' || m.type === 'voice' || (m.mime_type ?? '').startsWith('audio/'));

    if (audioMedia?.url) {
      try {
        const transcript = await this.audio.transcribe(audioMedia.url);
        userText = `${userText} ${transcript}`.trim();
      } catch (e) {
        this.logger.warn(`audio failed: ${(e as Error).message}`);
      }
    }

    if (imageMedia?.url) {
      try {
        extractedInventory = await this.vision.extractContractFromUrl(imageMedia.url, userText);
        this.state.setContract(phone, extractedInventory);
      } catch (e) {
        this.logger.warn(`vision failed: ${(e as Error).message}`);
      }
    }

    const intentName = await this.intent.classify(userText, !!extractedInventory);
    this.state.setIntent(phone, intentName);

    let response: string;
    if (intentName === 'greeting') {
      response = `Hola! Soy MorfAR 🍳\nMandame foto de tu heladera (o alacena) y te tiro 3 ideas para cocinar HOY, con lo que ya tenes.\nSi sos vegetariano, sin TACC o cocinas para mas gente, decime.`;
    } else if (intentName === 'other') {
      response = `Eso queda fuera de lo que hago. Yo soy chef de heladera: te miro lo que tenes y te tiro recetas. Para temas de nutricion clinica o dietas medicas, consultar nutricionista.`;
    } else {
      const state = this.state.get(phone);
      const inventoryCtx = extractedInventory ?? state.lastContractText;
      const userMsgForLlm = userText || (extractedInventory ? 'Mira lo que tengo y tirame 3 ideas.' : 'Necesito ayuda con la cena.');
      response = await this.llm.sonnet(state.history, userMsgForLlm, inventoryCtx);
    }

    this.state.appendTurn(phone, { role: 'user', content: userText || '[archivo enviado]' });
    this.state.appendTurn(phone, { role: 'assistant', content: response });

    const latency = Date.now() - t0;
    this.logger.log(JSON.stringify({ phone, intent: intentName, latency_ms: latency }));

    return { bot_response: response, intent_detected: intentName, latency_ms: latency };
  }
}

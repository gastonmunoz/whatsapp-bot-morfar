import { Injectable, Logger } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM_PROMPT } from './prompts/system.prompt';
import type { Turn } from '../state/state.service';

const SONNET = 'claude-sonnet-4-5';
const HAIKU = 'claude-haiku-4-5-20251001';

@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);
  private readonly client: Anthropic;

  constructor() {
    this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY ?? 'missing' });
  }

  async sonnet(history: Turn[], userMessage: string, contractText?: string): Promise<string> {
    const messages: Anthropic.MessageParam[] = history.map((t) => ({
      role: t.role,
      content: t.content,
    }));

    let finalUser = userMessage;
    if (contractText) {
      finalUser = `Inventario detectado en heladera/alacena del usuario:\n---\n${contractText.slice(0, 8000)}\n---\n\nMensaje del usuario: ${userMessage}`;
    }
    messages.push({ role: 'user', content: finalUser });

    const t0 = Date.now();
    const resp = await this.client.messages.create({
      model: SONNET,
      max_tokens: 1200,
      system: SYSTEM_PROMPT,
      messages,
    });
    this.logger.log(`sonnet latency_ms=${Date.now() - t0}`);

    const block = resp.content[0];
    return block.type === 'text' ? block.text : '';
  }

  async haiku(system: string, user: string, maxTokens = 60): Promise<string> {
    const resp = await this.client.messages.create({
      model: HAIKU,
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: user }],
    });
    const block = resp.content[0];
    return block.type === 'text' ? block.text : '';
  }

  async sonnetWithImage(prompt: string, imageBase64: string, mediaType: string): Promise<string> {
    const t0 = Date.now();
    const resp = await this.client.messages.create({
      model: SONNET,
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mediaType as 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif', data: imageBase64 },
            },
            { type: 'text', text: prompt },
          ],
        },
      ],
    });
    this.logger.log(`sonnet_vision latency_ms=${Date.now() - t0}`);
    const block = resp.content[0];
    return block.type === 'text' ? block.text : '';
  }
}

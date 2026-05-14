import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class AudioService {
  private readonly logger = new Logger(AudioService.name);

  async transcribe(url: string): Promise<string> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      this.logger.warn('OPENAI_API_KEY missing, skipping transcription');
      return '';
    }
    const audio = await axios.get<ArrayBuffer>(url, { responseType: 'arraybuffer', timeout: 20_000 });
    const form = new FormData();
    const blob = new Blob([audio.data], { type: 'audio/ogg' });
    form.append('file', blob, 'audio.ogg');
    form.append('model', 'whisper-1');
    form.append('language', 'es');

    const r = await axios.post<{ text: string }>('https://api.openai.com/v1/audio/transcriptions', form, {
      headers: { Authorization: `Bearer ${apiKey}` },
      timeout: 30_000,
    });
    return r.data.text ?? '';
  }
}

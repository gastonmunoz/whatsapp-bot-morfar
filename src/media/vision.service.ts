import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { LlmService } from '../llm/llm.service';

@Injectable()
export class VisionService {
  private readonly logger = new Logger(VisionService.name);

  constructor(private readonly llm: LlmService) {}

  async extractContractFromUrl(url: string, userHint: string): Promise<string> {
    const res = await axios.get<ArrayBuffer>(url, { responseType: 'arraybuffer', timeout: 15_000 });
    const contentType = (res.headers['content-type'] as string | undefined) ?? 'image/jpeg';
    const base64 = Buffer.from(res.data).toString('base64');

    const prompt = `Mira la imagen de heladera/alacena/ingredientes y devolveme un INVENTARIO conciso (lista markdown).\nPor cada item: emoji + nombre + cantidad aproximada (en gramos, unidades, o "casi lleno"/"medio"/"poco"). Productos AR si los reconoces (La Serenisima, Sancor, etc).\nSi ves algo dudoso o tapado, marcalo con "?". Si la imagen no es heladera/comida, decilo en una linea.\nNO propongas recetas todavia, solo inventario.\nContexto del usuario: "${userHint || 'sin contexto'}".`;

    return this.llm.sonnetWithImage(prompt, base64, contentType);
  }
}

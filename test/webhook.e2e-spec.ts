import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { LlmService } from '../src/llm/llm.service';
import { KapsoClient } from '../src/kapso/kapso.client';

describe('MorfAR webhook (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.KAPSO_WEBHOOK_SECRET = '';
    const mod: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(LlmService)
      .useValue({
        sonnet: async () => '🐔 Pollo, 🫑 morron, 🧅 cebolla. 1) Pollo al morron 2) Tortilla rellena 3) Wrap.',
        haiku: async () => 'analyze_fridge',
        sonnetWithImage: async () => '🐔 medio pollo crudo\n🫑 2 morrones\n🧅 cebolla',
      })
      .overrideProvider(KapsoClient)
      .useValue({ sendText: async () => undefined })
      .compile();

    app = mod.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET / → health', async () => {
    const r = await request(app.getHttpServer()).get('/');
    expect(r.status).toBe(200);
    expect(r.body.ok).toBe(true);
    expect(r.body.bot).toBe('MorfAR');
  });

  it('POST /api/test → bot_response no vacio', async () => {
    const r = await request(app.getHttpServer())
      .post('/api/test')
      .send({ phone: '+5491150000000', message: 'hola, que cocino hoy?' });
    expect(r.status).toBe(200);
    expect(r.body.ok).toBe(true);
    expect(typeof r.body.bot_response).toBe('string');
    expect(r.body.bot_response.length).toBeGreaterThan(10);
    expect(r.body.intent_detected).toBeDefined();
  });

  it('POST /api/webhook → 200 con payload valido (sin secret)', async () => {
    const r = await request(app.getHttpServer())
      .post('/api/webhook')
      .send({
        message: {
          message_id: 'kp-123',
          phone: '+5491150000001',
          text: 'que cocino hoy con pollo y morron',
        },
      });
    expect(r.status).toBe(200);
    expect(r.body.ok).toBe(true);
  });

  it('POST /api/webhook → 401 con HMAC invalido', async () => {
    process.env.KAPSO_WEBHOOK_SECRET = 'topsecret';
    const r = await request(app.getHttpServer())
      .post('/api/webhook')
      .set('x-kapso-signature', 'bogus')
      .send({ message: { message_id: 'kp-bad', phone: '+5491150000002', text: 'hola' } });
    expect(r.status).toBe(401);
    process.env.KAPSO_WEBHOOK_SECRET = '';
  });
});

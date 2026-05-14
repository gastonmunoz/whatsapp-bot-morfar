# MorfAR

> Mandame foto de la heladera y te tiro 3 recetas con lo que tenes, sin gastar un mango mas.

Chef de heladera por WhatsApp para AMBA. Mandas foto de heladera o alacena, te lista lo que ve y te tira 3 ideas concretas para cocinar hoy. Pedis paso a paso, te lo da. Adapta a vegetariano / sin TACC / low carb / cantidad de personas.

## Conversacion de ejemplo

```
Usuario: hola
Bot: Hola! Soy MorfAR 🍳 Mandame foto de tu heladera y te tiro 3 ideas para hoy.

Usuario: [foto: medio pollo, 2 morrones, cebolla, yogur, huevos]
Bot:
🐔 medio pollo crudo (~600g)
🫑 2 morrones rojos
🧅 cebolla grande
🥚 6 huevos
🥛 yogur natural

3 ideas (30-40 min):
1️⃣ Pollo al morron express
2️⃣ Tortilla rellena gigante
3️⃣ Pollo desmenuzado tipo wrap

¿Te paso el paso a paso de alguna? Decime 1, 2 o 3.

Usuario: 1
Bot: Dale, ahi va: [pasos numerados]
```

## Stack

- NestJS 10 + TypeScript strict
- Anthropic Claude Sonnet 4.5 (recetas) + Haiku 4.5 (intents)
- Vision: Claude vision para inventariar heladera/alacena
- WhatsApp: Kapso (webhook entrada/salida)
- Deploy: Vercel serverless functions
- Sin DB en MVP (state in-memory)

## Setup local

```bash
pnpm install
cp .env.example .env
# completar claves
pnpm start:dev
```

## Probar sin Kapso

```bash
curl -X POST http://localhost:3000/api/test \
  -H "Content-Type: application/json" \
  -d '{"phone":"+5491150000000","message":"hola, que cocino hoy con pollo y morron"}'
```

Con imagen:

```bash
curl -X POST http://localhost:3000/api/test \
  -H "Content-Type: application/json" \
  -d '{"phone":"+5491150000000","message":"que cocino?","image_url":"https://.../heladera.jpg"}'
```

## Conectar a Kapso

1. Crear numero dedicado en Kapso
2. Setear webhook URL: `https://<tu-deploy>.vercel.app/api/webhook`
3. Setear `KAPSO_WEBHOOK_SECRET` en Vercel y en Kapso (igual)
4. Tomar `phone_number_id` y meter en `KAPSO_PHONE_NUMBER_ID`

## Variables de entorno

| Var | Descripcion |
|-----|-------------|
| `ANTHROPIC_API_KEY` | Claude API |
| `KAPSO_API_KEY` | Kapso API |
| `KAPSO_WEBHOOK_SECRET` | HMAC del webhook |
| `KAPSO_BASE_URL` | default https://api.kapso.ai |
| `KAPSO_PHONE_NUMBER_ID` | id del numero |
| `OPENAI_API_KEY` | opcional, para transcripcion audio |

## MVP sin persistencia

State en memoria, se reinicia con cada cold start de Vercel. Para produccion agregar Supabase (tabla `conversations` por phone con history + inventario + restricciones del usuario).

## Disclaimer

Soy chef-asistente, NO nutricionista. Para dietas medicas o restricciones clinicas consultar profesional.

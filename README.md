# Copilot AI API — INNGENIUS.co

API propia en Node.js (sin base de datos) con dos motores tras un solo
endpoint compatible con el formato de OpenAI:

- `compat/<modelo>` → proveedor compatible con OpenAI (por defecto
  **DeepSeek** `deepseek-flash`; cambiable a OpenAI real en `.env`)
- `copilot/<modelo>` → **GitHub Copilot SDK** (agente de Copilot)

GitHub no ofrece una API publica de inferencia de Copilot estilo OpenAI;
la via oficial es el SDK. Ojo: `@github/copilot-sdk` quedo deprecado;
el vigente es `@microsoft/copilot-sdk` (fijado a 2.0.16, verificado
2026-12-21 al instalar: npm avisa la migracion). Requiere acceso a Copilot y sesion autenticada.

## Terreno

Correlo en la **HP con Kali** (Node ^20.19 o >=22.12). En Termux no lo des
por hecho: el SDK trae runtime nativo pensado para Linux de escritorio;
desde el POCO usalo como cliente con `curl`. El servidor escucha solo en
`127.0.0.1` por defecto.

## Arranque

```bash
cd copilot-ai-api
npm install
cp .env.example .env   # llena API_KEY y la llave del proveedor
npm test               # smoke test sin llaves reales
npm run dev
```

Las llaves viven solo en tu `.env` (y en KeePassDX). Nunca en el repo
ni en el chat. `API_KEY` es la clave de TU API; la del proveedor es otra.

## Pruebas

```bash
curl http://127.0.0.1:3000/health

curl http://127.0.0.1:3000/v1/models -H "Authorization: Bearer TU_API_KEY"

# Motor compatible (DeepSeek por defecto)
curl http://127.0.0.1:3000/v1/chat/completions -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_API_KEY" \
  -d '{"model":"compat/deepseek-flash","messages":[{"role":"user","content":"Hola, quien eres?"}]}'

# Motor Copilot
curl http://127.0.0.1:3000/v1/chat/completions -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_API_KEY" \
  -d '{"model":"copilot/gpt-5.4","messages":[{"role":"user","content":"Escribe una funcion en JavaScript."}]}'

# Endpoint directo de Copilot
curl http://127.0.0.1:3000/api/copilot/chat -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_API_KEY" \
  -d '{"message":"Explicame Node.js"}'
```

Desde otra app, con el paquete `openai` y `baseURL: "http://127.0.0.1:3000/v1"`,
igual que en el diseno original. Sirve para clientes que aceptan endpoint
compatible (Continue, etc.) en modo chat basico.

## Seguridad

- Copilot es un agente que puede pedir ejecutar comandos/tocar archivos.
  Aqui `onPermissionRequest` **rechaza todo**: es chat, no ejecucion.
  Nunca uses `approveAll` en una API.
- Auth con comparacion en tiempo constante + limite 60/min por IP.
- Sin streaming, herramientas ni multimodal todavia (v1 honesta).

## Siguiente etapa

Streaming SSE, `session_id` con memoria, y seleccion automatica de motor.

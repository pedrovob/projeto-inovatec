Projeto: Front-end puro (HTML + JS) — Paciente e Enfermeiro
--------------------------------------------------------
Conteúdo:
- index.html         -> arquivo principal (alternância entre Paciente / Enfermeiro via hash)
- styles.css         -> estilos simples (sem frameworks)
- websocket.js       -> wrapper WebSocket (usa ws://localhost:8000/ws por padrão)
- app.js             -> lógica da UI e integração com websocket

Como usar:
1. Extraia a pasta e abra o arquivo index.html no navegador.
   OBS: Para utilizar getUserMedia (câmera) e WebSocket locais, execute via servidor local (recomendado).
   Você pode usar: `npx http-server` (instale primeiro com `npm i -g http-server`) ou abrir com Live Server no VSCode.
2. Ajuste o endereço do WebSocket em websocket.js (const WS_URL) se o backend estiver em outro lugar.
3. O front espera mensagens JSON com o formato:
   { "type": "gesture", "payload": { "message": "...", "gesture": [8,12,16], "source": "paciente-1", "timestamp": "2025-10-15T22:00:00Z" } }

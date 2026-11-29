// The live counter: one Durable Object that holds every open WebSocket at the post office counter.
// It tells everyone how many lost visitors are here right now, and passes on single letters as people
// fix their addresses, so they drop into everyone's jar. Visitors only listen; nothing they send is
// relayed. Uses the hibernation API, so an idle counter costs nothing.

import { DurableObject } from 'cloudflare:workers';

const MAX_SOCKETS = 300;

export class LiveCounter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // Keep-alive pings are answered without waking the object.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(request) {
    if (request.headers.get('upgrade') !== 'websocket') return new Response('expected a websocket', { status: 426 });
    if (this.ctx.getWebSockets().length >= MAX_SOCKETS) return new Response('the counter is full', { status: 503 });
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    this.presence();
    return new Response(null, { status: 101, webSocket: client });
  }

  /** Called by the Worker after letters pass validation (POST /api/jar). */
  async broadcast(letters, from) {
    this.send({ type: 'letters', letters, from });
  }

  webSocketMessage() {
    /* listeners only: anything a visitor sends (except the auto-answered ping) is ignored */
  }

  webSocketClose(ws, code) {
    try {
      ws.close(code === 1005 ? 1000 : code, 'bye');
    } catch {
      /* already closed */
    }
    this.presence(ws);
  }

  webSocketError(ws) {
    this.presence(ws);
  }

  presence(leaving) {
    const n = this.ctx.getWebSockets().filter((w) => w !== leaving).length;
    this.send({ type: 'presence', n }, leaving);
  }

  send(message, skip) {
    const text = JSON.stringify(message);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === skip) continue;
      try {
        ws.send(text);
      } catch {
        /* a socket that is going away */
      }
    }
  }
}

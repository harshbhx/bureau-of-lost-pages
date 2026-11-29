// The live counter: one Durable Object that holds every open WebSocket at the post office counter.
// It tells everyone how many lost visitors are here right now, passes on single letters as people
// fix their addresses, and drops every returned letter from anywhere in the world onto the sorting
// wall (country + Cloudflare office only, never the address). Visitors only listen; nothing they
// send is relayed. Uses the hibernation API, so an idle counter costs nothing.

import { DurableObject } from 'cloudflare:workers';
import { cleanArrival } from './wall.js';

const MAX_SOCKETS = 300;
const RECENT = 16;
const night = () => new Date().toISOString().slice(0, 10);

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
    // The newcomer sees the wall as it is: the last few letters that came back.
    const { recent, today } = await this.wall();
    try {
      server.send(JSON.stringify({ type: 'recent', items: recent, today: today.night === night() ? today.n : 0 }));
    } catch {
      /* gone already */
    }
    this.presence();
    return new Response(null, { status: 101, webSocket: client });
  }

  /** Called by the Worker after letters pass validation (POST /api/jar). */
  async broadcast(letters, from) {
    this.send({ type: 'letters', letters, from });
  }

  /** Called by the Worker for every real 404 visit (and every letter that arrives by email). */
  async arrive(raw) {
    const item = cleanArrival(raw);
    const { recent, today } = await this.wall();
    const next = [item, ...recent].slice(0, RECENT);
    const count = { night: night(), n: (today.night === night() ? today.n : 0) + 1 };
    const entries = { recent: next, today: count };
    if (item.via === 'mail') {
      const mail = (await this.ctx.storage.get('mail')) || { night: '', n: 0 };
      entries.mail = { night: night(), n: (mail.night === night() ? mail.n : 0) + 1 };
    }
    await this.ctx.storage.put(entries);
    this.send({ type: 'arrival', item, today: count.n });
  }

  /** For the engine room. */
  async stats() {
    const { recent, today } = await this.wall();
    const mail = (await this.ctx.storage.get('mail')) || { night: '', n: 0 };
    return {
      here: this.ctx.getWebSockets().length,
      today: today.night === night() ? today.n : 0,
      mail: mail.night === night() ? mail.n : 0,
      last: recent[0] || null,
    };
  }

  async wall() {
    const got = await this.ctx.storage.get(['recent', 'today']);
    return { recent: got.get('recent') || [], today: got.get('today') || { night: '', n: 0 } };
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

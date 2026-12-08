import type { Language, Query, Reply, Scope, Suggestion } from './completion';

type Request = {
  data: Query;
  finish: (result: Suggestion[]) => void;
  cancelled: () => boolean;
  retried?: boolean;
};

// One editor owns one channel. Keep at most one request in flight and only
// the latest edit while the worker starts or clangd is building the preamble.
export class CompletionSession {
  private nextId = 0;
  private worker?: Worker;
  private socket?: WebSocket;
  private active?: Request;
  private queued?: Request;
  private deadline?: number;
  private cooldown?: number;
  private retryAfter = 0;
  private language: Language;
  private scope: Scope;

  constructor(language: Language, scope: Scope) {
    this.language = language;
    this.scope = scope;
  }

  complete(data: Omit<Query, 'id'>, cancelled: () => boolean) {
    return new Promise<Suggestion[]>((finish) => {
      this.queued?.finish([]);
      this.queued = { data: { ...data, id: ++this.nextId }, finish, cancelled };
      this.flush();
    });
  }

  private receive({ id, items, busy }: Reply) {
    if (!this.active || id !== this.active.data.id) return;
    window.clearTimeout(this.deadline);
    if (busy) {
      // Keep the connection and retry the latest edit once. Jitter avoids a
      // synchronized burst when several students hit the same busy workers.
      this.cooldown = window.setTimeout(
        () => {
          this.cooldown = undefined;
          this.flush();
        },
        1550 + Math.floor(Math.random() * 450),
      );
      if (!this.queued && !this.active.retried && !this.active.cancelled()) {
        this.queued = { ...this.active, retried: true };
        this.active = undefined;
        return;
      }
    }
    this.active.finish(items);
    this.active = undefined;
    this.flush();
  }

  private flush() {
    if (this.active || !this.queued || this.cooldown !== undefined) return;
    const request = this.queued;
    this.queued = undefined;
    if (Date.now() < this.retryAfter || request.cancelled()) {
      request.finish([]);
      return;
    }
    this.active = request;
    this.deadline = window.setTimeout(
      () => this.fail(),
      this.language === 'python' && !this.worker ? 30000 : 7500,
    );
    try {
      if (this.language === 'python') {
        if (!this.worker) {
          this.worker = new Worker(new URL('./python.worker.ts', import.meta.url), {
            type: 'module',
          });
          this.worker.onmessage = (event: MessageEvent<Reply>) => this.receive(event.data);
          this.worker.onerror = () => this.fail();
        }
        this.worker.postMessage(request.data);
      } else if (this.socket?.readyState === WebSocket.OPEN) {
        this.socket.send(JSON.stringify(request.data));
      } else {
        const url = new URL('/ws/editor/cpp/', window.location.href);
        url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
        url.searchParams.set('scope', String(this.scope));
        const socket = new WebSocket(url);
        this.socket = socket;
        socket.onopen = () => {
          if (this.socket !== socket) return;
          if (request.cancelled()) this.receive({ id: request.data.id, items: [] });
          else socket.send(JSON.stringify(request.data));
        };
        socket.onmessage = (event) => {
          if (this.socket !== socket) return;
          try {
            this.receive(JSON.parse(event.data));
          } catch {
            this.fail();
          }
        };
        socket.onclose = () => {
          if (this.socket !== socket) return;
          this.socket = undefined;
          // Idle expiry is normal. A rejected/busy connection uses local suggestions.
          if (this.active) this.fail();
        };
      }
    } catch {
      this.fail();
    }
  }

  private fail() {
    this.retryAfter = Date.now() + 10000;
    this.dispose();
  }

  dispose() {
    window.clearTimeout(this.deadline);
    window.clearTimeout(this.cooldown);
    this.cooldown = undefined;
    this.worker?.terminate();
    this.worker = undefined;
    this.socket?.close();
    this.socket = undefined;
    this.active?.finish([]);
    this.queued?.finish([]);
    this.active = this.queued = undefined;
  }
}

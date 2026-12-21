// Delitto a Villa Corvo — "ponte" per giocare tra reti diverse (4G/5G, Wi-Fi diverse).
// Quando il collegamento diretto (PeerJS/WebRTC) non riesce, i messaggi passano da un server MQTT
// pubblico e gratuito. Sono cifrati da un capo all'altro (ECDH P-256 + AES-GCM): il server vede
// solo dati illeggibili, quindi le carte restano segrete.
(function () {
  'use strict';
  const CFG = Object.assign({
    broker: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'],
    base: 'villacorvo/v1/',
  }, (window.VC_CONFIG && window.VC_CONFIG.ponte) || {});

  const enc = new TextEncoder(), dec = new TextDecoder();
  const rid = (n) => { const a = 'abcdefghijkmnpqrstuvwxyz23456789'; let s = ''; const r = crypto.getRandomValues(new Uint8Array(n)); for (const x of r) s += a[x % a.length]; return s; };

  /* ---------- client MQTT minimo (3.1.1, QoS 0) su WebSocket ---------- */
  function lung(n) { const o = []; do { let b = n % 128; n = Math.floor(n / 128); if (n > 0) b |= 128; o.push(b); } while (n > 0); return o; }
  function str(s) { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; }
  function pk(tipo, corpo) { const h = [tipo, ...lung(corpo.length)]; const u = new Uint8Array(h.length + corpo.length); u.set(h); u.set(corpo, h.length); return u; }

  class Mqtt {
    constructor(url, onMessage) { this.url = url; this.onMessage = onMessage; this.ws = null; this.buf = new Uint8Array(0); this.pid = 1; this.aperto = false; this.subs = new Set(); this.chiuso = false; this.onDown = null; this.onUp = null; }
    connect(timeoutMs = 6000) {
      return new Promise((resolve, reject) => {
        let fatto = false;
        const fine = (err) => { if (fatto) return; fatto = true; clearTimeout(t); if (err) { this._kill(); reject(err); } else resolve(this); };
        const t = setTimeout(() => fine(new Error('timeout')), timeoutMs);
        let ws; try { ws = new WebSocket(this.url, ['mqtt']); } catch (e) { fine(e); return; }
        ws.binaryType = 'arraybuffer'; this.ws = ws; this.buf = new Uint8Array(0);
        ws.onopen = () => ws.send(pk(0x10, [...str('MQTT'), 4, 0x02, 0, 30, ...str('vc' + rid(14))]));
        ws.onmessage = (e) => this._rx(new Uint8Array(e.data), fine);
        ws.onerror = () => fine(new Error('errore'));
        ws.onclose = () => { const era = this.aperto; this.aperto = false; clearInterval(this.ping); fine(new Error('chiuso')); if (era && !this.chiuso) this._riprova(); };
      });
    }
    _rx(d, fine) {
      const b = new Uint8Array(this.buf.length + d.length); b.set(this.buf); b.set(d, this.buf.length); this.buf = b;
      for (;;) {
        if (this.buf.length < 2) return;
        let mult = 1, len = 0, i = 1, by;
        do { if (i >= this.buf.length) return; by = this.buf[i++]; len += (by & 127) * mult; mult *= 128; } while (by & 128);
        if (this.buf.length < i + len) return;
        const tipo = this.buf[0] >> 4, c = this.buf.subarray(i, i + len);
        this.buf = this.buf.slice(i + len);
        if (tipo === 2) {
          if (c[1] === 0) {
            this.aperto = true;
            this.ping = setInterval(() => this._tx(new Uint8Array([0xC0, 0])), 18000);
            for (const s of this.subs) this._sub(s);
            fine && fine();
          } else fine && fine(new Error('rifiutato'));
        } else if (tipo === 3) {
          const tl = (c[0] << 8) | c[1];
          try { this.onMessage(dec.decode(c.subarray(2, 2 + tl)), dec.decode(c.subarray(2 + tl))); } catch (e) { console.warn(e); }
        }
      }
    }
    _tx(u) { if (this.ws && this.ws.readyState === 1) this.ws.send(u); }
    _sub(t) { const id = (this.pid++ & 0xffff) || 1; this._tx(pk(0x82, [id >> 8, id & 255, ...str(t), 0])); }
    subscribe(t) { this.subs.add(t); if (this.aperto) this._sub(t); }
    publish(t, testo) { if (!this.aperto) return false; this._tx(pk(0x30, [...str(t), ...enc.encode(testo)])); return true; }
    // se la connessione col server cade (cambio rete, schermo spento) riprova da sola
    async _riprova() {
      this.onDown && this.onDown();
      for (let n = 0; n < 8 && !this.chiuso; n++) {
        await new Promise((r) => setTimeout(r, Math.min(1000 * 2 ** n, 8000)));
        if (this.chiuso) return;
        try { await this.connect(6000); this.onUp && this.onUp(); return; } catch (_) { /* riprova */ }
      }
    }
    _kill() { const ws = this.ws; this.ws = null; this.aperto = false; clearInterval(this.ping); if (ws) { ws.onclose = ws.onmessage = ws.onerror = null; try { ws.close(); } catch (_) { /* */ } } }
    close() { this.chiuso = true; if (this.ws && this.ws.readyState === 1) { try { this.ws.send(new Uint8Array([0xE0, 0])); } catch (_) { /* */ } } this._kill(); }
  }

  /* ---------- cifratura ---------- */
  const b64 = (buf) => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const EC = { name: 'ECDH', namedCurve: 'P-256' };
  const nuoveChiavi = () => crypto.subtle.generateKey(EC, false, ['deriveKey']);
  const pubblica = async (kp) => b64(await crypto.subtle.exportKey('raw', kp.publicKey));
  async function deriva(kp, pub) {
    const altra = await crypto.subtle.importKey('raw', unb64(pub), EC, false, []);
    return crypto.subtle.deriveKey({ name: 'ECDH', public: altra }, kp.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }

  /* ---------- connessione "finta" con la stessa forma di quella di PeerJS ---------- */
  class Conn {
    constructor(raw, key) { this.raw = raw; this.key = key; this.h = {}; this.open = true; this.tq = Promise.resolve(); this.rq = Promise.resolve(); this.last = Date.now(); this.via = 'ponte';
      this.hb = setInterval(() => { if (Date.now() - this.last > 25000) this.close(); else this.raw({ t: 'ping' }); }, 5000); }
    on(ev, cb) { (this.h[ev] = this.h[ev] || []).push(cb); return this; }
    emit(ev, a) { for (const f of this.h[ev] || []) { try { f(a); } catch (e) { console.warn(e); } } }
    send(obj) {
      if (!this.open) return;
      this.tq = this.tq.then(async () => {
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const d = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, enc.encode(JSON.stringify(obj)));
        this.raw({ t: 'm', iv: b64(iv), d: b64(d) });
      }).catch((e) => console.warn(e));
    }
    _rx(m) {
      this.last = Date.now();
      if (m.t === 'm') {
        this.rq = this.rq.then(async () => {
          const p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(m.iv) }, this.key, unb64(m.d));
          if (this.open) this.emit('data', JSON.parse(dec.decode(p)));
        }).catch(() => { /* messaggio non valido: ignorato */ });
      } else if (m.t === 'bye') this.close(true);
    }
    close(daFuori) {
      if (!this.open) return; this.open = false; clearInterval(this.hb);
      if (!daFuori) { try { this.raw({ t: 'bye' }); } catch (_) { /* */ } }
      this.onEnd && this.onEnd(); this.emit('close');
    }
  }

  /* ---------- chi crea la partita: ascolta su tutti i server ---------- */
  async function ospita(code, onConn) {
    const kp = await nuoveChiavi(), mia = await pubblica(kp);
    const inbox = CFG.base + code + '/h', clienti = {};
    const brokers = [];
    await Promise.all(CFG.broker.map(async (url) => {
      const m = new Mqtt(url, async (topic, testo) => {
        let x; try { x = JSON.parse(testo); } catch (_) { return; }
        if (!x || typeof x.cid !== 'string' || x.cid.length > 40) return;
        const fuori = CFG.base + code + '/c/' + x.cid;
        let c = clienti[x.cid];
        if (x.t === 'hello' && typeof x.pub === 'string') {
          if (c && c.pub === x.pub) { m.publish(fuori, JSON.stringify({ t: 'welcome', pub: mia })); return; }
          if (c) c.close(true);
          let key; try { key = await deriva(kp, x.pub); } catch (_) { return; }
          c = new Conn((o) => m.publish(fuori, JSON.stringify(o)), key);
          c.pub = x.pub; c.onEnd = () => { if (clienti[x.cid] === c) delete clienti[x.cid]; };
          clienti[x.cid] = c;
          m.publish(fuori, JSON.stringify({ t: 'welcome', pub: mia }));
          onConn(c);
        } else if (c) c._rx(x);
      });
      try { await m.connect(); m.subscribe(inbox); brokers.push(m); } catch (_) { m.close(); }
    }));
    return brokers.length;
  }

  /* ---------- chi entra: prova i server uno alla volta ---------- */
  async function entra(code, opts = {}) {
    const stop = opts.stop || (() => false);
    for (const url of CFG.broker) {
      if (stop()) return null;
      const cid = rid(16), kp = await nuoveChiavi(), mia = await pubblica(kp);
      let conn = null, risolvi;
      const benvenuto = new Promise((r) => { risolvi = r; });
      const out = CFG.base + code + '/h';
      const m = new Mqtt(url, async (topic, testo) => {
        let x; try { x = JSON.parse(testo); } catch (_) { return; }
        if (x.t === 'welcome' && !conn && typeof x.pub === 'string') {
          try { conn = new Conn((o) => m.publish(out, JSON.stringify({ ...o, cid })), await deriva(kp, x.pub)); } catch (_) { return; }
          conn.onEnd = () => m.close(); risolvi(conn);
        } else if (conn) conn._rx(x);
      });
      try { await m.connect(); } catch (_) { m.close(); continue; }
      m.subscribe(CFG.base + code + '/c/' + cid);
      const hello = () => m.publish(out, JSON.stringify({ t: 'hello', cid, pub: mia }));
      hello(); const rip = setInterval(hello, 1500);
      const c = await Promise.race([benvenuto, new Promise((r) => setTimeout(() => r(null), opts.attesa || 7000))]);
      clearInterval(rip);
      if (c) return c;
      m.close();
    }
    return null;
  }

  window.Ponte = { ospita, entra, disponibile: !!(window.crypto && crypto.subtle && window.WebSocket) };
})();

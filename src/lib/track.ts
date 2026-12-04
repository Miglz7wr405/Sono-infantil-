import { CONFIG } from "../config";

type W = Window & { fbq?: (...a: unknown[]) => void; ttq?: { track: (e: string) => void } & Record<string, unknown> };

let iniciado = false;

/** Carrega os pixels (só se houver IDs em config.ts). */
export function iniciarPixels() {
  if (iniciado) return;
  iniciado = true;
  const w = window as unknown as W & Record<string, unknown>;

  if (CONFIG.pixelFacebook) {
    /* eslint-disable */
    // Código oficial do Meta Pixel (minificado)
    (function (f: any, b: Document, e: string, v: string) {
      if (f.fbq) return;
      const n: any = (f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      });
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      const t = b.createElement(e) as HTMLScriptElement; t.async = true; t.src = v;
      b.head.appendChild(t);
    })(w, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    w.fbq!("init", CONFIG.pixelFacebook);
    w.fbq!("track", "PageView");
  }

  if (CONFIG.pixelTikTok) {
    // Código oficial do TikTok Pixel (simplificado)
    (function (w: any, d: Document, t: string) {
      w.TiktokAnalyticsObject = t;
      const ttq: any = (w[t] = w[t] || []);
      ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie"];
      ttq.setAndDefer = function (o: any, m: string) { o[m] = function () { o.push([m].concat([].slice.call(arguments, 0))); }; };
      for (const m of ttq.methods) ttq.setAndDefer(ttq, m);
      ttq.load = function (id: string) {
        const s = d.createElement("script"); s.async = true;
        s.src = "https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=" + id + "&lib=" + t;
        d.head.appendChild(s);
      };
      ttq.load(CONFIG.pixelTikTok);
      ttq.page();
    })(w, document, "ttq");
    /* eslint-enable */
  }
}

/** Dispara um evento nos pixels configurados. */
export function evento(nome: "ViewContent" | "Lead" | "InitiateCheckout") {
  const w = window as unknown as W;
  try {
    w.fbq?.("track", nome);
    const tt = nome === "InitiateCheckout" ? "InitiateCheckout" : nome === "Lead" ? "SubmitForm" : "ViewContent";
    w.ttq?.track(tt);
  } catch {
    /* nunca bloquear o funil por causa do pixel */
  }
}

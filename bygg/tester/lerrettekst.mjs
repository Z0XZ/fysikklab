// Måler teksten i lerretene på en side. Brukes av mobil-nettleser.mjs og spillfigurer-nettleser.mjs.
//   fang   legges inn med ctx.addInitScript(fang) og fanger opp fillText siden sist lerretet ble tømt
//   les    kjøres med p.evaluate(les, MIN_PX) og gir en liste med det som er for lite, kuttet eller ligger oppå hverandre
export const MIN_PX = 9;
export const SKJERMER = {
  mobil: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  bred: { viewport: { width: 1280, height: 900 } },
};

export const fang = () => {
  const P = CanvasRenderingContext2D.prototype, K = (window.__tekst = new Map()), tom = P.clearRect, skriv = P.fillText;
  P.clearRect = function (x, y, w, h) {
    const m = this.getTransform();
    if (w * Math.hypot(m.a, m.b) > this.canvas.width * 0.8 && h * Math.hypot(m.c, m.d) > this.canvas.height * 0.8) K.set(this.canvas, []);
    return tom.apply(this, arguments);
  };
  P.fillText = function (t, x, y) {
    if (!K.has(this.canvas)) K.set(this.canvas, []);
    const l = K.get(this.canvas);
    if (String(t).trim() && l.length < 400) {
      const m = this.getTransform(), q = this.measureText(t), pt = (a, b) => m.transformPoint({ x: a, y: b });
      const A = pt(x - q.actualBoundingBoxLeft, y - q.actualBoundingBoxAscent), B = pt(x + q.actualBoundingBoxRight, y + q.actualBoundingBoxDescent);
      const px = Number((this.font.match(/([\d.]+)px/) || [0, 12])[1]) * Math.hypot(m.c, m.d);
      l.push({ t: String(t), px, a: [Math.min(A.x, B.x), Math.min(A.y, B.y), Math.max(A.x, B.x), Math.max(A.y, B.y)] });
    }
    return skriv.apply(this, arguments);
  };
};
export const les = (minPx) => {
  const ut = [];
  for (const [c, l] of window.__tekst) {
    if (!c.isConnected || !c.getClientRects().length) continue;
    const s = c.getBoundingClientRect().width / c.width, B = c.width * s, H = c.height * s, r = l.map((x) => x.a.map((v) => v * s));
    l.forEach((x, i) => {
      const a = r[i];
      if (x.px * s < minPx) ut.push(`for liten tekst (${(x.px * s).toFixed(1)} px): «${x.t}»`);
      if ((a[0] < -2 || a[2] > B + 2 || a[1] < -2 || a[3] > H + 2) && a[2] > 0 && a[0] < B && a[3] > 0 && a[1] < H) ut.push(`kuttet: «${x.t}»`);
      for (let j = 0; j < i; j++) {
        const b = r[j], w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
        if (w > 3 && h > 3 && l[j].t !== x.t) ut.push(`tekst oppå tekst: «${l[j].t}» og «${x.t}»`);
      }
    });
  }
  return ut;
};

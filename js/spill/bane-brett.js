// Rett i bane (fysikklab.no/spill/rett-i-bane): brettene.
//
// Samme motor som Treff målet (js/spill/treff.js og treff-brett.js). Fila legger brettene til i TREFF.TYPER
// og banen «bane» i TREFF.BANER. Banene regnes ut numerisk (Runge–Kutta) med elevens svar.
//
// VIKTIG: I konkurransen trekker serveren tallene og regner ut fasit (bygg/supabase/spill.sql, fl_treff_brett).
// Endrer du gen eller fasit her, må du endre det samme der. IKKE endre id-ene. De ligger i lagrede runder.
(function (TREFF) {
  "use strict";
  const { TYPER, BANER, k, t3, vit, sif, grad } = TREFF;
  const G = 6.67e-11, TO_PI = 2 * Math.PI;
  // Navn, masse (kg), radius (m). Samme rekkefølge som i spill.sql.
  const PLANETER = [["jorda", 5.97e24, 6.37e6], ["Mars", 6.42e23, 3.39e6], ["månen", 7.35e22, 1.74e6]];
  const HOYDE = [[200, 2000], [100, 1500], [50, 800]];       // km, sirkelbane og kamera
  const OPP = { 1: [200, 3000], 2: [100, 1500] };            // km, rett opp fra Mars og månen
  const STOR = ["Jorda", "Mars", "Månen"];
  const km = (m) => `${t3(m / 1000, 3)} km`;
  const masse = (x) => vit(x, 3).replace(/ /g, " ");

  // ------------------------------------------------------------ Simulering
  // Bane rundt en masse i origo. Gir punkter [t, x, y] og om den traff overflaten (radius R).
  function bane(GM, x, y, vx, vy, tid, R, n = 2500) {
    const dt = tid / n, ut = [[0, x, y]];
    const a = (px, py) => { const r3 = Math.hypot(px, py) ** 3; return [(-GM * px) / r3, (-GM * py) / r3]; };
    let krasj = false;
    for (let i = 1; i <= n; i++) {
      const [a1x, a1y] = a(x, y);
      const [a2x, a2y] = a(x + (vx * dt) / 2, y + (vy * dt) / 2);
      const [a3x, a3y] = a(x + ((vx + (a1x * dt) / 2) * dt) / 2, y + ((vy + (a1y * dt) / 2) * dt) / 2);
      const [a4x, a4y] = a(x + (vx + (a2x * dt) / 2) * dt, y + (vy + (a2y * dt) / 2) * dt);
      const nx = x + dt * (vx + (dt / 6) * (a1x + a2x + a3x)), ny = y + dt * (vy + (dt / 6) * (a1y + a2y + a3y));
      vx += (dt / 6) * (a1x + 2 * a2x + 2 * a3x + a4x); vy += (dt / 6) * (a1y + 2 * a2y + 2 * a3y + a4y);
      x = nx; y = ny;
      if (Math.hypot(x, y) < R) { const f = R / Math.hypot(x, y); ut.push([i * dt, x * f, y * f]); krasj = true; break; }
      ut.push([i * dt, x, y]);
    }
    return { ut, krasj };
  }
  // Rett ut fra sentrum langs en akse: punkter [t, r]. Stopper ved overflaten eller ved rmaks.
  function radielt(GM, r0, v0, R, rmaks) {
    const ut = [[0, r0]];
    let r = r0, v = v0, t = 0;
    const dt0 = (rmaks - r0) / Math.max(v0, 1) / 600;
    for (let i = 0; i < 20000; i++) {
      const dt = dt0;
      const a = (q) => -GM / (q * q);
      const k1v = a(r), k1r = v, k2v = a(r + (k1r * dt) / 2), k2r = v + (k1v * dt) / 2;
      const k3v = a(r + (k2r * dt) / 2), k3r = v + (k2v * dt) / 2, k4v = a(r + k3r * dt), k4r = v + k3v * dt;
      r += (dt / 6) * (k1r + 2 * k2r + 2 * k3r + k4r); v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v); t += dt;
      if (r <= R) { ut.push([t, R]); break; }
      ut.push([t, r]);
      if (r >= rmaks) break;
    }
    return ut;
  }
  // Sirkel, ellipse eller ut av bane for start med fart v vinkelrett på radien r0
  function konisk(GM, r0, v) {
    const eps = (v * v) / 2 - GM / r0;
    if (eps >= 0) return { fri: true };
    const a = -GM / (2 * eps), h = r0 * v, e = Math.sqrt(Math.max(0, 1 + (2 * eps * h * h) / (GM * GM)));
    return { rp: a * (1 - e), ra: a * (1 + e) };
  }
  // Punktet ved tiden t i en liste [t, ...]
  function ved(ut, t) {
    let i = 0;
    while (i < ut.length - 1 && ut[i + 1][0] <= t) i++;
    if (i >= ut.length - 1) return ut[ut.length - 1].slice(1);
    const g = (t - ut[i][0]) / (ut[i + 1][0] - ut[i][0]);
    return ut[i].slice(1).map((x, j) => x + g * (ut[i + 1][j + 1] - x));
  }

  // ------------------------------------------------------------ Tegning
  function planet(d, R, navn, vinkel) {
    const { c, f, X, Y, s } = d;
    c.fillStyle = f["rute-sterk"]; c.strokeStyle = f.blekk; c.lineWidth = 1.2; c.setLineDash([]);
    c.beginPath(); c.arc(X(0), Y(0), R * s, 0, TO_PI); c.fill(); c.stroke();
    if (navn) d.tekst(X(0), Y(0), navn, "center", f.blekk, 13);
    if (vinkel !== undefined) {   // et punkt på overflaten som roterer med planeten
      const x = R * Math.cos(vinkel), y = R * Math.sin(vinkel);
      c.fillStyle = f.f2; c.beginPath(); c.arc(X(x), Y(y), 5, 0, TO_PI); c.fill();
    }
  }
  function sirkel(d, r, farge, stiplet = true) {
    const { c, X, Y, s } = d;
    c.strokeStyle = farge; c.lineWidth = 1.5; c.setLineDash(stiplet ? [6, 5] : []);
    c.beginPath(); c.arc(X(0), Y(0), r * s, 0, TO_PI); c.stroke(); c.setLineDash([]);
  }
  function spor(d, ut, t) {
    const { c, f, X, Y } = d;
    c.strokeStyle = f.dempet; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.beginPath();
    let sist = null;
    for (const p of ut) { if (p[0] > t) break; c.lineTo(X(p[1]), Y(p[2])); sist = p; }
    const [x, y] = ved(ut, t);
    if (sist) c.lineTo(X(x), Y(y));
    c.stroke(); c.setLineDash([]);
    return [x, y];
  }
  function satellitt(d, x, y) {
    const { c, f, X, Y } = d;
    c.fillStyle = f.f1; c.strokeStyle = f.blekk; c.lineWidth = 1.2;
    c.fillRect(X(x) - 4, Y(y) - 4, 8, 8); c.strokeRect(X(x) - 4, Y(y) - 4, 8, 8);
    c.strokeStyle = f.dempet; c.beginPath(); c.moveTo(X(x) - 11, Y(y)); c.lineTo(X(x) + 11, Y(y)); c.stroke();
  }
  function rakett(d, x, y, retning) {   // retning: vinkel i radianer
    const { c, f, X, Y } = d, px = X(x), py = Y(y);
    c.save(); c.translate(px, py); c.rotate(-retning);
    c.fillStyle = f.f1; c.strokeStyle = f.blekk; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(10, 0); c.lineTo(-6, -5); c.lineTo(-6, 5); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  const vindu = (r) => ({ x0: -r, x1: r, y0: -r, y1: r });

  // Felles for brett der eleven gir farten i en sirkelbane (sirkel) eller massen (masse)
  function sirkelScene(GM, R, r0, v, T, navn, merkeR) {
    const kon = konisk(GM, r0, v), rv = kon.fri ? 1.6 * r0 : Math.min(Math.max(r0, kon.ra), 1.8 * r0);
    const b = bane(GM, 0, r0, -v, 0, T, R);
    return {
      omr: vindu(1.12 * rv), T: b.ut[b.ut.length - 1][0],
      tegn(d, t) {
        planet(d, R, navn);
        sirkel(d, r0, d.f.f2);
        if (merkeR) d.tekst(d.X(0), d.Y(r0) - 14, merkeR, "center", d.f.f2, 12);
        const [x, y] = spor(d, b.ut, t);
        satellitt(d, x, y);
      },
    };
  }
  function sirkelUtfall(GM, R, r0, v, svar, fasit, hva, sted) {
    const kon = konisk(GM, r0, v);
    if (kon.fri) return `${hva} fikk for stor fart og forsvant ut av bane.`;
    if (kon.rp < R) return `${hva} fikk for liten fart og krasjet på ${sted}.`;
    if (TREFF.avvik(svar, fasit) <= 0.005) return `${hva} gikk i sirkelbane.`;
    if (sted === "planeten") return `Banen ble en ellipse. Avstanden til sentrum av planeten varierte fra ${vit(kon.rp)} m til ${vit(kon.ra)} m.`;
    return `Banen ble en ellipse. Avstanden til overflaten varierte fra ${km(kon.rp - R)} til ${km(kon.ra - R)}.`;
  }

  // ------------------------------------------------------------ Brettene
  // Høyder i km, masser som tallet foran tierpotensen, tider i timer eller døgn (se teksten).
  const NYE = {
    sirkel: {
      navn: "Sirkelbanen",
      gen: (r) => { const i = r.heltall(0, 2); return { i, h: r.heltall(HOYDE[i][0], HOYDE[i][1], 10) }; },
      fasit: (p) => Math.sqrt((G * PLANETER[p.i][1]) / (PLANETER[p.i][2] + 1000 * p.h)),
      symbol: "v", enhet: "m/s",
      tekst: (p) => `En satellitt skal gå i sirkelbane ${sif(p.h)} km over overflaten til ${PLANETER[p.i][0]}. Hvor stor fart må den ha? ${STOR[p.i]} har massen ${masse(PLANETER[p.i][1])} kg og radien ${vit(PLANETER[p.i][2])} m.`,
      losning: (p) => {
        const [, M, R] = PLANETER[p.i], r = R + 1000 * p.h;
        return ["Gravitasjonskraften er sentripetalkraften: GMm/r² = mv²/r, så v = √(GM/r).", `Radien i banen er r = R + h = ${vit(R)} m + ${vit(1000 * p.h)} m = ${vit(r)} m.`,
          `v = √(6,67 · 10⁻¹¹ N m²/kg² · ${masse(M)} kg / ${vit(r)} m) = ${t3(NYE.sirkel.fasit(p))} m/s`];
      },
      scene(p, v) {
        const [navn, M, R] = PLANETER[p.i], r0 = R + 1000 * p.h, T = TO_PI * Math.sqrt(r0 ** 3 / (G * M));
        return sirkelScene(G * M, R, r0, v, T, STOR[p.i], `${sif(p.h)} km`);
      },
      utfall(p, v) {
        const [navn, M, R] = PLANETER[p.i];
        return sirkelUtfall(G * M, R, R + 1000 * p.h, v, v, NYE.sirkel.fasit(p), "Satellitten", navn);
      },
    },
    stille: {
      navn: "Stillestående satellitt",
      gen: (r) => {
        const p = { M: r.tall(1, 9.9, 1), R: r.tall(3, 8, 1), T: r.tall(10, 40, 1) };
        const rr = Math.cbrt((G * p.M * 1e24 * (p.T * 3600) ** 2) / (4 * Math.PI * Math.PI));
        return rr >= 1.5 * p.R * 1e6 ? p : null;
      },
      fasit: (p) => (Math.cbrt((G * p.M * 1e24 * (p.T * 3600) ** 2) / (4 * Math.PI * Math.PI)) - p.R * 1e6) / 1000,
      symbol: "h", enhet: "km",
      skisse: (p) => p.R * 1000,   // startbildet: vinduet lages ut fra r = 2R, ikke fra riktig svar
      tekst: (p) => `En planet har massen ${sif(p.M)} · 10²⁴ kg og radien ${sif(p.R)} · 10⁶ m, og den roterer én gang rundt sin egen akse på ${sif(p.T)} timer. En satellitt over ekvator skal hele tiden stå rett over den samme bakkestasjonen. Hvor høyt over overflaten må satellitten gå?`,
      losning: (p) => {
        const T = p.T * 3600, r = (NYE.stille.fasit(p) * 1000) + p.R * 1e6;
        return ["Satellitten må ha samme omløpstid som planeten bruker på én rotasjon: T = " + `${sif(p.T)} h = ${vit(T)} s.`,
          "GMm/r² = m(2π/T)²r gir r³ = GMT²/(4π²).", `r = ∛(6,67 · 10⁻¹¹ · ${sif(p.M)} · 10²⁴ · (${vit(T)})² / (4π²)) m = ${vit(r)} m`,
          `h = r − R = ${vit(r)} m − ${sif(p.R)} · 10⁶ m = ${t3(NYE.stille.fasit(p))} km`];
      },
      scene(p, h) {
        // Vinduet avhenger bare av svaret eleven ga (og R), så startbildet viser ikke riktig høyde
        const GM = G * p.M * 1e24, R = p.R * 1e6, T = p.T * 3600, r = R + Math.max(h, 0) * 1000;
        const wp = TO_PI / T, ws = Math.sqrt(GM / r ** 3), rv = Math.max(1.5 * R, Math.min(r, 30 * R));
        return {
          omr: vindu(1.15 * rv), T,
          tegn(d, t, foer) {
            const v0 = Math.PI / 2, vp = v0 + wp * t, vs = v0 + ws * t;
            if (!foer) sirkel(d, r, d.f.dempet);
            planet(d, R, "", vp);
            // Linja rett opp fra bakkestasjonen
            d.linje(R * Math.cos(vp), R * Math.sin(vp), 1.12 * rv * Math.cos(vp), 1.12 * rv * Math.sin(vp), true);
            if (!foer) satellitt(d, r * Math.cos(vs), r * Math.sin(vs));
            d.tekst(12, 16, `t = ${k(t / 3600, 1)} h av ${sif(p.T)} h`, "left", d.f.blekk, 14);
          },
        };
      },
      utfall(p, h) {
        const GM = G * p.M * 1e24, R = p.R * 1e6, T = p.T * 3600, r = R + h * 1000;
        const drift = ((Math.sqrt(GM / r ** 3) - TO_PI / T) * T * 180) / Math.PI;
        if (TREFF.avvik(h, NYE.stille.fasit(p)) <= 0.005) return "Satellitten sto rett over bakkestasjonen hele døgnet.";
        if (Math.abs(drift) >= 360) return drift > 0 ? `Satellitten gikk ${k(drift / 360 + 1, 1)} runder rundt planeten mens planeten roterte én gang.` : `Satellitten brukte ${k(360 / (360 + drift), 1)} planetdøgn på én runde.`;
        return `I løpet av ett døgn på planeten kom satellitten ${k(Math.abs(drift), 0)}° ${drift > 0 ? "foran" : "bak"} bakkestasjonen.`;
      },
    },
    kamera: {
      navn: "Kameraet",
      gen: (r) => { const i = r.heltall(0, 2); return { i, h: r.heltall(HOYDE[i][0], HOYDE[i][1], 10) }; },
      fasit: (p) => (TO_PI * Math.sqrt((PLANETER[p.i][2] + 1000 * p.h) ** 3 / (G * PLANETER[p.i][1]))) / 60,
      symbol: "T", enhet: "min",
      tekst: (p) => `En satellitt går i sirkelbane ${sif(p.h)} km over overflaten til ${PLANETER[p.i][0]}. Den har akkurat passert over et krater. Kameraet skal ta et nytt bilde når satellitten er rett over krateret igjen, etter én runde. Hvor mange minutter skal timeren stilles på? Se bort fra at ${PLANETER[p.i][0]} roterer. ${STOR[p.i]} har massen ${masse(PLANETER[p.i][1])} kg og radien ${vit(PLANETER[p.i][2])} m.`,
      losning: (p) => {
        const [, M, R] = PLANETER[p.i], r = R + 1000 * p.h, v = Math.sqrt((G * M) / r);
        return [`Farten i sirkelbanen er v = √(GM/r) med r = ${vit(r)} m: v = ${t3(v)} m/s.`, `Omløpstiden er T = 2πr/v = ${t3(NYE.kamera.fasit(p) * 60, 4)} s = ${t3(NYE.kamera.fasit(p))} min.`];
      },
      scene(p, Tmin) {
        const [, M, R] = PLANETER[p.i], r0 = R + 1000 * p.h, T = TO_PI * Math.sqrt(r0 ** 3 / (G * M)), w = TO_PI / T;
        const slutt = Math.min(Tmin * 60, 1.6 * T);
        return {
          omr: vindu(1.12 * r0), T: slutt,
          tegn(d, t) {
            const { c, f, X, Y } = d;
            planet(d, R, STOR[p.i]);
            sirkel(d, r0, f.dempet);
            c.fillStyle = f.f2; c.beginPath(); c.arc(X(0), Y(R), 5, 0, TO_PI); c.fill();
            d.tekst(X(0), Y(R) + 14, "krateret", "center", f.f2, 12);
            const v = Math.PI / 2 + w * t, x = r0 * Math.cos(v), y = r0 * Math.sin(v);
            c.strokeStyle = f.dempet; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.beginPath(); c.arc(X(0), Y(0), r0 * d.s, -Math.PI / 2, -v, true); c.stroke(); c.setLineDash([]);
            if (t >= slutt - 1e-9 && slutt > 0) {   // bildet: en kjegle ned mot overflaten
              c.save(); c.globalAlpha = 0.25; c.fillStyle = f.f1; c.beginPath(); c.moveTo(X(x), Y(y));
              c.lineTo(X(R * Math.cos(v + 0.08)), Y(R * Math.sin(v + 0.08))); c.lineTo(X(R * Math.cos(v - 0.08)), Y(R * Math.sin(v - 0.08))); c.fill(); c.restore();
            }
            satellitt(d, x, y);
          },
        };
      },
      utfall(p, Tmin) {
        const T = NYE.kamera.fasit(p), r0 = PLANETER[p.i][2] + 1000 * p.h, ds = ((Tmin - T) / T) * TO_PI * r0;
        if (TREFF.avvik(Tmin, T) <= 0.005) return "Bildet ble tatt rett over krateret.";
        if (Tmin > 1.6 * T) return "Satellitten var langt forbi krateret da bildet ble tatt.";
        return `Bildet ble tatt ${km(Math.abs(ds))} (målt langs banen) ${ds > 0 ? "etter at satellitten hadde passert krateret" : "før satellitten kom fram til krateret"}.`;
      },
    },
    opp: {
      navn: "Rett opp",
      gen: (r) => { const i = r.heltall(1, 2); return { i, h: r.heltall(OPP[i][0], OPP[i][1], 50) }; },
      fasit: (p) => { const [, M, R] = PLANETER[p.i]; return Math.sqrt(2 * G * M * (1 / R - 1 / (R + 1000 * p.h))); },
      symbol: "v₀", enhet: "m/s",
      tekst: (p) => `En sonde skytes rett opp fra overflaten til ${PLANETER[p.i][0]}. Den skal akkurat nå opp til en plattform ${sif(p.h)} km over overflaten og snu der. Hvor stor startfart må den ha? ${STOR[p.i]} har massen ${masse(PLANETER[p.i][1])} kg og radien ${vit(PLANETER[p.i][2])} m. Se bort fra luftmotstand.`,
      losning: (p) => {
        const [, M, R] = PLANETER[p.i];
        return ["Tyngdeakselerasjonen avtar med høyden, så vi bruker energibevaring med potensiell energi E<sub>p</sub> = −GMm/r.", "½mv₀² − GMm/R = 0 − GMm/(R + h), så v₀ = √(2GM(1/R − 1/(R + h))).",
          `v₀ = √(2 · 6,67 · 10⁻¹¹ · ${masse(M)} · (1/${vit(R)} − 1/${vit(R + 1000 * p.h)})) m/s = ${t3(NYE.opp.fasit(p))} m/s`];
      },
      scene(p, v0) {
        const [, M, R] = PLANETER[p.i], H = R + 1000 * p.h, rmaks = R + 2.2 * (H - R);
        const hele = radielt(G * M, R, v0, R, rmaks).map(([t, r]) => [t, 0, r]), topp = R + 2.3 * (H - R);
        // Animasjonen stopper i toppunktet, så man ser hvor sonden snudde
        let im = 0; hele.forEach((q, i) => { if (q[2] > hele[im][2]) im = i; });
        const ut = hele.slice(0, im + 1);
        return {
          omr: { x0: -0.9 * R, x1: 0.9 * R, y0: R - 0.25 * (topp - R) - 0.2 * R, y1: topp },
          T: ut[ut.length - 1][0],
          tegn(d, t) {
            planet(d, R, "");
            d.tekst(d.X(0), d.Y(R) + 18, STOR[p.i], "center", d.f.blekk, 13);
            d.linje(-0.12 * R, H, 0.12 * R, H);
            d.tekst(d.X(0.13 * R), d.Y(H), `plattform, ${sif(p.h)} km`, "left", d.f.f2, 12);
            const [i] = [ut.findIndex((q) => q[0] > t)], [x, y] = ved(ut, t), opp = i < 0 || i === 0 || ut[Math.max(1, i)][2] >= ut[Math.max(1, i) - 1][2];
            d.c.strokeStyle = d.f.dempet; d.c.lineWidth = 1.5; d.c.setLineDash([4, 4]); d.c.beginPath(); d.c.moveTo(d.X(0), d.Y(R)); d.c.lineTo(d.X(0), d.Y(y)); d.c.stroke(); d.c.setLineDash([]);
            rakett(d, x, y, opp ? Math.PI / 2 : -Math.PI / 2);
          },
        };
      },
      utfall(p, v0) {
        const [, M, R] = PLANETER[p.i], H = R + 1000 * p.h, inv = 1 / R - (v0 * v0) / (2 * G * M);
        if (inv <= 0) return "Sonden slapp unna og kom aldri tilbake.";
        if (TREFF.avvik(v0, NYE.opp.fasit(p)) <= 0.005) return "Sonden snudde akkurat ved plattformen.";
        const dr = 1 / inv - H;
        return `Sonden snudde ${km(Math.abs(dr))} ${dr > 0 ? "over" : "under"} plattformen.`;
      },
    },
    unnslip: {
      navn: "Unnslipningsfarten",
      gen: (r) => ({ i: r.heltall(0, 2), h: r.heltall(0, 3000, 100) }),
      fasit: (p) => Math.sqrt((2 * G * PLANETER[p.i][1]) / (PLANETER[p.i][2] + 1000 * p.h)) / 1000,
      symbol: "v", enhet: "km/s",
      tekst: (p) => `En romsonde er ${p.h === 0 ? "på overflaten til" : `${sif(p.h)} km over overflaten til`} ${PLANETER[p.i][0]}. Hvor stor fart må den minst få rett utover for at den skal slippe unna og aldri komme tilbake? ${STOR[p.i]} har massen ${masse(PLANETER[p.i][1])} kg og radien ${vit(PLANETER[p.i][2])} m. Se bort fra luftmotstand og andre himmellegemer.`,
      losning: (p) => {
        const [, M, R] = PLANETER[p.i], r = R + 1000 * p.h;
        return ["Sonden slipper så vidt unna når den totale energien er null: ½mv² − GMm/r = 0, så v = √(2GM/r).", `Avstanden fra sentrum er r = ${vit(r)} m.`,
          `v = √(2 · 6,67 · 10⁻¹¹ · ${masse(M)} / ${vit(r)}) m/s = ${t3(NYE.unnslip.fasit(p) * 1000)} m/s = ${t3(NYE.unnslip.fasit(p))} km/s`];
      },
      scene(p, vkm) {
        const [, M, R] = PLANETER[p.i], r0 = R + 1000 * p.h, rmaks = 5 * r0;
        const ut = radielt(G * M, r0, vkm * 1000, R, rmaks).map(([t, r]) => [t, r, 0]);
        return {
          omr: { x0: -1.15 * R, x1: rmaks, y0: -1.2 * R, y1: 1.2 * R }, T: ut[ut.length - 1][0],
          tegn(d, t) {
            planet(d, R, STOR[p.i]);
            const i = ut.findIndex((q) => q[0] > t), [x, y] = ved(ut, t), ut1 = i < 1 || ut[i][1] >= ut[i - 1][1];
            d.c.strokeStyle = d.f.dempet; d.c.lineWidth = 1.5; d.c.setLineDash([4, 4]); d.c.beginPath(); d.c.moveTo(d.X(r0), d.Y(0)); d.c.lineTo(d.X(Math.max(...ut.filter((q) => q[0] <= t).map((q) => q[1]), x)), d.Y(0)); d.c.stroke(); d.c.setLineDash([]);
            rakett(d, x, y, ut1 ? 0 : Math.PI);
          },
        };
      },
      utfall(p, vkm) {
        const [, M, R] = PLANETER[p.i], r0 = R + 1000 * p.h, v = vkm * 1000, ve = NYE.unnslip.fasit(p) * 1000;
        if (TREFF.avvik(vkm, ve / 1000) <= 0.005) return "Sonden slapp akkurat unna.";
        if (v < ve) { const rm = 1 / (1 / r0 - (v * v) / (2 * G * M)); return `Sonden kom ut til ${t3(rm / r0, 2)} ganger startavstanden fra sentrum, snudde og falt tilbake.`; }
        return `Sonden slapp unna, og den hadde fortsatt farten ${t3(Math.sqrt(v * v - ve * ve) / 1000, 2)} km/s langt ute i rommet.`;
      },
    },
    planetmasse: {
      navn: "Den ukjente planeten",
      gen: (r) => ({ r: r.tall(1.5, 9, 1), T: r.tall(1.5, 20, 1) }),
      fasit: (p) => (4 * Math.PI * Math.PI * (p.r * 1e8) ** 3) / (G * (p.T * 86400) ** 2),
      symbol: "M", enhet: "kg",
      tekst: (p) => `En måne går i sirkelbane rundt en ukjent planet. Radien i banen er ${sif(p.r)} · 10⁸ m, og omløpstiden er ${sif(p.T)} døgn. Hvor stor masse har planeten? (Skriv for eksempel 5,2 · 10^24.) Animasjonen viser hvordan månen ville gått hvis planeten hadde massen du har regnet ut.`,
      losning: (p) => {
        const T = p.T * 86400;
        return [`Omløpstiden er T = ${sif(p.T)} · 86 400 s = ${vit(T)} s.`, "GMm/r² = m(2π/T)²r gir M = 4π²r³/(GT²).", `M = 4π² · (${sif(p.r)} · 10⁸ m)³ / (6,67 · 10⁻¹¹ · (${vit(T)} s)²) = ${vit(NYE.planetmasse.fasit(p))} kg`];
      },
      scene(p, M) {
        const r0 = p.r * 1e8, T = p.T * 86400, v = (TO_PI * r0) / T;
        return sirkelScene(G * M, r0 / 12, r0, v, T, "", "");
      },
      utfall(p, M) {
        const r0 = p.r * 1e8, v = (TO_PI * r0) / (p.T * 86400);
        return sirkelUtfall(G * M, r0 / 12, r0, v, M, NYE.planetmasse.fasit(p), "Månen", "planeten");
      },
    },
  };
  for (const [id, def] of Object.entries(NYE)) { if (TYPER[id]) throw new Error("Brett-id-en finnes fra før: " + id); TYPER[id] = def; }
  // Samme rekkefølge som i fl_treff_start i spill.sql
  BANER.bane = { navn: "Fysikk 2: Gravitasjon og baner", brett: ["sirkel", "kamera", "opp", "unnslip", "stille", "planetmasse"] };
  if (typeof module !== "undefined") module.exports = TREFF;
})(typeof TREFF !== "undefined" ? TREFF : require("./treff-brett.js"));

// Siste dråpe (js/spill/draape-lager.js): opplåsingen, krystallene, historien og lagringskoden.
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { ROT, sjekk, slutt } from "./felles.mjs";
const R = createRequire(import.meta.url), L = R(path.join(ROT, "js/spill/draape-lager.js")), { BANER } = R(path.join(ROT, "js/spill/draape-fysikk.js"));
const klar = (id, kry = 0, st = [true, false, false]) => ({ [id]: { st, t: 50, brukt: 50, kry } }), nr = (id) => BANER.find((b) => b.id === id);
const maaned = { ...klar("ned"), ...klar("fjell"), ...klar("sjakt"), ...klar("grotte") };

// Alle brettene hører til en verden, og malene i øktene finnes og er regneoppgaver
for (const b of BANER) sjekk(L.VERDEN[b.verden], `${b.id}: ukjent verden ${b.verden}`);
const maler = fs.readdirSync(path.join(ROT, "js/oppgaver")).filter((f) => /^f[12]-/.test(f)).map((f) => [f.replace(".js", ""), fs.readFileSync(path.join(ROT, "js/oppgaver", f), "utf8")]);
const side = fs.readFileSync(path.join(ROT, "spill/siste-draape.html"), "utf8");
for (const v of L.VERDENER) if (v.okter) {
  sjekk(v.okter.length === (L.KRAN.some((k) => k.verden === v.id) || BANER.some((b) => b.mek && b.verden === v.id) ? L.OKTER : BANER.filter((b) => b.verden === v.id).length) && v.okter.every((o) => o.length === L.PER_OKT && new Set(o).size === o.length), `${v.id}: feil antall økter eller oppgaver`);
  for (const id of v.okter.flat()) { const fil = maler.find(([, t]) => new RegExp(`id: ?"${id}"`).test(t)); sjekk(fil && side.includes(`oppgaver/${fil[0]}.js`), `${v.id}: malen ${id} finnes ikke, eller filen lastes ikke på siden`); }
}
for (const id of Object.keys(L.BONUSKRAV)) sjekk(nr(id)?.verden === "ekstra", `bonuskravet ${id} hører ikke til et bonusbrett`);
for (const b of BANER) if (b.verden === "ekstra") sjekk(L.BONUSKRAV[b.id], `${b.id} mangler krav`);

// Øktene stopper aldri på grunn av datoen, men treningen går én gang per dag
{ const t = L.tom(), q = L.lag(BANER, maaned, t); q.fullfor("gruva"); sjekk(/Ned i gruva/.test(q.oktHindring("gruva")) && !q.oktHindring(""), "det skal gå an å ta flere økter samme dag"); q.fullfor(""); sjekk(/i morgen/.test(q.oktHindring("")) && !/i morgen/.test(q.oktHindring("gruva")), "treningen skal gå én gang per dag, uten å stenge øktene"); }
// En ny elev: bare det første brettet er åpent. Brettene på Månen åpnes ett for ett.
let h = L.tom(), r = L.lag(BANER, {}, h);
sjekk(BANER.filter((b) => !r.stengt(b)).map((b) => b.id).join() === "ned", "en ny elev skal bare ha det første brettet");
r = L.lag(BANER, klar("ned"), h); sjekk(!r.stengt(nr("fjell")) && r.stengt(nr("sjakt")), "«Over fjellet» skal åpnes etter «Rett ned»");
sjekk(/stjerner/.test(r.oktHindring("gruva")), "med én stjerne skal ikke økta kunne startes");
// Å lande på alle brettene på Månen er ikke nok til den første verdenen. Med to stjerner på tre av dem går det, og alle øktene kan tas samme dag
{ sjekk(/7 stjerner og har 4/.test(L.lag(BANER, maaned, h).oktHindring("stormen")), "fire stjerner skal ikke være nok"); const to = [true, true, false], b = { ...klar("ned", 0, to), ...klar("fjell", 0, to), ...klar("sjakt", 0, to), ...klar("grotte") }; r = L.lag(BANER, b, h); sjekk(r.stjerner() === 7 && !r.oktHindring("stormen"), "sju stjerner skal være nok til den første verdenen");
const kran3 = L.KRAN.find((k) => k.verden === "stormen"), trinn = [["storm1"], ["storm2"], []];   // økt, brett, økt, brett, økt, kran
for (let i = 0; i < L.OKTER; i++) {
  sjekk(r.verdenApen("stormen") === i > 0 && !r.oktHindring("stormen") && r.kranStengt(kran3), `økt ${i + 1} går ikke an`); sjekk(trinn[i].every((id) => r.stengt(nr(id))), `økt ${i + 1}: brettet er åpent for tidlig`); r.fullfor("stormen"); sjekk(!/i morgen/.test(r.oktHindring("gruva") + r.oktHindring("")), "økta stenger resten av dagen");
  for (const id of trinn[i]) { sjekk(!r.stengt(nr(id)) && /først/.test(r.oktHindring("stormen")), `økt ${i + 1} skal åpne ${id}, og neste økt skal vente på brettet`); Object.assign(b, klar(id)); }
}
sjekk(!r.kranStengt(kran3) && !r.verdenApen("gruva") && !r.harOkt("stormen"), "tre økter og to brett skal åpne krana, og ikke en annen verden"); for (const id of ["storm1", "storm2"]) delete b[id]; }
sjekk(r.stjernekrav() === L.STJERNEKRAV[1] && r.oktHindring("gruva"), "den neste verdenen skal kreve flere stjerner");
sjekk(r.saldo() === 6, `tre økter ga ${r.saldo()} krystaller`);
// Kravet går alltid an å nå: mellom 55 og 75 % av stjernene på Månen og i de åpne verdenene, også når drivstoffstjernene i den siste mangler fordi utstyret ikke er kjøpt
for (let n = 0; n < L.STJERNEKRAV.length; n++) sjekk(L.STJERNEKRAV[n] >= 0.55 * 3 * (4 + 2 * n) && L.STJERNEKRAV[n] <= 0.75 * 3 * (4 + 2 * n) && (!n || L.STJERNEKRAV[n] <= 3 * (4 + 2 * n) - 2), `stjernekravet ${L.STJERNEKRAV[n]} er for høyt`);
// Bonusbrettene kan åpnes uten Fysikk 2-verdenene: Månen, fire verdener i Fysikk 1 og de første bonusbrettene
sjekk(L.BONUSKRAV.ekstra1 <= 36 && L.BONUSKRAV.ekstra2 <= 39 && L.BONUSKRAV.ekstra3 <= 36, "bonuskravene er for høye");
// Treningen bruker bare oppgaver fra åpne verdener
for (let i = 0; i < 50; i++) { const o = r.neste(""); sjekk(o.length === 3 && new Set(o).size === 3 && o.every((id) => L.VERDEN.stormen.okter.flat().includes(id)), `treningen ga ${o}`); }

// Lenken fra læreren åpner bare det den sier, og flytter ikke stjernekravet
r = L.lag(BANER, {}, L.tom(), ["rom1", "gruva"]); sjekk(!r.stengt(nr("rom1")) && r.stengt(nr("rom2")) && !r.stengt(nr("gruve2")) && r.stengt(nr("storm1")) && r.stjernekrav() === L.STJERNEKRAV[0], "lærerlenken åpner feil brett");
r = L.lag(BANER, {}, L.tom(), ["alt"]); sjekk(BANER.every((b) => !r.stengt(b)), "?aapne=alt åpner ikke alt");
// Et brett som er klart, er alltid åpent, men åpner ikke resten av verdenen
r = L.lag(BANER, klar("rom1"), L.tom()); sjekk(!r.stengt(nr("rom1")) && r.stengt(nr("rom2")), "et klart brett skal være åpent, men ikke det neste");

// Butikken: ingenting koster mer enn eleven har, og bonusbrettene stenges ikke når krystallene brukes
h = L.tom(); const rike = { ...klar("ned", 3), ...klar("fjell", 3), ...klar("sjakt", 3), ...klar("grotte", 3), ...klar("gruve1", 3), ...klar("gruve2", 3) }; r = L.lag(BANER, rike, h);
sjekk(r.saldo() === 18 && !r.stengt(nr("ekstra1")) && r.stengt(nr("ekstra2")), "18 krystaller skal åpne det første bonusbrettet");
sjekk(r.kjop("skrog", "sort") && r.kjop("skrog", "sort") && r.saldo() === 12 && !r.kjop("skrog", "gull") && !r.stengt(nr("ekstra1")), "kjøpet er feil");
const sum = (l) => l.reduce((a, v) => a + v.pris, 0), pris = sum(L.VARER.flatMap((g) => g.valg)) + sum(L.UTSTYR), tak = 3 * BANER.length + 3 * L.KRAN.length + L.LONN * L.VERDENER.reduce((a, v) => a + (v.okter?.length || 0), 0); console.log(`draape-lager: utstyret koster ${sum(L.UTSTYR)} krystaller, og alt i hangaren ${pris}. Brettene, krana og øktene gir ${tak}.`);
sjekk(pris > tak && pris < 3 * tak && sum(L.UTSTYR) > tak, "prisene passer ikke til det eleven kan tjene");
for (const g of L.VARER) sjekk(!g.valg[0].pris && new Set(g.valg.map((v) => v.id)).size === g.valg.length, `${g.id}: første valg skal være gratis, og id-ene unike`);

// Lagringskoden: fram og tilbake, og sammen med en annen maskin
h.valgt.skrog = "sort"; h.okter.gruva = 2; h.trening = 4; h.dag = "2026-12-23"; const best = { ...rike, ned: { st: [true, true, true], t: 9.4875, brukt: 7.6917, kry: 2, spor: [1, 2, 3, 4] } };
const k = L.kode(best, h), inn = L.lesKode(` ${k.slice(0, 20)}\n${k.slice(20)} `, BANER);
sjekk(inn.ok && inn.beste.ned.t === 9.4875 && inn.beste.ned.st.every(Boolean) && inn.beste.ned.kry === 2 && JSON.stringify(inn.h) === JSON.stringify(L.rens(h)), "koden gir ikke samme framgang tilbake");
for (const x of ["", "hei", "HDI1.abc.def", k.slice(0, -1), k.replace("SD1.", "SD1.A"), k.slice(0, 30) + k.slice(31)]) sjekk(!L.lesKode(x, BANER).ok, `koden «${x.slice(0, 20)}» skulle vært avvist`);
const b2 = { ned: { st: [true, false, false], t: 12, brukt: 9, kry: 3 }, storm1: { st: [true, true, true], t: 11, brukt: 0, kry: 1 } }, h2 = L.tom(); h2.okter = { gruva: 1, stormen: 3 }; h2.kjopt = ["pynt.lyn"]; L.slaaSammen(b2, h2, inn);
sjekk(b2.ned.t === 9.4875 && b2.ned.kry === 3 && b2.storm1.kry === 1 && h2.okter.gruva === 2 && h2.okter.stormen === 3 && h2.kjopt.length === 2, "sammenslåingen mistet noe"); const for_ = JSON.stringify([b2, h2]); L.slaaSammen(b2, h2, inn); sjekk(JSON.stringify([b2, h2]) === for_, "å hente inn koden to ganger endrer noe");
// Ødelagt lagring gir ikke feil
for (const x of [null, 3, "x", [], { okter: 4, kjopt: "a", valgt: null }, { okter: { gruva: 99, tull: 3 }, kjopt: ["skrog.finnesikke", 5, "x"], valgt: { skrog: "gull" }, okt: { oppg: [null] } }]) { const y = L.rens(x); sjekk((y.okter.gruva || 0) <= 3 && !y.kjopt.length && !y.valgt.skrog && !y.okt, "rens godtok " + JSON.stringify(x)); }

// Utstyret: må kjøpes, lånes ut med lærerlenken og i ukens oppdrag, og følger med i lagringskoden. Den som har brukt det før det kostet noe, beholder det.
{ const b = { ...klar("ned", 3), ...klar("fjell", 3), ...klar("sjakt", 3) }, u = { ...L.tom(), trening: 15 }, q = L.lag(BANER, b, u), s1 = nr("storm1"); sjekk(!q.har("skjerm", s1) && q.har("skjerm", { uke: 52, verden: "stormen" }) && L.lag(BANER, b, L.tom(), ["stormen"]).har("skjerm", s1) && !L.lag(BANER, b, L.tom(), ["gruva"]).har("skjerm", s1), "feil i hvem som har fallskjerm");
  sjekk(q.saldo() === 39 && !q.kjop("utstyr", "skjerm") && q.manglerUtstyr(s1).length === 1 && q.manglerUtstyr(L.VERDEN.vrak)[0].id === "motstand" && !q.manglerUtstyr(L.VERDEN.gruva).length, "fallskjermen kan kjøpes uten regneprøve"); Object.assign(b, { "ny-ned": { st: [true, true, true], t: 1, brukt: 1, kry: 0 } });
  sjekk(!q.kjop("utstyr", "varm") && q.kjop("utstyr", "skjerm") && q.kjop("utstyr", "skjerm") && q.har("skjerm", s1) && q.saldo() === 9 && !q.manglerUtstyr(s1).length && L.lesKode(L.kode(b, u), BANER).h.kjopt.join() === "utstyr.skjerm.30", "fallskjermen kan ikke kjøpes, eller følger ikke med i koden");
  // Den som kjøpte utstyret før det ble dyrere, beholder det og har betalt den gamle prisen
  const gml = { ...L.tom(), kjopt: ["utstyr.skjerm"] }, gq = L.lag(BANER, b, gml); sjekk(gq.har("skjerm", s1) && gq.saldo() === 1 && L.rens(gml).kjopt.join() === "utstyr.skjerm", "et gammelt kjøp er endret"); L.slaaSammen({}, gml, { beste: {}, h: u }); sjekk(gml.kjopt.join() === "utstyr.skjerm", "utstyret betales to ganger etter sammenslåing: " + gml.kjopt);
  sjekk(!L.rens({ kjopt: ["utstyr.skjerm.0", "utstyr.skjerm.x", "utstyr.skjerm.30.1", "skrog.gull.1"] }).kjopt.length, "ugyldige priser godtas");
  sjekk(L.lag(BANER, klar("storm1", 0, [true, true, false]), L.tom()).har("skjerm", s1) && !L.lag(BANER, klar("storm1"), L.tom()).har("skjerm", s1), "drivstoffstjerna fra før skal gi fallskjermen");
  for (const e of L.UTSTYR) sjekk(BANER.some((x) => x.program === e.id || x.utstyr === e.id) && (e.maa || []).every((id) => nr(id).typer.includes(e.id) || nr(id).utstyr === e.id) && e.prover <= 4 + BANER.some((x) => x.utstyr === e.id), `utstyret ${e.id} brukes ikke, eller krever flere regneprøver enn Månen og det første brettet i verdenen har`); for (const x of BANER) if (["skjerm", "ladning", "varm", "motstand"].includes(x.program)) sjekk(L.vare("utstyr", x.program), `${x.id}: utstyret mangler`); }
// Sølvringen krever alle stjernene og alle krystallene, og gullringen også regneprøven. Draktene åpnes av gullringene, kan ikke kjøpes og følger med i koden.
{ const f = [true, true, true], q = L.lag(BANER, { ...klar("ned", 3, f), ...klar("fjell", 2, f), ...klar("sjakt", 3) }, L.tom()); sjekk(q.solv("ned") && !q.solv("fjell") && !q.solv("sjakt") && !q.gull("ned") && q.gullringer() === 0, "sølvringen er feil");
  const ny = { st: f, t: 1, brukt: 1, kry: 0 }, b = { ned: { st: f, t: 9, brukt: 7, kry: 3 }, "ny-ned": ny, "ny-fjell": ny }, u = L.tom(), v = L.lag(BANER, b, u); u.valgt.drakt = "tavla"; sjekk(v.gull("ned") && !v.gull("fjell") && v.gullringer() === 1 && v.stjerner() === 3 && v.utseende().drakt.id === "tavla" && !v.eier("drakt", "frost") && !v.kjop("drakt", "frost"), "gullringen eller drakten er feil"); u.valgt.drakt = "hull"; sjekk(v.utseende().drakt === null, "en drakt kan brukes før den er åpnet"); u.valgt.drakt = "tavla";
  const inn = L.lesKode(L.kode(b, u), BANER); sjekk(inn.ok && inn.beste["ny-ned"].st.every(Boolean) && inn.h.valgt.drakt === "tavla" && L.lag(BANER, inn.beste, inn.h).gullringer() === 1, "regneprøven eller drakten følger ikke med i koden"); const e = { ...klar("ned", 3, f) }; L.slaaSammen(e, L.tom(), inn); sjekk(e["ny-ned"], "sammenslåingen mistet regneprøven");
  const R17 = L.DRAKTER.filter((d) => !d.gave).map((d) => d.ringer); sjekk(R17[0] === 1 && R17.at(-1) === BANER.length && R17.every((n, i) => !i || n > R17[i - 1]), "draktene skal komme gradvis, og den siste når alle brettene har gull"); sjekk(R17.includes(11), "ingen drakt på det høyeste en elev med bare Fysikk 1 kan nå"); }

// Historien: første side fra start, én for hver verden, og slutten til sist
sjekk(L.lag(BANER, {}, L.tom()).logg().map((l) => l.id).join() === "start", "historien skal begynne med én side"); sjekk(L.lag(BANER, maaned, L.tom()).logg().length === 2, "Månen skal gi en ny side");
const f1 = Object.assign({}, ...BANER.filter((b) => L.VERDEN[b.verden].fag === "f1").map((b) => klar(b.id))), rf = L.lag(BANER, f1, L.tom()); sjekk(rf.flyr() && rf.fyret() && !rf.signal() && rf.logg().at(-1).id === "fyret" && rf.logg().some((l) => l.id === "hjem") && !rf.logg().some((l) => l.id === "slutt"), "Fysikk 1 alene skal gi sin egen slutt"); sjekk(!L.lag(BANER, { ...f1, storm2: undefined }, L.tom()).flyr(), "Nordlys flyr før alt i Fysikk 1 er klart");
const alle = Object.assign({}, ...BANER.filter((b) => b.verden !== "ekstra").map((b) => klar(b.id))); sjekk(L.lag(BANER, alle, L.tom()).logg().length === L.LOGG.length, "slutten av historien kommer ikke");
slutt("draape-lager");

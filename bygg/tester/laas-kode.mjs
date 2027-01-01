// Gruppekoden i Det låste laboratoriet og Det stengte observatoriet (js/spill/laas-kode.js): Den kommer tilbake som det samme, og skrivefeil blir oppdaget.
import { createRequire } from "module"; import { sjekk, slutt } from "./felles.mjs";
const K = createRequire(import.meta.url)("../../js/spill/laas-kode.js"), T = K.TEGN, hel = (n) => Math.floor(Math.random() * n); let lengst = 0;
const sett = (maks) => K.ROM.map(([id, l]) => [id, { fro: 1 + hel(999999), omg: Object.fromEntries(l.map((k) => [k, hel(maks + 1)])), m: { dogn: ["maskinen", "klokketaarnet"].includes(id) ? hel(1000) : 0 } }]);
const lik = (id, st, r) => r && r.id === id && r.fro === st.fro && r.dogn === st.m.dogn && Object.keys(r.omg).every((k) => r.omg[k] === (st.omg[k] || 0));
for (let i = 0; i < 3000; i++) for (const [id, st] of sett(i % 3 ? 3 : i % 2 ? 63 : 0)) { const k = K.lag(id, st); lengst = Math.max(lengst, k.length); if (!lik(id, st, K.les(k)) || !lik(id, st, K.les(` ${k.toLowerCase().replaceAll("-", " ")} `))) { sjekk(false, `${id} ${JSON.stringify(st)} ble ${k}`); break; } }
for (const [id] of K.ROM) for (const fro of [1, 999999]) sjekk(lik(id, { fro, omg: {}, m: { dogn: 0 } }, K.les(K.lag(id, { fro, omg: {}, m: {} }))), `${id} med frø ${fro} og ingen nye tall`);
// Ett galt tegn, to nabotegn som er byttet om, og et tegn som mangler
let galt = 0, bytt = 0, mangler = 0, m = 0;
for (let i = 0; i < 60; i++) for (const [id, st] of sett(3)) { const k = K.lag(id, st).replaceAll("-", ""); for (let j = 0; j < k.length; j++) { for (const q of T) if (q !== k[j] && K.les(k.slice(0, j) + q + k.slice(j + 1))) galt++; if (j && k[j] !== k[j - 1] && K.les(k.slice(0, j - 1) + k[j] + k[j - 1] + k.slice(j + 1))) bytt++; m++; if (K.les(k.slice(0, j) + k.slice(j + 1))) mangler++; } }
sjekk(galt === 0, `${galt} koder med ett galt tegn godtas`); sjekk(bytt === 0, `${bytt} koder med to ombyttede tegn godtas`); sjekk(mangler / m < .08, `${mangler} av ${m} koder uten ett tegn godtas`);
for (const q of ["", " ", "-", "A", "AAAAA", "AAAA-AA", "KODE", "<b>hei</b>", "I0O1LL", "A".repeat(500), null, undefined, 12]) { let r; try { r = K.les(q); } catch (e) { r = e.message; } sjekk(r === null, `«${String(q).slice(0, 12)}» ga ${JSON.stringify(r)}`); }
console.log(`  lengste kode: ${lengst} tegn, og ${mangler} av ${m} koder uten ett tegn slapp gjennom`);
slutt("Gruppekoden i Det låste laboratoriet");

// Vanlige feil skal ikke gi poeng i fysikkspillene (bygg/supabase/spill.sql gir 0 poeng ved 5 % avvik eller mer).
// For hvert brett står de feilene vi vet elevene gjør. Feilen skal gi minst 5 % avvik for alle tallene brettet kan trekke.
// Under «godkjent» står andre gyldige metoder (for eksempel 931,5 MeV/u), som skal gi full pott (høyst 0,5 % avvik).
// «unntak» er feil vi vet gir noen få poeng, med det minste avviket vi godtar (står også i lærertipsene på spillsiden).
// Brettene i Treff målet, Feltlabyrinten, Rett i bane og Berg-og-dal-banen er ikke med ennå.
import { lastSpill, sjekk, slutt } from "./felles.mjs";

const T = lastSpill();
const N = Number(process.env.ANTALL || 3000);
const C = 4180, LS = 334e3;
const H = 6.63e-34, CL = 3e8, E = 1.6e-19, B = 2.18e-18, U = 1.66e-27, SIG = 5.67e-8;
const niv = (p, i) => [p.E1, p.E2, p.E3, p.E4][i - 1];
const L = (p) => p.a * 10 ** p.e;
const KJ = [[1, 2, 2.014102], [1, 3, 3.016049], [2, 3, 3.016029], [2, 4, 4.002603], [3, 6, 6.015123], [3, 7, 7.016003], [6, 12, 12.0], [8, 16, 15.994915], [26, 56, 55.934936], [28, 62, 61.928345], [92, 235, 235.04393], [92, 238, 238.050788]];

const FEIL = {
  // La det bli lys
  formotstand: { "R = U_L²/P": (p) => p.UL ** 2 / p.P, "R = U/I": (p) => p.U / (p.P / p.UL) },
  parallell: { "R₁ − R": (p) => p.R1 - p.Rt },
  sikring: { "trekker ikke fra": (p) => 230 * p.Is },
  polspenning: { "R = ε/I": (p) => p.e / ((p.e - p.U) / p.ri) },
  ledning: { "glemmer at det er to ledere": (p) => (p.dU * p.A * 1e-6) / (1.7e-8 * p.I) },
  stromregning: { "W i stedet for kW": (p) => p.B / (p.pris * p.P) },
  // Perfekt temperatur
  badevann: { "bytter om forskjellene": (p) => (p.mk * (p.Tv - p.T)) / (p.T - p.Tk) },
  brus: { "glemmer smeltevannet": (p) => (1000 * p.m * C * (p.T0 - p.T)) / LS },
  vannkoker: { "ganger med η": (p) => (p.m * C * (100 - p.T0) * (p.eta / 100)) / p.P },
  sauna: { "svarer i sekunder": (p) => T.TYPER.sauna.fasit(p) * 60 },
  snosmelting: { "glemmer å varme isen": (p) => (1000 * p.m * (LS + C * 100)) / ((p.eta / 100) * 46e6), "glemmer η": (p) => (1000 * p.m * (2100 * -p.Ts + LS + C * 100)) / 46e6 },
  varmepumpe: { "kostnad med pumpe": (p) => (p.Q / p.COP) * p.pris },
  // Spektrallampa
  hlinje: { "bare nedre nivå": (p) => (1e9 * H * CL) / (B / (p.m * p.m)), "bare øvre nivå": (p) => (1e9 * H * CL) / (B / (p.n * p.n)) },
  ukjent: { "bare nedre nivå": (p) => (1e9 * H * CL) / (-niv(p, p.m) * E), "bare øvre nivå": (p) => (1e9 * H * CL) / (-niv(p, p.n) * E) },
  absorpsjon: { "bare øvre nivå": (p) => (1e9 * H * CL) / (-niv(p, p.n) * E), "bare E₁": (p) => (1e9 * H * CL) / (-p.E1 * E) },
  ovreniva: { "svarer med ΔE": (p) => (1e9 * H * CL) / (p.l * E), "|Eₘ| + ΔE": (p) => -p.Em + (1e9 * H * CL) / (p.l * E) },
  ionisering: { "glemmer n²": () => B / H },
  laser: { "glemmer mW": (p) => (p.P * p.l * 1e-9) / (H * CL) },
  // Stjerneovnen
  drivstoff: { "deler på massen av ²H + ³H": (p) => (p.m * 1e-3 * 0.018883 * CL * CL) / (5.030151 * 1e9) },
  kraftverk: { "glemmer η": (p) => (p.P * 1e6 * 86400 * 5.030151 * 1000) / (0.018883 * CL * CL), "bare ²H": (p) => (T.TYPER.kraftverk.fasit(p) * 2.014102) / 5.030151 },
  massetap: { "L/c": (p) => L(p) / CL },
  hforbruk: { "glemmer 4": (p) => T.TYPER.hforbruk.fasit(p) / 4, "svarer med massetapet": (p) => L(p) / CL ** 2 },
  bindingsenergi: { "hele kjernen": (p) => T.TYPER.bindingsenergi.fasit(p) * KJ[p.i][1] },
  // Gullhårplaneten
  wien: { "glemmer nm": (p) => 2.9e-3 / p.l },
  stjerneradius: { "glemmer 4π": (p) => Math.sqrt(L(p) / (SIG * p.T ** 4)) },
  innstraling: { "πr²": (p) => (p.a * 1e26) / (Math.PI * (p.r * 1e11) ** 2) },
  likevekt: { "glemmer α": (p) => (p.S / (4 * SIG)) ** 0.25, "glemmer 4": (p) => ((p.S * (1 - p.al)) / SIG) ** 0.25 },
  albedo: { "svarer med 1 − α": (p) => (4 * SIG * p.T ** 4) / p.S, "glemmer 4": (p) => 1 - (SIG * p.T ** 4) / p.S },
  avstand: { "glemmer α": (p) => Math.sqrt((p.a * 1e26) / (16 * Math.PI * SIG * p.T ** 4)), "glemmer 4 i balansen": (p) => Math.sqrt((p.a * 1e26 * (1 - p.al)) / (4 * Math.PI * SIG * p.T ** 4)) },
  drivhus: { "uten atmosfære": (p) => ((p.S * (1 - p.al)) / (4 * SIG)) ** 0.25, "glemmer α": (p) => ((p.S / (4 * SIG)) * 2 / (2 - p.f)) ** 0.25, "1/(1 − f)": (p) => ((p.S * (1 - p.al)) / (4 * SIG) / (1 - p.f)) ** 0.25 },
  drivhusf: { "f/2": (p) => T.TYPER.drivhusf.fasit(p) / 2, "glemmer α": (p) => 2 - (2 * p.S) / (4 * SIG * p.T ** 4) },
};
const GODKJENT = {
  reaksjon: { "931,5 MeV/u": (p) => [0.018883, 0.00351, 0.00433, 0.019703, 0.024019, 0.018622, 0.013805][p.r] * 931.5 },
  ionisering: { "13,6 eV og h = 6,626 · 10⁻³⁴": (p) => (13.6 * 1.602e-19) / (p.n * p.n * 6.626e-34) },
};
const UNNTAK = {
  bindingsenergi: { "protonmassen i stedet for m(¹H)": [0.02, (p) => { const [Z, A, m] = KJ[p.i]; return ((Z * 1.007276 + (A - Z) * 1.008665 - m) * U * CL * CL) / 1.6e-13 / A; }] },
};

const minste = (id, fn) => { let min = Infinity; for (let i = 0; i < N; i++) { const b = T.lagBrett(id), f = T.TYPER[id].fasit(b.p); min = Math.min(min, T.avvik(fn(b.p), f)); } return min; };
const storste = (id, fn) => { let maks = 0; for (let i = 0; i < N; i++) { const b = T.lagBrett(id), f = T.TYPER[id].fasit(b.p); maks = Math.max(maks, T.avvik(fn(b.p), f)); } return maks; };
const pst = (x) => (100 * x).toFixed(1) + " %";
for (const [id, f] of Object.entries(FEIL)) {
  sjekk(T.TYPER[id], `brettet ${id} finnes ikke`);
  for (const [navn, fn] of Object.entries(f)) { const m = minste(id, fn); sjekk(m >= 0.05, `${id}: «${navn}» kan gi bare ${pst(m)} avvik`); }
}
for (const [id, f] of Object.entries(UNNTAK)) for (const [navn, [grense, fn]] of Object.entries(f)) { const m = minste(id, fn); sjekk(m >= grense, `${id}: «${navn}» kan gi bare ${pst(m)} avvik (grensen er ${pst(grense)})`); }
for (const [id, f] of Object.entries(GODKJENT)) for (const [navn, fn] of Object.entries(f)) { const m = storste(id, fn); sjekk(m <= 0.005, `${id}: den godkjente metoden «${navn}» kan gi ${pst(m)} avvik`); }
console.log(`  ${Object.values(FEIL).reduce((s, f) => s + Object.keys(f).length, 0)} feilmetoder på ${Object.keys(FEIL).length} brett, ${N} trekninger hver`);
slutt("feilmetoder");

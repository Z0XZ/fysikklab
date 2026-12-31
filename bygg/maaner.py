"""Jupiters måner i januar 1610, regnet ut med den enkle metoden i Jean Meeus: Astronomical Algorithms, kapittel 44.

x er avstand fra Jupiter i bueminutter, positiv mot vest. Kjør filen for å sammenlikne med Galileis notater og med kontrollregningene til
Bernieri (J. Br. Astron. Assoc. 122, 2012) og Longhin (arXiv:2503.12543)."""
from math import sin, cos, asin, sqrt, radians as r_, pi
def jd(aar, mnd, dag, ut):   # gregoriansk kalender
    a = (14 - mnd) // 12; y = aar + 4800 - a; m = mnd + 12 * a - 3
    return dag + (153 * m + 2) // 5 + 365 * y + y // 4 - y // 100 + y // 400 - 32045 - .5 + ut / 24
def maaner(j):
    d = j - 2451545.0; V = r_(172.74 + .00111588 * d); M = r_(357.529 + .9856003 * d); N = r_(20.02 + .0830853 * d + .329 * sin(V)); J = r_(66.115 + .9025179 * d - .329 * sin(V))
    A = r_(1.915 * sin(M) + .02 * sin(2 * M)); B = r_(5.555 * sin(N) + .168 * sin(2 * N)); K = J + A - B; R = 1.00014 - .01671 * cos(M) - .00014 * cos(2 * M); r = 5.20872 - .25208 * cos(N) - .00611 * cos(2 * N)
    D = sqrt(r * r + R * R - 2 * r * R * cos(K)); f = asin(R * sin(K) / D); t = d - D / 173
    u = [r_(a + b * t) + f - B for a, b in ((163.8069, 203.4058646), (358.414, 101.2916335), (5.7176, 50.234518), (224.8092, 21.48798))]; G = r_(331.18 + 50.310482 * t); H = r_(87.45 + 21.569231 * t)
    k = [r_(.473 * sin(2 * (u[0] - u[1]))), r_(1.065 * sin(2 * (u[1] - u[2]))), r_(.165 * sin(G)), r_(.843 * sin(H))]
    a = [5.9057 - .0244 * cos(2 * (u[0] - u[1])), 9.3966 - .0882 * cos(2 * (u[1] - u[2])), 14.9883 - .0216 * cos(G), 26.3627 - .1939 * cos(H)]; u = [p + q for p, q in zip(u, k)]
    l = r_(34.35 + .083091 * d + .329 * sin(V)) + B; Ds = r_(3.12 * sin(l + r_(42.8))); De = Ds - r_(2.22 * sin(f) * cos(l + r_(22)) + 1.3 * (r - D) * sin(l - r_(100.5)) / D)
    rad = 98.44 / D / 60   # Jupiters radius i bueminutter (98,44 buesekunder på én astronomisk enhet)
    return rad, [(q * sin(p) * rad, -q * cos(p) * sin(De) * rad, cos(p) > 0) for p, q in zip(u, a)]   # x mot vest, y mot nord, om månen er på vår side
NAVN = "IEGC"
OBS = [(7, 17.74, "CI*G"), (8, 17.77, "C*IEG"), (10, 17.8, "CE*I / I for nær"), (11, 17.83, "GC* (I, E for nær)"), (12, 17.85, "G*E, I C for nær"), (13, 17.88, "E*GIC"), (15, 19.92, "*IEGC"), (15, 23.92, "*EGC"), (16, 17.95, "I*(GE)C"), (17, 17.47, "(GE)*C"), (17, 21.97, "GE*C"), (18, 17.33, "G*C"), (19, 19.02, "G*EC"), (19, 22.02, "GI*EC")]
if __name__ == "__main__":
    for dag, kl, f in OBS:
        rad, m = maaner(jd(1610, 1, dag, kl - 1)); alle = sorted([(x, n) for (x, y, b), n in zip(m, NAVN)] + [(0, "*")])
        print(f"{dag:2d}. kl. {kl:5.2f}  {''.join(n for x, n in alle)}  " + "  ".join(f"{n}{x:+.2f}'" for x, n in alle if n != "*") + f"   r={rad*60:.1f}\"   artikkelen: {f}")

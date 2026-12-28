"""Scenene til «Hvorfor GPS trenger Einstein». Rendres av film_motor.py. Forskjellen mellom klokkene er sterkt overdrevet, og avstandene er ikke i riktig målestokk."""
import os
from mathutils import Matrix
from f3_felles import *
from film_vektlos import vipp, romlys
from film_utover import slette, traer
TEAL, ORA, SIG = (.03, .42, .36), (.90, .24, .04), (.10, .62, 1.0)
class Skall:
    """Lysende kuleflate, sterkest langs kanten. Med ring i planet y = 0, der kanten går gjennom det stedet signalet er kommet til."""
    def __init__(k, s, farge=SIG, tykk=.022, bue=(0, 6.2832)):
        m, l = nytt_stoff("skall"); v = node(m, "ShaderNodeLayerWeight", Blend=.5); a = matte(m, "POWER", v.outputs["Facing"], 5.0); k.m = matte(m, "MULTIPLY", a.outputs[0], .1); e = node(m, "ShaderNodeEmission"); e.inputs[0].default_value = (*farge, 1); l.new(k.m.outputs[0], e.inputs[1]); q, tr, ut = node(m, "ShaderNodeAddShader"), node(m, "ShaderNodeBsdfTransparent"), node(m, "ShaderNodeOutputMaterial"); l.new(e.outputs[0], q.inputs[0]); l.new(tr.outputs[0], q.inputs[1]); l.new(q.outputs[0], ut.inputs[0]); k.o = s.kule(1, (0, 0, 0), m, 96); k.o.visible_shadow = False; k.o.visible_glossy = k.o.visible_diffuse = False; k.e = s.lys_stoff(farge, 1.1); k.r = s.strek(260, tykk, k.e); k.r.o.visible_shadow = False; k.bue = bue
    def sett(k, c, r, u=1.0): k.o.location = c; k.o.scale = (max(r, 1e-3),) * 3; k.o.hide_render = bool(u < .01 or r < .02); k.m.inputs[1].default_value = .16 * u; c = V(c); w = np.linspace(*k.bue, 260); k.r.sett(np.array(c)[None] + r * np.stack([np.cos(w), 0 * w, np.sin(w)], 1), None, bool(u > .01 and r > .02)); emi(k.e)[1].default_value = 1.1 * u
def mobil(s, st=1.0, pz=.0):
    """Mobil med kart og en blå prikk. Skjermen ser mot -y."""
    g = gruppe(s); g.scale = (st,) * 3; mo, me = s.stoff((.02, .024, .032), .4, .25), s.stoff((.5, .52, .58), .9, .25); s.boks((.62, .07, 1.22), (0, 0, 0), me, .03, g); s.boks((.58, .075, 1.18), (0, -.002, 0), mo, .03, g); L = lambda f, st_=.8: s.lys_stoff(f, st_); s.boks((.53, .01, 1.08), (0, -.036, 0), L((.045, .10, .085)), 0, g); ve = L((.35, .37, .36), .7); va = L((.03, .13, .30), .8)
    s.flate([(-.265, -.0425, -.54), (.02, -.0425, -.54), (-.08, -.0425, -.36), (-.12, -.0425, -.15), (-.265, -.0425, -.05)], [(0, 1, 2, 3, 4)], va, forelder=g)
    for a, b, w in (((-.265, .22), (.265, .32), .026), ((.10, -.54), (.06, .54), .030), ((-.10, -.10), (.265, -.22), .018), ((-.19, .02), (-.14, .54), .014), ((.07, -.02), (.265, .06), .014)): a, b = V((a[0], -.043, a[1])), V((b[0], -.043, b[1])); n = (b - a).normalized().cross(V((0, 1, 0))) * w / 2; s.flate([a - n, b - n, b + n, a + n], [(0, 1, 2, 3)], ve, forelder=g)
    def skive(r, f, y, st_=1.0): o = s.dreid([(0, 0), (r, 0)], L(f, st_), 40, (.065, y, pz), g); o.rotation_euler = (math.pi / 2, 0, 0); return o
    g_ = skive(.115, (.02, .13, .42), -.045, .9); skive(.062, (.9, .95, 1), -.047, 1.1); skive(.046, (.02, .22, 1.0), -.049, 1.2); return g, g_
TLFHAND = os.environ.get("TLFHAND", os.path.expanduser("~/Movies/fysikklab-film/utkast/hand/ut/hand-telefon.blend"))      # lages av hand.py telefon
HLEDD = (6.03, -11.65, 5.04)      # håndleddet i mobilens system, skrives ut av hand.py
CMT = .062      # en centimeter av hånda i mobilens egne enheter
def tlfhender(s, g, farge):
    """To hender som holder mobilen g. Hånda er lagret i mobilens system (x mot høyre på skjermen, y opp, z ut av skjermen), og venstre hånd er et speilbilde."""
    with bpy.data.libraries.load(TLFHAND) as (a, b): b.objects = ["hand-telefon"]
    h = b.objects[0].data; m = hud(s, farge); n, l = m.node_tree.nodes, m.node_tree.links; c = n.new("ShaderNodeVertexColor"); c.layer_name = "Color"; q = n.new("ShaderNodeMix"); q.data_type = "RGBA"; q.blend_type = "MULTIPLY"; q.inputs["Factor"].default_value = 1; l.new(c.outputs[0], q.inputs["A"]); q.inputs["B"].default_value = (farge[0] / .76, farge[1] / .47, farge[2] / .34, 1); l.new(q.outputs["Result"], prins(m)["Base Color"]); ut = []
    for x in (1, -1):
        me = h.copy(); me.transform(Matrix(((x * CMT, 0, 0, 0), (0, 0, -CMT, 0), (0, CMT, 0, 0), (0, 0, 0, 1)))); x < 0 or None; me.flip_normals() if x < 0 else None; me.materials.clear(); me.materials.append(m); o = bpy.data.objects.new("tlfhand", me); bpy.context.scene.collection.objects.link(o); o.parent = g; ut.append(o)
    return ut
def apning(o):
    s = scene(24, (.012, .018, .045), "None", .4); slette(s, 0, (.014, .030, .026)); s.stjerner(1500, 300, str_=.8); traer(s, [(-9, -14), (-6, -18), (-13, -11), (4, -17), (8, -13), (12, -16), (-17, -16), (16, -12), (0, -21), (-3, -24), (20, -19), (-22, -20)], 4); s.lampe((6, 5, 6), (0, 0, 1), 420, 3, (1, .86, .68)); s.lampe((-6, -4, 5), (0, 0, 1), 520, 4, (.45, .62, 1)); s.lampe((0, -9, 3), (0, 0, 1), 260, 5, (1, .55, .35)); s.lampe((0, -17, 9), (0, -25, 9.5), 500, 5, (.8, .88, 1)); p = Person(s, genser=(.70, .28, .04), hudf="b", haar=(.02, .012, .008)); p.g.location = (0, 0, 1.06); m, pr = mobil(s, .25, .13); m.rotation_euler = (math.radians(-44), 0, math.pi - .05); tlfhender(s, m, HUD["b"]); p.hd.o.hide_render = True; [setattr(q, "hide_render", True) for q in p.sno]; sa = [satellitt(s) for _ in range(3)]; [setattr(q, "scale", (.42,) * 3) for q in sa]; b = [s.strek(80, .035, s.lys_stoff((.22, .40, .75), .45)) for _ in sa]; F = ((-10.5, 8.2, .30, 0), (1.0, 11.4, .24, 1.7), (11.5, 7.6, .26, 3.0))
    def sett(t):
        i = t - o.fra; u = mellom(i, 3.4, 7.0); m.location = (.015, -.53, 1.42); bpy.context.view_layer.update(); W = [m.matrix_world @ V((x * HLEDD[0] * CMT, -HLEDD[2] * CMT, HLEDD[1] * CMT)) - p.g.location for x in (1, -1)]; p.still(hender=W, albuer=((-.8, .3, -1), (.8, .3, -1)), hode=(.34 - .70 * u, 0, 0), smil=.9, krum=.9); s.merker = {}; pr.scale = (1 + .25 * math.sin(3 * i),) * 2 + (1,)
        for k, (x, z, v, f) in enumerate(F): q = V((x + v * (i - 4), -25, z)); sa[k].location = q; sa[k].rotation_euler = (.3, .9 + .5 * k, .4 * k); b[k].sett([(x_, -26, z - .010 * (x_ - x) ** 2) for x_ in np.linspace(x - 9, x + 9, 80)], None, False)
        c = V(bane([(o.fra, -.62, .34, 1.98), (o.fra + 3.2, -.72, .62, 1.98), (o.til, -1.5, 5.6, 1.15)], t)); mo = V(bane([(o.fra, .04, -.50, 1.40), (o.fra + 3.2, .04, -.6, 1.44), (o.til, -.45, -12, 4.3)], t)); s.se(c, mo, bane([(o.fra, 50), (o.fra + 3.2, 44), (o.til, 30)], t)[0])
    return s, sett
RK = 14.0
def jordtopp(s, vri=150, ned=0.0): j = vipp(jordklode(s, RK, (0, 0, -RK - ned), vri), 1.05, vri); return j
def paajord(x, h=0.0): w = x / RK; return V((math.sin(w) * (RK + h), 0, math.cos(w) * (RK + h) - RK)), w
def signal(o):
    """Ett signal, og så flere satellitter. Alt står i planet y = 0, så ringene viser hvor langt signalene er kommet."""
    s = scene(24, (.0008, .0012, .003), "None", .45); jordtopp(s); romlys(s, 3.0); m, pr = mobil(s, .62); q, w = paajord(.9, .38); m.location = q; m.rotation_euler = (0, w, 0); Q = V((q.x, 0, q.z)); S = (V((-4.5, 0, 2.75)), V((5.6, 0, 2.5)), V((2.3, 0, 3.15)), V((-1.5, 0, 3.0))); sa = [satellitt(s) for _ in S]; kl = Klokke(s, .55, ORA); T2 = o.S["flere"]["fra"]; sk = [Skall(s, f) for f in (SIG, (1, .42, .08), (.10, .85, .50), (.75, .35, 1.0))]; pk = Glod(s, (.4, .8, 1), 4)
    for k, a in enumerate(sa): a.location = S[k]; a.scale = (.26,) * 3; a.rotation_euler = (.2, 1.1 + .7 * k, .2)
    def sett(t):
        i = t - o.fra; j = t - T2; kl.g.location = S[0] + V((1.6, -.1, .10)); kl.vis(i / 6.0); kl.g.scale = (1 - .999 * mellom(j, 0, .6),) * 3; s.merker = {}
        A, B = 3.4, 7.8; u = klem((i - A) / (B - A)); R = [(Q - c).length for c in S]
        if j < 0: sk[0].sett(S[0], R[0] * u, 1 if i > A else 0); [k.sett((0, 0, 0), .001, 0) for k in sk[1:]]
        else:
            for k, (a, b) in enumerate(((0, .01), (1.0, 2.4), (2.6, 4.0), (8.6, 9.8))): sk[k].sett(S[k], R[k] * klem((j - a) / (b - a)), 1 if j >= a else 0)
        for k, a in enumerate(sa): v = 1 if k == 0 else mellom(j, (0, .2, 1.4, 7.4)[k], (0, .9, 2.1, 8.1)[k]); a.scale = (.26 * max(v, .001),) * 3; a.hide_render = False
        pk.sett(Q + V((0, -.3, 0)), .42, .7 * max(puls(i, B - .1, B + 1.3, .2, .9) if j < 0 else 0, .8 * mellom(j, 3.8, 4.6))); s.merker = {"avstand": (*(S[0].lerp(Q, .5) + V((.1, 0, .55))), mellom(i, 10.2, 11.0) * (1 - mellom(j, 0, .4)))}
        az, el, av, x, z = bane([(o.fra, -84, 3, 12.6, -.8, 1.55), (T2, -90, 2, 13.0, -.2, 1.5), (o.til, -92, 2, 14.4, .4, 1.5)], t); s.se(rundt(az, el, av, (x, 0, z)), (x, 0, z), 40)
    return s, sett
def mikro(o):
    """Lyset går 300 m på ett mikrosekund. En enhet er 25 m."""
    s = scene(24, (.010, .016, .036), "None", .4); slette(s, 0, (.014, .030, .026)); s.lampe((-9, -12, 14), (0, 0, 0), 4200, 7, (1, .93, .84)); s.lampe((12, -4, 9), (0, 0, 0), 2200, 8, (.6, .75, 1)); s.lampe((0, 12, 8), (0, 0, 0), 1500, 8, (.8, .88, 1)); matt(s); rn = np.random.default_rng(4); st, bl = s.stoff((.10, .055, .03), 0, .8), [s.stoff(f, 0, .8) for f in ((.02, .10, .05), (.03, .13, .05))]; hv, tk = s.stoff((.82, .82, .78), 0, .5), [s.stoff(f, 0, .6) for f in ((.45, .07, .04), (.10, .12, .16), (.30, .10, .04))]
    for k in range(34):
        x, y = rn.uniform(-9, 9), rn.uniform(1.3, 5.5); h = rn.uniform(.35, .6); s.ror([(x, y, 0), (x, y, .3 * h)], .03, st); s.dreid([(.26 * h, .2 * h), (0, 1.15 * h)], bl[k % 2], 12, (x, y, 0))
    for k, x in enumerate((-5.2, -3.4, -1.2, 1.6, 3.2, 5.4)): y = 1.0 + .5 * (k % 2); s.boks((.46, .34, .24), (x, y, .12), (hv, s.stoff((.55, .08, .04), 0, .6), hv)[k % 3], .005); s.flate([(x - .27, y - .21, .23), (x + .27, y - .21, .23), (x + .27, y, .42), (x - .27, y, .42), (x + .27, y + .21, .23), (x - .27, y + .21, .23)], [(0, 1, 2, 3), (3, 2, 4, 5)], tk[k % 3])
    L = 12.0; s.boks((L, .34, .05), (0, -.6, .03), s.stoff((.80, .62, .20), 0, .5), .01); mo = s.stoff((.03, .035, .05), 0, .5); [s.boks((.035, .34 if k % 10 == 0 else .20 if k % 5 == 0 else .12, .012), (-6 + .4 * k, -.77 + (.17 if k % 10 == 0 else .10 if k % 5 == 0 else .06), .060), mo, 0) for k in range(31)]; kl = Klokke(s, .92, ORA, 10, False); kl.g.location = (0, 3.2, 2.05); s.ror([(0, 3.3, 0), (0, 3.3, 1.2)], .07, mo); gl = Glod(s, (.55, .85, 1), 3); ku = s.kule(.085, (0, 0, 0), s.lys_stoff((.8, .95, 1), 3), 24); sp = s.strek(40, .035, s.lys_stoff(SIG, 1.5)); li = bpy.data.lights.new("p", "POINT"); li.color = (.4, .75, 1); li.shadow_soft_size = .1; lo = s.nytt("p", li)
    def sett(t):
        i = t - o.fra; u = klem((i - 2.8) / 4.6); x = -6 + 12 * u; p = V((x, -.6, .26)); v = bool(i > 2.6); ku.location = p; ku.hide_render = not v; gl.sett(p + V((0, -.1, 0)), .6, .9 if v else 0); lo.location = p + V((0, -.1, .15)); li.energy = 14 if v else 0; sp.sett([(-6, -.6, .26), p], [.2 + .8 * k / 39 for k in range(40)], u > .01); kl.vis(u); s.merker = {k: (-6 + 4 * n, -1.02, -.10, 1) for n, k in enumerate(("0 m", "100 m", "200 m", "300 m"))}; s.merker["1 µs"] = (2.35, 3.2, 2.1, mellom(i, 7.2, 7.9))
        az, el, av = bane([(o.fra, -100, 20, 16.5), (o.til, -84, 15, 15.2)], t); s.se(rundt(az, el, av, (0, .4, .85)), (0, .4, .85), 40)
    return s, sett
def klokker(o):
    """Klokka på bakken og klokka i satellitten. n: fart, hoyde eller rette."""
    n = o.navn(o.fra + .01); s = scene(24, (.0008, .0012, .003), "None", .45); j = jordtopp(s, 150); romlys(s, 3.0); a, b = Klokke(s, .78, TEAL), Klokke(s, .78, ORA); sa = satellitt(s); sa.scale = (.36,) * 3; mo = s.stoff((.3, .33, .4), .6, .4); st = s.ror([(0, 0, -.5), (0, 0, 0)], .06, mo, forelder=a.g); st.location = (0, .05, -.75); vp = lyspil(s, BLAAP, .055); sp = s.strek(80, .018, s.lys_stoff((.25, .45, .9), .7)); lin = [s.ror([V((0, .5, z)), V((0, .5, z + .14))], .016, s.lys_stoff((.5, .65, .95), .7)) for z in np.arange(1.75, 2.62, .25)]; gp = [lyspil(s, ORAP, .032) for _ in range(4)]
    def sett(t):
        i = t - o.fra; W = 1 / 4.0; ra = dict(fart=.86, hoyde=1.16, rette=1.0)[n]; a.vis(W * i); b.vis(W * i * ra); s.merker = {}; [setattr(q, "hide_render", n != "hoyde") for q in lin]
        if n == "hoyde": pa, pb = V((0, 0, .98)), V((0, 0, 3.50)); q = pb + V((2.15, .1, .05)); a.g.rotation_euler = (0, 0, 0)
        else: x = -3.2 + .50 * i if n == "fart" else -1.6 + .42 * i; q, w = paajord(x * .9, 3.15); pb = q + V((-1.55, -.1, -.02)); pa = paajord(-1.6, .98)[0]; a.g.rotation_euler = (0, -1.6 / RK, 0); j.rotation_euler = (1.05, 0, math.radians(150))
        a.g.location, b.g.location, sa.location = pa, pb, q; sa.rotation_euler = (.15, 1.35 if n != "hoyde" else 1.2, .15); g = mellom(i, .8, 1.6) * (n == "fart"); vp.sett(q + V((1.75, -.1, -.12)), V((1.45, 0, 0)) * g); s.merker["v"] = (q.x + 3.5, -.1, q.z + .02, g); sp.sett([paajord(xx, 3.15)[0] + V((0, .3, 0)) for xx in np.linspace(-9, max(-8.9, (q.x) * 1.0), 80)], None, n != "hoyde")
        for k, p in enumerate(gp): h = .55 + .85 * k; g2 = mellom(i, 6.6, 7.4) * (n == "hoyde"); p.sett((-3.0, 0, h + .55), (0, 0, -(.62 * (1 / (1 + .32 * k)) ** 1.5) * g2))
        s.merker["på bakken"] = (*(pa + V((-1.45 if n != "hoyde" else 1.55, 0, 0))), 1); s.merker["i satellitten"] = (*(pb + (V((0, 0, -1.02)) if n != "hoyde" else V((-1.65, 0, 0)))), 1)
        az, el, av, z = bane([(o.fra, -84, 3, 13.8, 1.95), (o.til, -94, 2, 14.4, 1.95)], t); s.se(rundt(az, el, av, (0, 0, z)), (0, 0, z), 40)
    return s, sett
def maaler(o):
    """Viser fra −50 til +50 mikrosekunder per døgn. Først −7,2 for farten, så +45,7 til for høyden."""
    s = scene(24, (.006, .009, .018), "None", .3); studio(s, 1.7, -.62, (.022, .032, .055), .4); matt(s); R = 2.35; vk = lambda u: math.pi / 2 - u / 50 * math.radians(78); pk = lambda u, r, y=0.0: V((r * math.cos(vk(u)), y, r * math.sin(vk(u)))); fl = s.stoff((.045, .055, .085), .2, .4); g = gruppe(s)
    w = np.linspace(math.radians(-4), math.radians(184), 90); s.flate([(0, .10, 0)] + [(2.95 * math.cos(a), .10, 2.95 * math.sin(a)) for a in w], [(0, k, k + 1) for k in range(1, 90)], fl); s.ror([(2.95 * math.cos(a), .06, 2.95 * math.sin(a)) for a in w], .07, s.stoff((.5, .53, .6), .9, .25), True)
    def bue(a, b, f, r=R, d=.20): u = np.linspace(a, b, 60); return s.flate([tuple(pk(x, r + e, .04)) for x in u for e in (-d, d)], [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(59)], s.lys_stoff(f, .55))
    bue(-50, -.6, (.05, .30, .95)); bue(.6, 50, (1.0, .30, .05)); hv = s.lys_stoff((.8, .85, .95), .9); [s.ror([pk(u, 1.95, .02), pk(u, 2.10 if u % 50 else 2.14, .02)], .014 if u % 50 else .026, hv) for u in range(-50, 51, 10)]; vi = s.strek(2, .045, s.stoff((.90, .92, .96), .1, .3, .3)); s.dreid([(0, -.12), (.20, -.12), (.20, .05), (0, .05)], s.stoff((.6, .62, .68), .9, .25), 40).rotation_euler = (math.pi / 2, 0, 0); sp = s.strek(60, .035, s.lys_stoff((1, .75, .2), 1.0))
    def sett(t):
        i = t - o.fra; f, h = mellom(i, 1.0, 2.3), mellom(i, 4.0, 6.0); u = -7.2 * f + 45.7 * h; vi.sett([pk(u, -.35, -.10), pk(u, 2.05, -.10)], [1.5, .35]); sp.sett([pk(x, 1.72, -.02) for x in np.linspace(0 if h == 0 else 0, u, 60)], None, abs(u) > .3); s.merker = {"0": (*pk(0, 2.74, -.1), 1), "−50": (*pk(-50, 2.86, -.1), 1), "+50": (*pk(50, 2.86, -.1), 1), "for sakte": (-3.75, 0, 1.6, mellom(i, .4, 1.2)), "for fort": (3.75, 0, 1.6, mellom(i, .4, 1.2))}
        az, el, av = bane([(o.fra, -96, 5, 12.0), (o.til, -86, 4, 11.0)], t); s.se(rundt(az, el, av, (0, 0, 1.28)), (0, 0, 1.28), 40)
    return s, sett
def fjell(s, sted, H, B, seed, snø=.45, n=90):
    """Et fjell med rygger: høyde H og bredde B."""
    g = np.random.default_rng(seed); fa = g.uniform(0, 6.28, 12); u = np.linspace(-1, 1, n); X, Y = np.meshgrid(u, u); r = np.hypot(X, Y); a = np.arctan2(Y, X); ry = sum(.5 ** k * (1 - np.abs(np.sin((k + 1.5) * a * 1.0 + fa[k] + 1.6 * r))) for k in range(5)) / 1.9; st = sum(.5 ** k * np.sin((5 * 2 ** k) * X + fa[k]) * np.cos((5 * 2 ** k) * Y + fa[k + 6]) for k in range(4)); h = np.clip(1 - r, 0, 1) ** 1.25 * (.62 + .50 * ry * np.clip(r * 3, 0, 1) + .38 * (1 - np.clip(r * 3, 0, 1))) + .045 * st * np.clip(1 - r, 0, 1) * np.clip(r * 4, 0, 1); h = h / h.max() * H; m = s.stoff((.2, .2, .2), 0, .9); t = m.node_tree; tc = t.nodes.new("ShaderNodeTexCoord"); sp = t.nodes.new("ShaderNodeSeparateXYZ"); t.links.new(tc.outputs["Object"], sp.inputs[0]); nz = t.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 2.2; nz.inputs["Detail"].default_value = 5; t.links.new(tc.outputs["Object"], nz.inputs["Vector"]); z = matte(m, "MULTIPLY_ADD", nz.outputs[0], .5, -.25); q = matte(m, "ADD", matte(m, "DIVIDE", sp.outputs[2], H).outputs[0], z.outputs[0]); rp = rampe(m, (0, (.02, .045, .035)), (.18, (.055, .06, .065)), (snø, (.10, .105, .12)), (snø + .08, (.72, .76, .84)), (1, (.85, .88, .94))); t.links.new(q.outputs[0], rp.inputs[0]); t.links.new(rp.outputs[0], prins(m)["Base Color"])
    o = s.flate([(X[i, j] * B, Y[i, j] * B, h[i, j] - .10) for i in range(n) for j in range(n)], [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(n - 1) for j in range(n - 1)], m, True); o.location = sted; return o
def feil(o):
    """En enhet er 2 km. Signalet regnes 11,5 km for kort, og Mount Everest står der til sammenlikning."""
    s = scene(24, (.014, .024, .055), "None", .4); slette(s, 0, (.016, .032, .032)); s.stjerner(500, 300, str_=.6); s.lampe((-20, -18, 22), (0, 0, 0), 2.6, .03, (1, .86, .70), True); s.lampe((18, -10, 10), (0, 0, 0), .7, .5, (.45, .62, 1), True); fjell(s, (6.6, 4.5, 0), 4.42, 6.2, 3); fjell(s, (-9.5, 9, 0), 2.3, 6, 8, .7); fjell(s, (15, 10, 0), 2.8, 6.5, 12, .6); fjell(s, (-1.5, 15, 0), 1.9, 7, 5, .8); m, pr = mobil(s, .85); m.location = (-2.2, -.5, .56); sk = Skall(s, tykk=.045, bue=(math.pi * 1.35, math.pi * 1.65)); S = V((-2.2, 1.0, 46)); mk = s.strek(2, .030, s.lys_stoff((1, .30, .06), 1.1)); e = [s.strek(2, .030, s.lys_stoff((1, .30, .06), 1.1)) for _ in range(2)]; hv = s.lys_stoff((.8, .86, .95), .8); fm = s.strek(2, .022, hv); fl = [s.strek(2, .022, hv) for _ in range(2)]
    def sett(t):
        i = t - o.fra; z0 = 5.75; z = z0 + 6.0 * (1 - mellom(i, 1.6, 5.0)); sk.sett(S, 46 - z, mellom(i, 1.4, 2.0)); g = mellom(i, 6.0, 7.2); a, b = V((-2.2, -.5, z0 - .04)), V((-2.2, -.5, z0 + (1.22 - z0) * g)); mk.sett([a, b], None, g > .02); e[0].sett([a - V((.25, 0, 0)), a + V((.25, 0, 0))], None, g > .02); e[1].sett([b - V((.25, 0, 0)), b + V((.25, 0, 0))], None, g > .9); h = mellom(i, 9.0, 9.8); X = 2.75; fm.sett([(X, 1.0, .05), (X, 1.0, .05 + 4.4 * max(h, .01))], None, h > .02); [q.sett([(X - .2, 1.0, zz), (X + .2, 1.0, zz)], None, h > .9) for q, zz in zip(fl, (.05, 4.45))]
        s.merker = {"11,5 km": (-3.35, -.5, 3.4, g), "beregnet hit": (-5.0, -.5, 5.2, mellom(i, 4.8, 5.6)), "her er du": (-3.75, -.5, .5, mellom(i, .6, 1.4)), "Mount Everest": (1.45, 1.0, 2.55, h), "8,8 km": (1.45, 1.0, 2.0, h)}
        az, el, av, zz = bane([(o.fra, -98, 5, 21.5, 3.0), (o.til, -88, 3, 20.6, 3.05)], t); s.se(rundt(az, el, av, (.8, 0, zz)), (.8, 0, zz), 40)
    return s, sett
def verksted(o):
    s = scene(24, (.030, .036, .048), "None", .3); s.boks((60, 60, .2), (0, 0, -.1), s.stoff((.20, .23, .28), 0, .35), 0); s.boks((60, .2, 14), (0, 5, 6), s.stoff((.26, .30, .36), 0, .8), 0); [s.boks((.06, .05, 12), (x, 4.88, 6), s.stoff((.13, .15, .19), 0, .6), 0) for x in range(-14, 15, 2)]; s.lampe((-4, -6, 7), (0, 0, 1), 620, 4, (1, .97, .92)); s.lampe((6, -3, 6), (0, 0, 1), 420, 4, (.8, .9, 1)); sa = satellitt(s); sa.scale = (.52,) * 3; sa.location = (3.0, .9, 1.75); sa.rotation_euler = (0, math.pi / 2, .10); me = s.stoff((.55, .58, .64), .9, .3); s.ror([(3.0, .9, 0), (3.0, .9, 1.2)], .11, me); s.dreid([(0, 0), (.75, 0), (.75, .08), (0, .10)], me, 48, (3.0, .9, 0)); b = Klokke(s, .78, ORA); b.g.location = (-.55, 0, 1.52); a = Klokke(s, .78, TEAL); a.g.location = (-4.1, .4, 1.9); s.ror([(-.55, .06, 0), (-.55, .06, .8)], .07, me); s.dreid([(0, 0), (.5, 0), (.5, .06), (0, .08)], me, 48, (-.55, .06, 0)); s.ror([(-4.1, .46, 0), (-4.1, .46, 1.2)], .07, me); s.dreid([(0, 0), (.5, 0), (.5, .06), (0, .08)], me, 48, (-4.1, .46, 0)); p = Person(s, genser=(.78, .80, .84), bukse=(.70, .73, .78), haar=(.16, .06, .02), hudf="c", frisyre=1); p.g.location = (-1.85, -.05, 1.06); p.g.rotation_euler = (0, 0, .62)
    def sett(t):
        i = t - o.fra; W = 1 / 4.0; a.vis(W * i); b.vis(W * i * (1 - .14 * mellom(i, 1.2, 1.6))); u = mellom(i, .3, 1.4) * (1 - mellom(i, 3.4, 4.6)); p.still(hender=((-.33, -.08, -.16), V((.33, -.05, -.17)).lerp(V((.62, -.24, .52)), u)), frem=((0, -.15, -1), V((0, -.15, -1)).lerp(V((.8, -.5, .1)), u)), bak=((-1, 0, 0), V((1, 0, 0)).lerp(V((-.4, -.3, .9)), u)), hode=(0, 0, .35 * u - .25), smil=1); s.merker = {"på bakken": (-4.1, .4, .82, 1), "til satellitten": (-.55, -.5, .52, 1)}
        az, el, av, x = bane([(o.fra, -84, 7, 10.6, -.5), (o.til, -93, 6, 10.0, -.3)], t); s.se(rundt(az, el, av, (x, 0, 1.55)), (x, 0, 1.55), 38)
    return s, sett
def husk(o):
    s = scene(24, (.0008, .0012, .003), "None", .45); jordklode(s, 2.0, (0, 0, 0), 0); romlys(s, 3.2); j = [q for q in bpy.data.objects if q.type == "MESH" and q.location.length < .01 and q.name.startswith("flate")]; lin = s.lys_stoff((.16, .34, .72), .45); sa, PL = [], []
    for k in range(6):
        inc, om = math.radians(55), math.radians(60 * k + 10); e1 = V((math.cos(om), math.sin(om), 0)); e2 = V((-math.sin(om) * math.cos(inc), math.cos(om) * math.cos(inc), math.sin(inc))); PL.append((e1, e2)); s.ror([e1 * 4.15 * math.cos(a) + e2 * 4.15 * math.sin(a) for a in np.linspace(0, 6.2832, 160, endpoint=False)], .007, lin, True)
        for q in range(4): g = satellitt(s); g.scale = (.075,) * 3; sa.append((g, k, q * math.pi / 2 + .5 * k))
    pr = Glod(s, (.3, .75, 1), 3); pk = s.kule(.030, (0, 0, 0), s.lys_stoff((.5, .85, 1), 2.5), 20); la, lo = math.radians(58), 0
    def sett(t):
        i = t - o.fra; v = -1.75 + .03 * i; j[0].rotation_euler = (0, 0, v); q = V((math.cos(la) * math.cos(v + .10), math.cos(la) * math.sin(v + .10), math.sin(la))) * 2.02; pk.location = q; pr.sett(q * 1.03, .22 + .05 * math.sin(3 * i), .9)
        for g, k, f in sa: a = f + .10 * i; e1, e2 = PL[k]; g.location = e1 * 4.15 * math.cos(a) + e2 * 4.15 * math.sin(a); g.rotation_euler = (f, a, .3)
        s.merker = {"her er du": (*(q * 1.22 + V((0, 0, .12))), mellom(i, 1.0, 1.8))}; az, el, av = bane([(o.fra, -96, 20, 13.5), (o.til, -84, 16, 15.5)], t); s.se(rundt(az, el, av, (0, 0, .2)), (0, 0, .2), 40)
    return s, sett
OPPTAK = [("apning", "apning", apning), ("signal", "flere", signal), ("mikro", "mikro", mikro), ("fart", "fart", klokker), ("hoyde", "hoyde", klokker), ("sum", "sum", maaler), ("feil", "feil", feil), ("rette", "rette:0.5", verksted), ("rette:0.5", "rette", klokker), ("husk", "husk", husk)]

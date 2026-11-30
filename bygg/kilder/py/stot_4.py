# Trinn 1: Importere nødvendige biblioteker
from sympy import Eq, symbols, solve, simplify, sqrt
from IPython.display import display

# Trinn 2: Symboler for alle størrelsene. Ingen tall ennå.
m_A, m_B, g, h_0 = symbols("m_A m_B g h_0", positive=True)
v_A0, v_B0 = symbols("v_A0 v_B0", real=True)    # fartene før støtet
u = symbols("u", real=True)                      # felles fart etter støtet

# Trinn 3: Uttrykk for bevegelsesmengden
p_før = m_A * v_A0 + m_B * v_B0
p_etter = (m_A + m_B) * u

# Trinn 4: Sette opp og løse likningen
bevegelsesmengde = Eq(p_før, p_etter)
u_uttrykk = solve(bevegelsesmengde, u)[0]

# Trinn 5: Presentere løsningen
print("Bevaring av bevegelsesmengde:")
display(bevegelsesmengde)
print("Løst med hensyn på u:")
display(Eq(u, u_uttrykk))

# Hvor stor del av energien er igjen? A starter i høyden h_0, så v_A0 = √(2gh_0), og B står i ro.
# Vi skriver /2 i stedet for 0.5, så sympy kan regne nøyaktig med brøker.
Ep_0 = m_A * g * h_0
Ek_etter = (m_A + m_B) * u_uttrykk**2 / 2
andel = simplify((Ek_etter / Ep_0).subs({v_A0: sqrt(2 * g * h_0), v_B0: 0}))
print("Andelen av energien som er igjen etter støtet:")
display(Eq(symbols("E_k") / symbols("E_p"), andel))

# Til slutt setter vi inn tallene fra oppgave 3. subs bytter ut symbolene med tall.
tall = {m_A: 0.50, m_B: 1.00, g: 9.81, h_0: 0.30, v_A0: sqrt(2 * 9.81 * 0.30), v_B0: 0}
print(f"Med tallene fra oppgave 3: u = {u_uttrykk.subs(tall):.3g} m/s, andel = {andel.subs(tall):.3g}")

# Trinn 1: Importere nødvendige biblioteker
from sympy import Eq, symbols, solve, simplify, sqrt
from IPython.display import display

# Trinn 2: Symboler. B står i ro før støtet.
m_A, m_B, g, h_0, v_A0 = symbols("m_A m_B g h_0 v_A0", positive=True)
u_A, u_B = symbols("u_A u_B", real=True)     # fartene etter støtet
h_A = symbols("h_A", positive=True)          # hvor høyt A kommer opp igjen

# Trinn 3 og 4a: Likningene for et elastisk støt
bevegelsesmengde = Eq(m_A * v_A0, m_A * u_A + m_B * u_B)
energibevaring = Eq(m_A * v_A0**2 / 2, m_A * u_A**2 / 2 + m_B * u_B**2 / 2)
print("Likningene:")
display(bevegelsesmengde)
display(energibevaring)

# Trinn 4b: Løse likningssettet
løsninger = solve((bevegelsesmengde, energibevaring), (u_A, u_B))
print("Alle løsningene (u_A, u_B):")
display(løsninger)

# Den ene løsningen er farten før støtet (u_B = 0). Vi vil ha den der B har fått fart.
for løsning in løsninger:
    if løsning[1] != 0:
        u_A_uttrykk, u_B_uttrykk = simplify(løsning[0]), simplify(løsning[1])

# Trinn 5: Presentere løsningen
print("Fartene etter støtet:")
display(Eq(u_A, u_A_uttrykk))
display(Eq(u_B, u_B_uttrykk))

# A triller opp bakken: ½ m_A u_A² = m_A g h_A, og farten før støtet var v_A0 = √(2gh_0)
h_A_uttrykk = solve(Eq(m_A * u_A_uttrykk**2 / 2, m_A * g * h_A), h_A)[0]
h_A_uttrykk = simplify(h_A_uttrykk.subs(v_A0, sqrt(2 * g * h_0)))
print("Høyden A kommer opp i bakken:")
display(Eq(h_A, h_A_uttrykk))

# Tallene fra oppgave 4
tall = {m_A: 0.25, m_B: 0.75, g: 9.81, h_0: 0.30, v_A0: sqrt(2 * 9.81 * 0.30)}
print(f"Med tallene fra oppgave 4: u_A = {u_A_uttrykk.subs(tall):.3g} m/s, "
      f"u_B = {u_B_uttrykk.subs(tall):.3g} m/s, h_A = {h_A_uttrykk.subs(tall):.3g} m")

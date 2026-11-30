# Trinn 1: Importere nødvendige biblioteker
from sympy import Eq, symbols, solve

# Trinn 2a: Definere konstanter
g = 9.81          # tyngdeakselerasjon (m/s^2)

# Trinn 2b: Definere kjente størrelser (oppgave 4 i simuleringen)
h_0 = 0.30        # starthøyden til vogn A (m)
m_A = 0.25        # massen til vogn A (kg)
m_B = 0.75        # massen til vogn B (kg), står i ro før støtet

# Trinn 2c: Definere symboler for ukjente størrelser. Positiv retning: den veien A ruller ned.
v_A = symbols("v_A", positive=True)        # farten til A rett før støtet
u_A, u_B = symbols("u_A u_B", real=True)   # fartene etter støtet
h_A = symbols("h_A", positive=True)        # hvor høyt A kommer opp i bakken igjen

# Del 1: A triller ned bakken (energibevaring)
energi_ned = Eq(m_A * g * h_0, 0.5 * m_A * v_A**2)
v_A_verdi = solve(energi_ned, v_A)[0]

# Del 2: Elastisk støt (bevegelsesmengde og kinetisk energi er bevart)
p_før = m_A * v_A_verdi + m_B * 0
p_etter = m_A * u_A + m_B * u_B
Ek_før = 0.5 * m_A * v_A_verdi**2 + 0.5 * m_B * 0**2
Ek_etter = 0.5 * m_A * u_A**2 + 0.5 * m_B * u_B**2

bevegelsesmengde = Eq(p_før, p_etter)
energi_støt = Eq(Ek_før, Ek_etter)

løsninger = solve((bevegelsesmengde, energi_støt), (u_A, u_B))
print("Alle løsningene:", løsninger)

# Den ene løsningen er farten før støtet, som om vognene ikke traff hverandre (B har fortsatt farten 0).
# Vi vil ha løsningen der B har fått fart.
for løsning in løsninger:
    if abs(løsning[1]) > 1e-9:
        u_A_verdi, u_B_verdi = løsning

# Del 3: A triller opp bakken igjen (energibevaring)
energi_opp = Eq(0.5 * m_A * u_A_verdi**2, m_A * g * h_A)
h_A_verdi = solve(energi_opp, h_A)[0]

# Trinn 5: Presentere løsningen
print()
print(f"Farten til A rett før støtet: {v_A_verdi:.3g} m/s")
print(f"A etter støtet: {u_A_verdi:.3g} m/s")
print(f"B etter støtet: {u_B_verdi:.3g} m/s")
print(f"A kommer {h_A_verdi:.3g} m opp i bakken, {h_A_verdi / h_0:.3g} av starthøyden")

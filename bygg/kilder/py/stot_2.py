# Positiv retning: den veien A ruller

# Trinn 2b: Kjente størrelser rett før støtet
v_A_0 = v_A_verdi     # A har farten fra steg 1
v_B_0 = 0             # B står i ro

# Trinn 2c: Symbol for den felles farten etter støtet
u = symbols("u", real=True)

# Trinn 3: Uttrykk for bevegelsesmengden
p_før = m_A * v_A_0 + m_B * v_B_0
p_etter = (m_A + m_B) * u     # vognene henger sammen etter støtet

# Trinn 4a: Sette opp likningen
bevegelsesmengde = Eq(p_før, p_etter)

# Trinn 4b: Løse likningen
u_verdi = solve(bevegelsesmengde, u)[0]

# Trinn 5: Presentere løsningen
Ek_etter = 0.5 * (m_A + m_B) * u_verdi**2
print(f"Felles fart etter støtet: {u_verdi:.3g} m/s")
print(f"Potensiell energi på toppen: {Ep_0:.3g} J")
print(f"Kinetisk energi etter støtet: {Ek_etter:.3g} J")
print(f"Andelen som er igjen: {Ek_etter / Ep_0:.3g}")

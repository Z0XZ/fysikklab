from sympy import Eq, symbols, solve

def elastisk_støt(m_A, m_B, v_A_0, v_B_0):
    """Farten til A og B etter et elastisk støt, med farten før støtet som startverdier."""
    u_A, u_B = symbols("u_A u_B", real=True)

    bevegelsesmengde = Eq(
        m_A * v_A_0 + m_B * v_B_0,
        m_A * u_A + m_B * u_B
    )
    energibevaring = Eq(
        0.5 * m_A * v_A_0**2 + 0.5 * m_B * v_B_0**2,
        0.5 * m_A * u_A**2 + 0.5 * m_B * u_B**2
    )

    løsninger = solve((bevegelsesmengde, energibevaring), (u_A, u_B))

    # Likningene har to løsninger. Den ene er farten før støtet, som om vognene ikke traff hverandre.
    # Vi vil ha den andre.
    for u_A_verdi, u_B_verdi in løsninger:
        if abs(u_A_verdi - v_A_0) > 1e-9:
            return u_A_verdi, u_B_verdi

# Trinn 2b: Kjente størrelser (oppgave 4 i simuleringen)
g = 9.81
h_0 = 0.30
m_A = 0.25
m_B = 0.75
v_A_0 = (2 * g * h_0) ** 0.5     # samme som i steg 1, massen forkortes bort
v_B_0 = 0

# Trinn 4: Løse likningene med funksjonen
u_A, u_B = elastisk_støt(m_A, m_B, v_A_0, v_B_0)

# Trinn 5: Presentere løsningen
print(f"A etter støtet: {u_A:.3g} m/s")
print(f"B etter støtet: {u_B:.3g} m/s")

h_A = u_A**2 / (2 * g)     # A triller opp bakken igjen
print(f"A kommer {h_A:.3g} m opp i bakken")

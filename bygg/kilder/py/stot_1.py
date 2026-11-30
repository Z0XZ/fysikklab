# Trinn 1: Importere nødvendige biblioteker
from sympy import Eq, symbols, solve

# Trinn 2a: Definere konstanter
g = 9.81          # tyngdeakselerasjon (m/s^2)

# Trinn 2b: Definere kjente størrelser og startverdier
h_0 = 0.30        # starthøyden til vogn A (m)
m_A = 0.50        # massen til vogn A (kg)
m_B = 1.00        # massen til vogn B (kg)

# Trinn 2c: Definere symboler for ukjente størrelser
v_A = symbols("v_A", positive=True)    # farten til A nederst i bakken

# Trinn 3: Definere uttrykk for energi
Ep_0 = m_A * g * h_0
Ek_bunn = 0.5 * m_A * v_A**2

# Trinn 4a: Sette opp likningen
energibevaring = Eq(Ep_0, Ek_bunn)

# Trinn 4b: Løse likningen
løsning = solve(energibevaring, v_A)
v_A_verdi = løsning[0]

# Trinn 5: Presentere løsningen
print(f"Farten til A rett før støtet: {v_A_verdi:.3g} m/s")

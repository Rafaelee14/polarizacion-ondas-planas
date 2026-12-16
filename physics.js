// physics.js
// Convención: onda viajando en +z, E(z,t) = E0x cos(kz - ωt + φx) x̂ + E0y cos(kz - ωt + φy) ŷ
// δ = φy - φx
// Sentido de giro: visto desde +z MIRANDO HACIA EL ORIGEN (es decir, mirando en -z).
//   δ ∈ (0, π)  -> dextrógira (giro antihorario visto desde +z hacia origen)
//   δ ∈ (-π, 0) -> levógira  (giro horario)
//   δ = 0, π    -> lineal

export function delta(phiX, phiY) {
  // Normaliza a (-π, π]
  let d = phiY - phiX;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  return d;
}

export function polarizationType(E0x, E0y, phiX, phiY) {
  const d = delta(phiX, phiY);
  const eps = 1e-9;

  const isLinear = Math.abs(Math.sin(d)) < 1e-6;
  if (isLinear) return "Lineal";

  const isCircular =
    Math.abs(E0x - E0y) < 1e-6 && Math.abs(Math.abs(d) - Math.PI / 2) < 1e-6;
  if (isCircular) return "Circular";

  return "Elíptica";
}

export function rotationSense(E0x, E0y, phiX, phiY) {
  const d = delta(phiX, phiY);
  if (Math.abs(Math.sin(d)) < 1e-6) return "—"; // lineal
  return d > 0 ? "Dextrógira (RH)" : "Levógira (LH)";
}

// Relación axial AR = Emax / Emin  (>= 1)
// Fórmula: AR = sqrt( (a^2 + b^2 + sqrt((a^2-b^2)^2 + 4 a^2 b^2 cos^2 δ)) /
//                     (a^2 + b^2 - sqrt((a^2-b^2)^2 + 4 a^2 b^2 cos^2 δ)) )
// con a = E0x, b = E0y
export function axialRatio(E0x, E0y, phiX, phiY) {
  const d = delta(phiX, phiY);
  const a2 = E0x * E0x;
  const b2 = E0y * E0y;
  const disc = Math.sqrt(
    (a2 - b2) * (a2 - b2) + 4 * a2 * b2 * Math.cos(d) * Math.cos(d)
  );
  const num = a2 + b2 + disc;
  const den = a2 + b2 - disc;
  if (den < 1e-12) return Infinity; // lineal puro: Emin = 0
  return Math.sqrt(num / den);
}

// Ángulo de inclinación de la elipse τ (rad), con τ ∈ (-π/2, π/2]
// tan(2τ) = 2 E0x E0y cos δ / (E0x^2 - E0y^2)
export function tiltAngle(E0x, E0y, phiX, phiY) {
  const d = delta(phiX, phiY);
  const a2 = E0x * E0x;
  const b2 = E0y * E0y;
  if (Math.abs(a2 - b2) < 1e-12 && Math.abs(Math.cos(d)) < 1e-12) {
    return Math.PI / 4; // circular: inclinación indefinida, devolvemos 45°
  }
  const twoTau = Math.atan2(2 * E0x * E0y * Math.cos(d), a2 - b2);
  return twoTau / 2;
}

// Campo E(z, t) — devuelve {x, y}
export function evalE(z, t, E0x, E0y, phiX, phiY, k = 1, omega = 1) {
  const phase = k * z - omega * t;
  return {
    x: E0x * Math.cos(phase + phiX),
    y: E0y * Math.cos(phase + phiY),
    z: 0,
  };
}

// Ley de Malus con filtro a ángulo theta (respecto a x)
// Intensidad transmitida = |E · û|^2 donde û = (cosθ, sinθ)
export function malusTransmittedIntensity(E0x, E0y, phiX, phiY, theta) {
  const d = delta(phiX, phiY);
  const ux = Math.cos(theta);
  const uy = Math.sin(theta);
  // <E> = (E0x^2 ux^2 + E0y^2 uy^2 + 2 E0x E0y ux uy cos δ) / 2
  const I =
    0.5 *
    (E0x * E0x * ux * ux +
      E0y * E0y * uy * uy +
      2 * E0x * E0y * ux * uy * Math.cos(d));
  return Math.max(I, 0);
}
/**
 * Ola grande (marea alta): perfil rompiente con rulo ancho y visible.
 * 4 ciclos × 600 u → viewBox 2400; valle fijo para tile sin cortes.
 */
const W = 600;
const CYCLES = 4;
const TROUGH = 130;

function waveCycle(ox) {
  const p = (lx, y) => `${ox + lx} ${y}`;

  return [
    `C ${p(55, TROUGH - 2)} ${p(110, TROUGH - 18)} ${p(165, TROUGH - 42)}`,
    `C ${p(210, TROUGH - 68)} ${p(250, TROUGH - 88)} ${p(285, 25)}`,
    // Rulo tipo ola rompiendo: sube, cae abrupto, sin forma de corazón
    `C ${p(305, 8)} ${p(325, 0)} ${p(340, 5)}`,
    `C ${p(355, 10)} ${p(360, 25)} ${p(350, 40)}`,
    `C ${p(340, 55)} ${p(320, 50)} ${p(305, 35)}`,
    `C ${p(290, 20)} ${p(295, 65)} ${p(322, 94)}`,
    `C ${p(380, TROUGH - 18)} ${p(470, TROUGH - 4)} ${p(545, TROUGH - 1)}`,
    `C ${p(580, TROUGH + 1)} ${p(592, TROUGH)} ${p(W, TROUGH)}`,
  ].join(" ");
}

let d = `M 0 ${TROUGH} ${waveCycle(0)}`;
for (let i = 1; i < CYCLES; i++) {
  d += ` ${waveCycle(i * W)}`;
}
d += " L 2400 180 L 0 180 Z";

console.log(d);

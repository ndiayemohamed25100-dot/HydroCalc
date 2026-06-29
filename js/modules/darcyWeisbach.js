import { GRAVITY } from '../utils/constants.js';

/**

Calcule la perte de charge par Darcy-Weisbach avec détermination du coefficient de frottement

par Colebrook-White (régime turbulent) ou Poiseuille (laminaire).

@param {Object} params

@param {number} params.Q - Débit (m³/s) > 0

@param {number} params.D - Diamètre (m) > 0

@param {number} params.L - Longueur (m) > 0

@param {number} params.epsilon_mm - Rugosité absolue (mm) > 0

@param {number} params.nu - Viscosité cinématique (m²/s) > 0

@returns {Object} Résultats complets
*/
export function calculateDarcyWeisbach({ Q, D, L, epsilon_mm, nu }) {
if (Q <= 0) throw new Error('Le débit Q doit être strictement positif');
if (D <= 0) throw new Error('Le diamètre D doit être strictement positif');
if (L <= 0) throw new Error('La longueur L doit être strictement positive');
if (epsilon_mm <= 0) throw new Error('La rugosité epsilon doit être strictement positive');
if (nu <= 0) throw new Error('La viscosité cinématique nu doit être strictement positive');

const area = Math.PI * D * D / 4;
const velocity = Q / area;
const Re = velocity * D / nu;

let f;
let regime;

if (Re < 2300) {
// Laminaire : Poiseuille
f = 64 / Re;
regime = 'Laminaire';
} else if (Re < 4000) {
// Transitoire : on utilise Colebrook-White mais on signale
regime = 'Transitoire';
f = computeColebrook(epsilon_mm / 1000, D, Re);
} else {
// Turbulent
regime = 'Turbulent';
f = computeColebrook(epsilon_mm / 1000, D, Re);
}

const headLoss = f * (L / D) * (velocity * velocity / (2 * GRAVITY));
const gradient = (headLoss / L) * 1000;

return {
area_m2: area,
velocity_ms: velocity,
reynolds: Re,
frictionFactor: f,
headLoss_m: headLoss,
gradient_mKm: gradient,
regime: regime
};
}

/**

Résout l'équation de Colebrook-White par itération de point fixe.

@param {number} epsilon - Rugosité absolue en m

@param {number} D - Diamètre en m

@param {number} Re - Nombre de Reynolds

@returns {number} Coefficient de frottement f
*/
function computeColebrook(epsilon, D, Re) {
const epsOverD = epsilon / D;
let f = 0.02; // initialisation
let f_new;
let iter = 0;
const maxIter = 50;
const tol = 1e-8;

while (iter < maxIter) {
const sqrtF = Math.sqrt(f);
const term = epsOverD / 3.7 + 2.51 / (Re * sqrtF);
f_new = 1 / Math.pow(-2 * Math.log10(term), 2);
if (Math.abs(f_new - f) < tol) break;
f = f_new;
iter++;
}
return f_new;
}
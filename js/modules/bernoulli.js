// js/modules/bernoulli.js
import { GRAVITY } from '../utils/constants.js';

/**
 * Calcule les charges en un point donné
 * @param {Object} params
 * @param {number} params.pression - Pression en Pa
 * @param {number} params.rho - Masse volumique en kg/m³ (défaut 1000)
 * @param {number} params.vitesse - Vitesse en m/s
 * @param {number} params.altitude - Altitude en m
 * @returns {Object} Charges en mètres
 */
export function calculateBernoulli({ pression, rho = 1000, vitesse, altitude }) {
    if (pression < 0) throw new Error('Pression positive');
    if (rho <= 0) throw new Error('rho > 0');
    if (vitesse < 0) throw new Error('Vitesse positive');

    const chargePression = pression / (rho * GRAVITY);
    const chargeVitesse = vitesse * vitesse / (2 * GRAVITY);
    const chargeAltitude = altitude;
    const chargeTotale = chargePression + chargeVitesse + chargeAltitude;

    return {
        chargePression_m: chargePression,
        chargeVitesse_m: chargeVitesse,
        chargeAltitude_m: chargeAltitude,
        chargeTotale_m: chargeTotale
    };
}

/**
 * Compare deux points et détermine le sens d'écoulement
 * @param {Object} p1 - Paramètres du point 1 (pression, vitesse, altitude)
 * @param {Object} p2 - Paramètres du point 2
 * @param {number} pertes - Pertes de charge entre les deux points (m)
 * @param {number} rho - Masse volumique
 * @returns {Object} Résultats de comparaison
 */
export function compareBernoulliPoints(p1, p2, pertes = 0, rho = 1000) {
    const c1 = calculateBernoulli({ ...p1, rho });
    const c2 = calculateBernoulli({ ...p2, rho });
    const diff = c1.chargeTotale_m - c2.chargeTotale_m - pertes;
    let sens = 'Équilibre';
    if (Math.abs(diff) > 0.001) sens = diff > 0 ? 'Du point 1 vers le point 2' : 'Du point 2 vers le point 1';
    return {
        charge1_m: c1.chargeTotale_m,
        charge2_m: c2.chargeTotale_m,
        difference_m: Math.abs(diff),
        sensEcoulement: sens,
        energiePerdue_m: pertes
    };
}
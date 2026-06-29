import {
    validateDarcyInputs,
    validateManningInputs,
    validateBernoulliInputs
} from '../utils/validation.js';
import { calculateDarcyWeisbach } from '../modules/darcyWeisbach.js';
import { calculateManningStrickler } from '../modules/manningStrickler.js';
import {
    calculatePumpPower,
    calculateNPSH,
    calculateHMT
} from '../modules/pumps.js';
import { calculateBernoulli, compareBernoulliPoints } from '../modules/bernoulli.js';
import { displayResults, displayErrors, clearResults, clearErrors } from './render.js';
import { interpretDarcy, interpretManning, interpretBernoulli, interpretPumps } from '../utils/norms.js';
import { setLastResult } from '../utils/state.js';
import { generatePDFReport } from './pdfReport.js';
import { renderDarcyViz, renderManningViz } from './svgViz.js';

// ========== DARCY ==========
export function setupDarcyForm() {
    const form = document.getElementById('darcyForm');
    if (!form) return;
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const Q = parseFloat(document.getElementById('darcyQ').value);
        const D = parseFloat(document.getElementById('darcyD').value);
        const L = parseFloat(document.getElementById('darcyL').value);
        const epsilon_mm = parseFloat(document.getElementById('darcyEpsilon').value);
        const nu = parseFloat(document.getElementById('darcyNu').value);

        clearResults('darcyResults');
        clearErrors('darcyErrors');

        const validation = validateDarcyInputs({ Q, D, L, epsilon_mm, nu });
        if (!validation.valid) {
            displayErrors('darcyErrors', validation.errors);
            return;
        }
        try {
            const results = calculateDarcyWeisbach({ Q, D, L, epsilon_mm, nu });
            displayResults('darcyResults', results, '📊 Résultats Darcy-Weisbach',
                'Darcy-Weisbach', { Q, D, L, epsilon_mm, nu });

            // Supprimer l'ancien SVG si recalcul
            const oldDarcySvg = document.getElementById('darcy-viz');
            if (oldDarcySvg) oldDarcySvg.closest('.svg-viz-container').remove();
            // Visualisation
            renderDarcyViz('darcyResults', {
                Q, D, L,
                velocity_ms: results.velocity_ms,
                headLoss_m: results.headLoss_m
            });

            // Store pour impression
            const interpretation = interpretDarcy({ Q, D, L, epsilon_mm, nu, results });
            setLastResult({
                moduleId: 'darcy',
                moduleLabel: 'Darcy-Weisbach',
                inputs: [
                    { label: 'Débit Q',       value: Q.toFixed(4),           unit: 'm³/s' },
                    { label: 'Diamètre D',    value: D.toFixed(4),           unit: 'm'    },
                    { label: 'Longueur L',    value: L.toFixed(1),           unit: 'm'    },
                    { label: 'Rugosité ε',    value: epsilon_mm.toFixed(3),  unit: 'mm'   },
                    { label: 'Viscosité ν',   value: nu.toExponential(2),    unit: 'm²/s' }
                ],
                results: [
                    { label: 'Vitesse V',        value: results.velocity_ms.toFixed(3),    unit: 'm/s'   },
                    { label: 'Reynolds Re',      value: Math.round(results.reynolds).toLocaleString('fr-FR'), unit: '—' },
                    { label: 'Facteur f',        value: results.frictionFactor.toFixed(5), unit: '—'     },
                    { label: 'Perte de charge hf', value: results.headLoss_m.toFixed(3),  unit: 'm'     },
                    { label: 'Gradient J',       value: results.gradient_mKm.toFixed(2),  unit: 'm/km'  },
                    { label: 'Régime',           value: results.regime,                    unit: '—'     }
                ],
                normItems: buildNormItems(interpretation),
                formulaText: interpretation.formula,
                svgId: 'darcy-viz'
            });
        } catch (err) {
            displayErrors('darcyErrors', [err.message]);
        }
    });
}

// ========== MANNING ==========
export function setupManningForm() {
    const form = document.getElementById('manningForm');
    if (!form) return;
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const Q = parseFloat(document.getElementById('manningQ').value);
        const D = parseFloat(document.getElementById('manningD').value);
        const L = parseFloat(document.getElementById('manningL').value);
        const Ks = parseFloat(document.getElementById('manningKs').value);
        const S0 = parseFloat(document.getElementById('manningS0').value);

        clearResults('manningResults');
        clearErrors('manningErrors');

        const validation = validateManningInputs({ Q, D, L, Ks, S0 });
        if (!validation.valid) {
            displayErrors('manningErrors', validation.errors);
            return;
        }
        try {
            const results = calculateManningStrickler({ Q, D, L, Ks, S0 });
            displayResults('manningResults', results, '📊 Résultats Manning-Strickler', 'Manning-Strickler', { Q, D, L, Ks, S0 });

            // Supprimer l'ancien SVG si recalcul
            const oldManningSvg = document.getElementById('manning-viz');
            if (oldManningSvg) oldManningSvg.closest('.svg-viz-container').remove();
            // Visualisation
            renderManningViz('manningResults', {
                D,
                normalDepth_m: results.normalDepth_m,
                velocity_ms: results.velocity_ms
            });

            // Store pour impression
            const interpretation = interpretManning({ Q, D, L, Ks, S0, results });
            setLastResult({
                moduleId: 'manning',
                moduleLabel: 'Manning-Strickler',
                inputs: [
                    { label: 'Débit Q', value: Q.toFixed(4), unit: 'm³/s' },
                    { label: 'Diamètre D', value: D.toFixed(3), unit: 'm' },
                    { label: 'Coeff. Strickler Ks', value: Ks.toFixed(2), unit: '—' },
                    { label: 'Pente S₀', value: S0.toFixed(5), unit: 'm/m' }
                ],
                results: [
                    { label: 'Hauteur normale h', value: results.normalDepth_m.toFixed(3), unit: 'm' },
                    { label: 'Vitesse V', value: results.velocity_ms.toFixed(3), unit: 'm/s' },
                    { label: 'Section A', value: results.area_m2.toFixed(4), unit: 'm²' },
                    { label: 'Perte de charge', value: results.headLoss_m.toFixed(3), unit: 'm' }
                ],
                normItems: buildNormItems(interpretation),
                formulaText: buildManningFormula({ Q, D, L, Ks, S0, results }),
                svgId: 'manning-viz'
            });
        } catch (err) {
            displayErrors('manningErrors', [err.message]);
        }
    });
}

// ========== BERNOULLI ==========
export function setupBernoulliForm() {
    const btn = document.getElementById('bernoulliBtn');
    if (!btn) return;
    btn.addEventListener('click', function() {
        const p1 = parseFloat(document.getElementById('bernoulliP1').value);
        const v1 = parseFloat(document.getElementById('bernoulliV1').value);
        const z1 = parseFloat(document.getElementById('bernoulliZ1').value);
        const p2 = parseFloat(document.getElementById('bernoulliP2').value);
        const v2 = parseFloat(document.getElementById('bernoulliV2').value);
        const z2 = parseFloat(document.getElementById('bernoulliZ2').value);
        const rho = parseFloat(document.getElementById('bernoulliRho').value) || 1000;

        clearResults('bernoulliResults');
        clearErrors('bernoulliErrors');

        const validation = validateBernoulliInputs({ p1, v1, z1, p2, v2, z2, rho });
        if (!validation.valid) {
            displayErrors('bernoulliErrors', validation.errors);
            return;
        }

        try {
            const charge1 = calculateBernoulli({ pression: p1, rho, vitesse: v1, altitude: z1 });
            const charge2 = calculateBernoulli({ pression: p2, rho, vitesse: v2, altitude: z2 });
            const comparison = compareBernoulliPoints(
                { pression: p1, vitesse: v1, altitude: z1 },
                { pression: p2, vitesse: v2, altitude: z2 },
                0,
                rho
            );

            const results = {
                'chargePression1_m': charge1.chargePression_m,
                'chargeVitesse1_m': charge1.chargeVitesse_m,
                'chargeAltitude1_m': charge1.chargeAltitude_m,
                'chargeTotale1_m': charge1.chargeTotale_m,
                'chargePression2_m': charge2.chargePression_m,
                'chargeVitesse2_m': charge2.chargeVitesse_m,
                'chargeAltitude2_m': charge2.chargeAltitude_m,
                'chargeTotale2_m': charge2.chargeTotale_m,
                'difference_m': comparison.difference_m,
                'sensEcoulement': comparison.sensEcoulement
            };

            displayResults('bernoulliResults', results, '📊 Analyse Bernoulli', 'Bernoulli', { p1, v1, z1, p2, v2, z2, rho });

            // Store pour impression
            const interpretation = interpretBernoulli({ results });
            setLastResult({
                moduleId: 'bernoulli',
                moduleLabel: 'Bernoulli',
                inputs: [
                    { label: 'Pression P1', value: p1.toFixed(0), unit: 'Pa' },
                    { label: 'Vitesse V1', value: v1.toFixed(3), unit: 'm/s' },
                    { label: 'Altitude Z1', value: z1.toFixed(2), unit: 'm' },
                    { label: 'Pression P2', value: p2.toFixed(0), unit: 'Pa' },
                    { label: 'Vitesse V2', value: v2.toFixed(3), unit: 'm/s' },
                    { label: 'Altitude Z2', value: z2.toFixed(2), unit: 'm' }
                ],
                results: [
                    { label: 'Charge totale 1', value: charge1.chargeTotale_m.toFixed(3), unit: 'm' },
                    { label: 'Charge totale 2', value: charge2.chargeTotale_m.toFixed(3), unit: 'm' },
                    { label: 'Différence ΔH', value: comparison.difference_m.toFixed(3), unit: 'm' }
                ],
                normItems: buildNormItems(interpretation),
                formulaText: buildBernoulliFormula({ charge1, charge2, comparison }),
                svgId: null
            });
        } catch (err) {
            displayErrors('bernoulliErrors', [err.message]);
        }
    });
}

// ========== POMPES - PUISSANCE ==========
export function setupPumpPowerForm() {
    const btn = document.getElementById('pompePowerBtn');
    if (!btn) return;
    btn.addEventListener('click', function() {
        const Q = parseFloat(document.getElementById('pompeQ').value);
        const H = parseFloat(document.getElementById('pompeH').value);
        const rho = parseFloat(document.getElementById('pompeRho').value) || 1000;
        const rendement = parseFloat(document.getElementById('pompeRendement').value) || 0.75;

        clearResults('pompePowerResults');
        clearErrors('pompePowerErrors');

        const errors = [];
        if (isNaN(Q) || Q <= 0) errors.push('Débit Q invalide');
        if (isNaN(H) || H <= 0) errors.push('Hauteur H invalide');
        if (isNaN(rho) || rho <= 0) errors.push('Masse volumique invalide');
        if (isNaN(rendement) || rendement <= 0 || rendement > 1) errors.push('Rendement invalide (0-1)');
        if (errors.length) {
            displayErrors('pompePowerErrors', errors);
            return;
        }
        try {
            const results = calculatePumpPower({ Q, H, rho, rendement });
            const display = {
                puissanceHydraulique_kW: results.puissanceHydraulique_kW,
                puissanceAbsorbee_kW: results.puissanceAbsorbee_kW,
                rendement_pourcent: results.rendement_pourcent
            };
            displayResults('pompePowerResults', display, '⚡ Résultats puissance', 'Pompes - Puissance', { Q, H, rho, rendement });

            // Store pour impression
            const interpretation = interpretPumps({ type: 'power', inputs: { Q, H, rho, rendement }, results });
            setLastResult({
                moduleId: 'pumps',
                moduleLabel: 'Pompes',
                inputs: [
                    { label: 'Débit Q', value: Q.toFixed(4), unit: 'm³/s' },
                    { label: 'HMT', value: H.toFixed(2), unit: 'm' },
                    { label: 'Rendement η', value: (rendement * 100).toFixed(1), unit: '%' }
                ],
                results: [
                    { label: 'Puissance hydraulique', value: results.puissanceHydraulique_kW.toFixed(3), unit: 'kW' },
                    { label: 'Puissance absorbée', value: results.puissanceAbsorbee_kW.toFixed(3), unit: 'kW' }
                ],
                normItems: buildNormItems(interpretation),
                formulaText: buildPumpsFormula({ type: 'power', inputs: { Q, H, rho, rendement }, results }),
                svgId: null
            });
        } catch (err) {
            displayErrors('pompePowerErrors', [err.message]);
        }
    });
}

// ========== POMPES - NPSH ==========
export function setupNPSHForm() {
    const btn = document.getElementById('npshBtn');
    if (!btn) return;
    btn.addEventListener('click', function() {
        const pressionAbsolue = parseFloat(document.getElementById('npshPabs').value);
        const pressionVapeur = parseFloat(document.getElementById('npshPvap').value);
        const rho = parseFloat(document.getElementById('npshRho').value) || 1000;
        const altitude = parseFloat(document.getElementById('npshAltitude').value) || 0;

        clearResults('npshResults');
        clearErrors('npshErrors');

        const errors = [];
        if (isNaN(pressionAbsolue) || pressionAbsolue <= 0) errors.push('Pression absolue invalide');
        if (isNaN(pressionVapeur) || pressionVapeur < 0) errors.push('Pression de vapeur invalide');
        if (isNaN(rho) || rho <= 0) errors.push('Masse volumique invalide');
        if (errors.length) {
            displayErrors('npshErrors', errors);
            return;
        }
        try {
            const results = calculateNPSH({ pressionAbsolue, pressionVapeur, rho, altitude });
            const display = {
                npsh_m: results.npsh_m,
                npsh_ft: results.npsh_ft
            };
            displayResults('npshResults', display, '💧 NPSH disponible', 'Pompes - NPSH', { pressionAbsolue, pressionVapeur, rho, altitude });

            // Store pour impression
            const interpretation = interpretPumps({ type: 'npsh', inputs: { pressionAbsolue, pressionVapeur, rho, altitude }, results });
            setLastResult({
                moduleId: 'pumps',
                moduleLabel: 'Pompes',
                inputs: [
                    { label: 'Pression absolue', value: pressionAbsolue.toFixed(0), unit: 'Pa' },
                    { label: 'Pression vapeur', value: pressionVapeur.toFixed(0), unit: 'Pa' },
                    { label: 'Masse volumique ρ', value: rho.toFixed(0), unit: 'kg/m³' },
                    { label: 'Altitude z', value: altitude.toFixed(2), unit: 'm' }
                ],
                results: [
                    { label: 'NPSH disponible', value: results.npsh_m.toFixed(3), unit: 'm' },
                    { label: 'NPSH (ft)', value: results.npsh_ft.toFixed(3), unit: 'ft' }
                ],
                normItems: buildNormItems(interpretation),
                formulaText: buildPumpsFormula({ type: 'npsh', inputs: { pressionAbsolue, pressionVapeur, rho, altitude }, results }),
                svgId: null
            });
        } catch (err) {
            displayErrors('npshErrors', [err.message]);
        }
    });
}

// ========== POMPES - HMT ==========
export function setupHMTForm() {
    const btn = document.getElementById('hmtBtn');
    if (!btn) return;
    btn.addEventListener('click', function() {
        const hauteurGeometrique = parseFloat(document.getElementById('hmtZ').value);
        const pertesCharge = parseFloat(document.getElementById('hmtPertes').value) || 0;
        const pressionRefoulement = parseFloat(document.getElementById('hmtPref').value) || 0;
        const pressionAspiration = parseFloat(document.getElementById('hmtPasp').value) || 0;
        const rho = parseFloat(document.getElementById('hmtRho').value) || 1000;

        clearResults('hmtResults');
        clearErrors('hmtErrors');

        const errors = [];
        if (isNaN(hauteurGeometrique) || hauteurGeometrique < 0) errors.push('Hauteur géométrique invalide');
        if (isNaN(pertesCharge) || pertesCharge < 0) errors.push('Pertes de charge invalides');
        if (isNaN(rho) || rho <= 0) errors.push('Masse volumique invalide');
        if (errors.length) {
            displayErrors('hmtErrors', errors);
            return;
        }
        try {
            const results = calculateHMT({ hauteurGeometrique, pertesCharge, pressionRefoulement, pressionAspiration, rho });
            displayResults('hmtResults', results, '📏 Hauteur Manométrique Totale', 'Pompes - HMT', { hauteurGeometrique, pertesCharge, pressionRefoulement, pressionAspiration, rho });

            // Store pour impression
            const interpretation = interpretPumps({ type: 'hmt', inputs: { hauteurGeometrique, pertesCharge, pressionRefoulement, pressionAspiration, rho }, results });
            setLastResult({
                moduleId: 'pumps',
                moduleLabel: 'Pompes',
                inputs: [
                    { label: 'Hauteur géométrique', value: hauteurGeometrique.toFixed(2), unit: 'm' },
                    { label: 'Pertes de charge', value: pertesCharge.toFixed(2), unit: 'm' },
                    { label: 'Pression refoulement', value: pressionRefoulement.toFixed(0), unit: 'Pa' },
                    { label: 'Pression aspiration', value: pressionAspiration.toFixed(0), unit: 'Pa' }
                ],
                results: [
                    { label: 'HMT', value: results.hauteurManometrique_m.toFixed(3), unit: 'm' }
                ],
                normItems: buildNormItems(interpretation),
                formulaText: buildPumpsFormula({ type: 'hmt', inputs: { hauteurGeometrique, pertesCharge, pressionRefoulement, pressionAspiration, rho }, results }),
                svgId: null
            });
        } catch (err) {
            displayErrors('hmtErrors', [err.message]);
        }
    });
}

// ========== FONCTIONS UTILITAIRES (privées) ==========

/**
 * Convertit l'objet d'interprétation en tableau de {type, text}
 */
function buildNormItems(interpretation) {
    if (!interpretation) return [];
    if (Array.isArray(interpretation)) {
        return interpretation.map(item => ({
            type: item.status || 'info',
            text: item.message || ''
        }));
    }
    if (interpretation.checks && Array.isArray(interpretation.checks)) {
        return interpretation.checks.map(check => ({
            type: check.status || 'info',
            text: `${check.label} : ${check.message}`
        }));
    }
    if (interpretation.items && Array.isArray(interpretation.items)) {
        return interpretation.items.map(item => ({
            type: item.type || 'info',
            text: item.text || ''
        }));
    }
    return [];
}

function buildManningFormula({ Q, D, L, Ks, S0, results }) {
    const h = results.normalDepth_m;
    const A = results.area_m2;
    const V = results.velocity_ms;
    const Rh = A / (Math.PI * D * (1 - (h/D))); // approximatif, pour l'affichage
    return `Q = Ks × A × R^(2/3) × I^(1/2)
Q = ${Ks.toFixed(2)} × ${A.toFixed(4)} × ${Rh.toFixed(4)}^(2/3) × ${S0.toFixed(5)}^(1/2)
Q = ${Q.toFixed(4)} m³/s

Taux de remplissage h/D = ${h.toFixed(4)} / ${D.toFixed(4)} = ${(h/D*100).toFixed(1)}%`;
}

function buildBernoulliFormula({ charge1, charge2, comparison }) {
    const H1 = charge1.chargeTotale_m;
    const H2 = charge2.chargeTotale_m;
    const diff = comparison.difference_m;
    return `P/ρg + V²/2g + Z = constante
Point 1 : ${charge1.chargePression_m.toFixed(2)} + ${charge1.chargeVitesse_m.toFixed(2)} + ${charge1.chargeAltitude_m.toFixed(2)} = ${H1.toFixed(3)} m
Point 2 : ${charge2.chargePression_m.toFixed(2)} + ${charge2.chargeVitesse_m.toFixed(2)} + ${charge2.chargeAltitude_m.toFixed(2)} = ${H2.toFixed(3)} m
Pertes de charge : ΔH = ${H1.toFixed(3)} - ${H2.toFixed(3)} = ${diff.toFixed(3)} m`;
}

function buildPumpsFormula({ type, inputs, results }) {
    if (type === 'power') {
        const Q = inputs.Q;
        const H = inputs.H;
        const rho = inputs.rho;
        const eta = inputs.rendement;
        const Ph = results.puissanceHydraulique_kW;
        const Pa = results.puissanceAbsorbee_kW;
        return `Ph = ρ × g × Q × HMT
Ph = ${rho.toFixed(0)} × 9.81 × ${Q.toFixed(4)} × ${H.toFixed(2)}
Ph = ${Ph.toFixed(3)} kW

Pa = Ph / η
Pa = ${Ph.toFixed(3)} / ${eta.toFixed(2)}
Pa = ${Pa.toFixed(3)} kW`;
    } else if (type === 'npsh') {
        const Pabs = inputs.pressionAbsolue;
        const Pvap = inputs.pressionVapeur;
        const rho = inputs.rho;
        const z = inputs.altitude;
        const npsh = results.npsh_m;
        return `NPSH = (P_abs − P_vap) / (ρg) + z
NPSH = (${Pabs.toFixed(0)} − ${Pvap.toFixed(0)}) / (${rho.toFixed(0)} × 9.81) + ${z.toFixed(2)}
NPSH = ${npsh.toFixed(4)} m`;
    } else if (type === 'hmt') {
        const Hg = inputs.hauteurGeometrique;
        const pertes = inputs.pertesCharge;
        const Pref = inputs.pressionRefoulement;
        const Pasp = inputs.pressionAspiration;
        const rho = inputs.rho;
        const hmt = results.hauteurManometrique_m;
        return `HMT = Hg + ΔH_pertes + (P_ref − P_asp)/(ρg)
HMT = ${Hg.toFixed(2)} + ${pertes.toFixed(2)} + (${Pref.toFixed(0)} − ${Pasp.toFixed(0)}) / (${rho.toFixed(0)} × 9.81)
HMT = ${hmt.toFixed(3)} m`;
    }
    return '';
}
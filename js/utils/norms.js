/**
 * Module d'interprétation normative des résultats
 * Retourne des diagnostics avec statuts et messages pour chaque calculateur
 */

/**
 * Interprète les résultats de Darcy-Weisbach
 * @param {Object} params - Paramètres d'entrée
 * @param {number} params.Q - Débit (m³/s)
 * @param {number} params.D - Diamètre (m)
 * @param {number} params.L - Longueur (m)
 * @param {number} params.epsilon_mm - Rugosité absolue (mm)
 * @param {number} params.nu - Viscosité cinématique (m²/s)
 * @param {Object} params.results - Résultats de calculateDarcyWeisbach
 * @returns {Object} { checks: Array, formula: string }
 */
export function interpretDarcy({ Q, D, L, epsilon_mm, nu, results }) {
    const velocity = results.velocity_ms;
    const reynolds = results.reynolds;
    const f = results.frictionFactor;
    const headLoss = results.headLoss_m;
    const gradient = results.gradient_mKm;
    const regime = results.regime;

    const checks = [];

    // CHECK 1 — Vitesse
    let statusV, messageV;
    if (velocity < 0.3) {
        statusV = 'danger';
        messageV = 'Vitesse trop faible — risque de sédimentation (min AEP : 0.3 m/s)';
    } else if (velocity <= 2.0) {
        statusV = 'success';
        messageV = 'Vitesse conforme aux normes AEP (0.3–2.0 m/s)';
    } else if (velocity <= 3.0) {
        statusV = 'warning';
        messageV = 'Vitesse élevée — vérifier les coups de bélier (max AEP : 2.0 m/s)';
    } else {
        statusV = 'danger';
        messageV = 'Vitesse excessive — sous-dimensionnement critique (max AEP : 2.0 m/s)';
    }
    checks.push({
        label: 'Vitesse moyenne',
        value: velocity.toFixed(3),
        unit: 'm/s',
        status: statusV,
        message: messageV
    });

    // CHECK 2 — Régime d'écoulement (Reynolds)
    let statusRe, messageRe;
    if (reynolds < 2300) {
        statusRe = 'warning';
        messageRe = 'Régime laminaire — inhabituel en AEP (Re < 2 300)';
    } else if (reynolds < 4000) {
        statusRe = 'warning';
        messageRe = 'Régime transitoire — instable, à éviter en exploitation (2 300 ≤ Re < 4 000)';
    } else {
        statusRe = 'success';
        messageRe = 'Régime turbulent confirmé — normal en AEP (Re ≥ 4 000)';
    }
    checks.push({
        label: "Régime d'écoulement (Re)",
        value: Math.round(reynolds).toLocaleString('fr-FR'),
        unit: '',
        status: statusRe,
        message: messageRe
    });

    // CHECK 3 — Gradient hydraulique J
    let statusJ, messageJ;
    if (gradient < 1.0) {
        statusJ = 'warning';
        messageJ = 'Gradient faible — surdimensionnement possible (min recommandé : 1 m/km)';
    } else if (gradient <= 5.0) {
        statusJ = 'success';
        messageJ = 'Gradient conforme aux normes AEP (1–5 m/km)';
    } else if (gradient <= 10.0) {
        statusJ = 'warning';
        messageJ = 'Gradient élevé — pertes de charge importantes (max recommandé : 5 m/km)';
    } else {
        statusJ = 'danger';
        messageJ = 'Gradient excessif — sous-dimensionnement probable (max : 10 m/km)';
    }
    checks.push({
        label: 'Gradient hydraulique J',
        value: gradient.toFixed(2),
        unit: 'm/km',
        status: statusJ,
        message: messageJ
    });

    // Formula
    const formula = [
        'Colebrook-White (itératif) :',
        '1/√f = -2 × log₁₀(ε/(3.7D) + 2.51/(Re×√f))',
        '',
        `ε = ${epsilon_mm} mm | D = ${D} m | Re = ${Math.round(reynolds).toLocaleString('fr-FR')} | Régime : ${regime}`,
        `f = ${f.toFixed(5)}`,
        '',
        'Darcy-Weisbach :',
        'hf = f × (L/D) × V²/(2g)',
        `hf = ${f.toFixed(5)} × (${L}/${D}) × ${velocity.toFixed(4)}²/(2×9.81)`,
        `hf = ${headLoss.toFixed(4)} m`,
        '',
        `J = hf/L × 1000 = ${gradient.toFixed(2)} m/km`
    ].join('\n');

    return { checks, formula };
}

/**
 * Interprète les résultats de Manning-Strickler
 * @param {Object} params - Paramètres d'entrée
 * @param {number} params.Q - Débit (m³/s)
 * @param {number} params.D - Diamètre (m)
 * @param {number} params.L - Longueur (m)
 * @param {number} params.Ks - Coefficient de Strickler
 * @param {number} params.S0 - Pente
 * @param {Object} params.results - Résultats de calculateManningStrickler
 * @returns {Object} { checks: Array, formula: string }
 */
export function interpretManning({ Q, D, L, Ks, S0, results }) {
    const normalDepth = results.normalDepth_m;
    const fillRatio = normalDepth / D;
    const fillPercent = fillRatio * 100;
    const velocity = results.velocity_ms;

    const checks = [];

    // 1. Taux de remplissage
    let statusFill, messageFill;
    if (fillRatio < 0.3) {
        statusFill = 'warning';
        messageFill = 'Sous-utilisé — surdimensionnement possible';
    } else if (fillRatio <= 0.8) {
        statusFill = 'success';
        messageFill = 'Optimal pour assainissement (30–80 %)';
    } else if (fillRatio < 1.0) {
        statusFill = 'warning';
        messageFill = 'Quasi-plein — risque de mise en pression';
    } else {
        statusFill = 'danger';
        messageFill = 'Conduite pleine — écoulement en charge';
    }
    checks.push({
        label: 'Taux de remplissage (h/D)',
        value: fillPercent.toFixed(1),
        unit: '%',
        status: statusFill,
        message: messageFill
    });

    // 2. Vitesse d'écoulement
    let statusV, messageV;
    if (velocity < 0.6) {
        statusV = 'danger';
        messageV = 'Insuffisante — risque de dépôts (min auto-curage : 0.6 m/s)';
    } else if (velocity <= 3.0) {
        statusV = 'success';
        messageV = "Acceptable pour réseau d'assainissement";
    } else {
        statusV = 'danger';
        messageV = "Excessive — risque d'érosion de la conduite (max : 3.0 m/s)";
    }
    checks.push({
        label: "Vitesse d'écoulement",
        value: velocity.toFixed(3),
        unit: 'm/s',
        status: statusV,
        message: messageV
    });

    // Formule simplifiée (on ne recalcul pas Rh ici)
    const area = results.area_m2;
    // Rh n'est pas directement dans les résultats, on le calcule approximativement
    // On utilise la relation Q = Ks * A * Rh^(2/3) * S0^(1/2) => Rh = (Q/(Ks*A*sqrt(S0)))^(3/2)
    // mais on va juste afficher la formule générique
    const formula = `Q = Ks × A × Rh^(2/3) × S0^(1/2)
Rh = A / P    (rayon hydraulique)
Q_vérifié = ${Ks} × ${area.toFixed(4)} × Rh^(2/3) × √${S0}
V = Q / A = ${Q} / ${area.toFixed(4)} = ${velocity.toFixed(4)} m/s`;

    return { checks, formula };
}

/**
 * Interprète les résultats de Bernoulli
 * @param {Object} params - Contient les résultats de compareBernoulliPoints
 * @param {Object} params.results - Résultat de compareBernoulliPoints (avec chargeTotale1_m, chargeTotale2_m, difference_m, sensEcoulement)
 * @param {Object} [params.details] - Éventuellement les détails des charges (optionnel)
 * @returns {Object} { checks: Array, formula: string }
 */
export function interpretBernoulli({ results }) {
    const checks = [];

    // H1
    checks.push({
        label: 'Charge totale H₁',
        value: results.chargeTotale1_m.toFixed(4),
        unit: 'm',
        status: 'success',
        message: 'Pression + vitesse + altitude au point 1'
    });

    // H2
    checks.push({
        label: 'Charge totale H₂',
        value: results.chargeTotale2_m.toFixed(4),
        unit: 'm',
        status: 'success',
        message: 'Pression + vitesse + altitude au point 2'
    });

    // Sens d'écoulement
    const diff = results.difference_m;
    let statusSens, messageSens;
    if (diff < 0.001) {
        statusSens = 'warning';
        messageSens = "Système à l'équilibre (ΔH ≈ 0)";
    } else {
        statusSens = 'success';
        messageSens = `ΔH = ${diff.toFixed(4)} m — écoulement du point de plus haute charge vers le plus bas`;
    }
    checks.push({
        label: "Sens d'écoulement",
        value: results.sensEcoulement,
        unit: '',
        status: statusSens,
        message: messageSens
    });

    // Formule (on utilise les valeurs de résultats, mais on n'a pas les détails des charges par composant, on les met en commentaire)
    const formula = `H = z + P/(ρg) + V²/(2g)
H₁ = ... = ${results.chargeTotale1_m.toFixed(4)} m
H₂ = ... = ${results.chargeTotale2_m.toFixed(4)} m
ΔH = |H₁ − H₂| = ${diff.toFixed(4)} m`;

    return { checks, formula };
}

/**
 * Interprète les résultats des pompes (power, npsh, hmt)
 * @param {Object} params
 * @param {string} params.type - 'power' | 'npsh' | 'hmt'
 * @param {Object} params.inputs - Paramètres d'entrée correspondants
 * @param {Object} params.results - Résultats du module pompe
 * @returns {Object} { checks: Array, formula: string }
 */
export function interpretPumps({ type, inputs, results }) {
    const checks = [];
    let formula = '';

    if (type === 'power') {
        // Rendement
        const rend = results.rendement_pourcent;
        let statusR, messageR;
        if (rend < 60) {
            statusR = 'danger';
            messageR = 'Faible — pompe sous-performante (< 60 %)';
        } else if (rend < 75) {
            statusR = 'warning';
            messageR = 'Acceptable — optimisation possible (60–75 %)';
        } else {
            statusR = 'success';
            messageR = 'Bonne efficacité énergétique (> 75 %)';
        }
        checks.push({
            label: 'Rendement',
            value: rend.toFixed(1),
            unit: '%',
            status: statusR,
            message: messageR
        });

        // Puissance absorbée
        checks.push({
            label: 'Puissance absorbée',
            value: results.puissanceAbsorbee_kW.toFixed(3),
            unit: 'kW',
            status: 'success',
            message: `Puissance hydraulique utile : ${results.puissanceHydraulique_kW.toFixed(3)} kW`
        });

        formula = `Ph = ρ × g × Q × H
Ph = ${inputs.rho} × 9.81 × ${inputs.Q} × ${inputs.H} = ${results.puissanceHydraulique_kW.toFixed(3)} kW
Pa = Ph / η = ${results.puissanceHydraulique_kW.toFixed(3)} / ${inputs.rendement} = ${results.puissanceAbsorbee_kW.toFixed(3)} kW`;

    } else if (type === 'npsh') {
        const npsh = results.npsh_m;
        let statusN, messageN;
        if (npsh < 2) {
            statusN = 'danger';
            messageN = 'CRITIQUE — risque de cavitation immédiat';
        } else if (npsh < 5) {
            statusN = 'warning';
            messageN = 'Faible marge — vérifier le NPSH requis de la pompe';
        } else {
            statusN = 'success';
            messageN = 'Marge suffisante contre la cavitation';
        }
        checks.push({
            label: 'NPSH disponible',
            value: npsh.toFixed(3),
            unit: 'm',
            status: statusN,
            message: messageN
        });

        formula = `NPSH = (P_abs − P_vap) / (ρg) + z
NPSH = (${inputs.pressionAbsolue} − ${inputs.pressionVapeur}) / (${inputs.rho} × 9.81) + ${inputs.altitude}
NPSH = ${npsh.toFixed(4)} m`;

    } else if (type === 'hmt') {
        const hmt = results.hauteurManometrique_m;
        checks.push({
            label: 'HMT calculée',
            value: hmt.toFixed(3),
            unit: 'm',
            status: 'success',
            message: `Géométrique : ${results.hauteurGeometrique_m.toFixed(2)} m + Pertes : ${results.pertesCharge_m.toFixed(2)} m`
        });

        formula = `HMT = Hg + ΔH_pertes + (P_ref − P_asp)/(ρg)
HMT = ${results.hauteurGeometrique_m.toFixed(2)} + ${results.pertesCharge_m.toFixed(2)} + (ΔP/(ρg))
HMT = ${hmt.toFixed(3)} m`;

    } else {
        throw new Error('Type inconnu pour interpretPumps');
    }

    return { checks, formula };
}
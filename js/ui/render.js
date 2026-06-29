// js/ui/render.js
import { saveToHistory } from '../utils/history.js';
import {
    interpretDarcy,
    interpretManning,
    interpretBernoulli,
    interpretPumps
} from '../utils/norms.js';

/**
 * Affiche les résultats dans un conteneur
 * @param {string} containerId - ID du conteneur
 * @param {Object} results - Objet résultats clé/valeur
 * @param {string} title - Titre affiché
 * @param {string} [module] - Nom du module pour l'historique
 * @param {Object} [inputs] - Entrées pour l'historique
 */
export function displayResults(containerId, results, title = 'Résultats', module = null, inputs = null) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let html = `<h3>${title}</h3>`;
    for (const [key, value] of Object.entries(results)) {
        const label = formatLabel(key);
        const formatted = formatValue(value, key);
        html += `<div class="result-item">
                    <span class="result-label">${label}</span>
                    <span class="result-value">${formatted}</span>
                 </div>`;
    }

    // ========== INTERPRÉTATION NORMATIVE ==========
    let interpretationHTML = '';
    if (module) {
        let interpretation = null;
        try {
            if (module === 'Darcy-Weisbach') {
                interpretation = interpretDarcy({
                    Q: inputs.Q,
                    D: inputs.D,
                    L: inputs.L,
                    f: inputs.f,
                    results
                });
            } else if (module === 'Manning-Strickler') {
                interpretation = interpretManning({
                    Q: inputs.Q,
                    D: inputs.D,
                    L: inputs.L,
                    Ks: inputs.Ks,
                    S0: inputs.S0,
                    results
                });
            } else if (module === 'Bernoulli') {
                interpretation = interpretBernoulli({ results });
            } else if (module === 'Pompes - Puissance') {
                interpretation = interpretPumps({ type: 'power', inputs, results });
            } else if (module === 'Pompes - NPSH') {
                interpretation = interpretPumps({ type: 'npsh', inputs, results });
            } else if (module === 'Pompes - HMT') {
                interpretation = interpretPumps({ type: 'hmt', inputs, results });
            }
        } catch (e) {
            console.error('Erreur lors de l\'interprétation normative :', e);
        }

        if (interpretation && interpretation.checks && interpretation.checks.length > 0) {
            // Séparateur
            interpretationHTML += `<div class="interp-separator"><span>Interprétation normative</span></div>`;

            // Checks
            interpretation.checks.forEach(check => {
                const icon = check.status === 'success' ? '✅' :
                             check.status === 'warning' ? '⚠️' : '🔴';
                interpretationHTML += `
                    <div class="norm-check norm-${check.status}">
                        <div class="norm-check-header">
                            <span class="norm-icon">${icon}</span>
                            <span class="norm-label">${check.label}</span>
                            <span class="norm-value">${check.value} ${check.unit}</span>
                        </div>
                        <p class="norm-message">${check.message}</p>
                    </div>
                `;
            });

            // Formule développée
            interpretationHTML += `
                <div class="formula-block">
                    <div class="formula-header">
                        <span>📐</span>
                        <span>Formule développée</span>
                    </div>
                    <pre class="formula-body">${interpretation.formula}</pre>
                </div>
            `;
        }
    }

    html += interpretationHTML;

    container.innerHTML = html;
    container.classList.add('visible');
    container.style.display = 'block';

    // Ajouter bouton d'export CSV
    addExportButton(containerId, results);

    // Sauvegarder dans l'historique si module et inputs sont fournis
    if (module && inputs) {
        saveToHistory(module, inputs, results);
    }
}

function formatLabel(key) {
    const labels = {
        area_m2: 'Section transversale',
        velocity_ms: 'Vitesse moyenne',
        headLoss_m: 'Perte de charge',
        normalDepth_m: 'Hauteur normale',
        puissanceHydraulique_kW: 'Puissance hydraulique',
        puissanceAbsorbee_kW: 'Puissance absorbée',
        rendement_pourcent: 'Rendement',
        npsh_m: 'NPSH',
        npsh_ft: 'NPSH (ft)',
        hauteurManometrique_m: 'Hauteur manométrique',
        hauteurGeometrique_m: 'Hauteur géométrique',
        pertesCharge_m: 'Pertes de charge',
        pressionRefoulement_m: 'Pression refoulement (mCE)',
        pressionAspiration_m: 'Pression aspiration (mCE)',
        chargePression_m: 'Charge de pression',
        chargeVitesse_m: 'Charge de vitesse',
        chargeAltitude_m: 'Charge d\'altitude',
        chargeTotale_m: 'Charge totale',
        charge1_m: 'Charge totale au point 1',
        charge2_m: 'Charge totale au point 2',
        difference_m: 'Différence d\'énergie',
        sensEcoulement: 'Sens d\'écoulement',
        // Nouvelles clés pour Bernoulli (Point 1 & 2 détaillés)
        chargePression1_m: 'Pression (Point 1)',
        chargeVitesse1_m: 'Vitesse (Point 1)',
        chargeAltitude1_m: 'Altitude (Point 1)',
        chargeTotale1_m: 'Charge totale H₁',
        chargePression2_m: 'Pression (Point 2)',
        chargeVitesse2_m: 'Vitesse (Point 2)',
        chargeAltitude2_m: 'Altitude (Point 2)',
        chargeTotale2_m: 'Charge totale H₂',
        energiePerdue_m: 'Énergie perdue',
        reynolds:        'Nombre de Reynolds Re',
frictionFactor:  'Facteur de frottement f',
gradient_mKm:    'Gradient hydraulique J',
regime:          "Régime d'écoulement",
    };
    return labels[key] || key.replace(/_/g, ' ');
}

function formatValue(value, key) {
    // Si la valeur est une chaîne, on la retourne telle quelle
    if (typeof value === 'string') return value;

    const val = Number(value).toFixed(4);
    if (key === 'npsh_ft') return `${val} ft`;
    if (key === 'npsh_m') return `${val} m`;
    if (key.includes('area') || key.includes('section')) return `${val} m²`;
    if (key.includes('velocity') || key.includes('vitesse')) return `${val} m/s`;
    if (key.includes('headLoss') || key.includes('perte') || key.includes('depth') || key.includes('charge') || key.includes('hauteur') || key.includes('npsh') || key.includes('_m')) return `${val} m`;
    if (key.includes('puissance') && key.includes('kW')) return `${val} kW`;
    if (key.includes('rendement')) return `${val} %`;
    if (key === 'reynolds') return Math.round(value).toLocaleString('fr-FR');
if (key === 'frictionFactor') return value.toFixed(5);
if (key === 'gradient_mKm') return `${value.toFixed(2)} m/km`;
if (key === 'regime') return value;
    return `${val}`;
}

export function displayErrors(containerId, errors) {
    const container = document.getElementById(containerId);
    if (!container) return;
    if (!errors || errors.length === 0) {
        container.classList.remove('visible');
        container.style.display = 'none';
        return;
    }
    let html = '<ul>';
    errors.forEach(e => html += `<li>${e}</li>`);
    html += '</ul>';
    container.innerHTML = html;
    container.classList.add('visible');
    container.style.display = 'block';
}

export function clearResults(containerId) {
    const container = document.getElementById(containerId);
    if (container) {
        container.classList.remove('visible');
        container.style.display = 'none';
        container.innerHTML = '';
    }
}

export function clearErrors(containerId) {
    const container = document.getElementById(containerId);
    if (container) {
        container.classList.remove('visible');
        container.style.display = 'none';
        container.innerHTML = '';
    }
}

// ===== EXPORT CSV =====
export function exportToCSV(data, filename = 'hydrocalc_resultats') {
    const rows = Array.isArray(data) ? data : [data];
    if (!rows.length) return alert('Aucune donnée à exporter.');

    const headers = Object.keys(rows[0]);
    let csv = '\uFEFF'; // BOM pour Excel
    csv += 'Paramètre;Unité;Valeur\n';

    const units = {
        area_m2: 'm²', velocity_ms: 'm/s', headLoss_m: 'm', normalDepth_m: 'm',
        puissanceHydraulique_kW: 'kW', puissanceAbsorbee_kW: 'kW', rendement_pourcent: '%',
        npsh_m: 'm', npsh_ft: 'ft',
        hauteurManometrique_m: 'm', hauteurGeometrique_m: 'm', pertesCharge_m: 'm',
        pressionRefoulement_m: 'mCE', pressionAspiration_m: 'mCE',
        chargePression_m: 'm', chargeVitesse_m: 'm', chargeAltitude_m: 'm', chargeTotale_m: 'm',
        charge1_m: 'm', charge2_m: 'm', difference_m: 'm',
        chargePression1_m: 'm', chargeVitesse1_m: 'm', chargeAltitude1_m: 'm', chargeTotale1_m: 'm',
        chargePression2_m: 'm', chargeVitesse2_m: 'm', chargeAltitude2_m: 'm', chargeTotale2_m: 'm',
        energiePerdue_m: 'm'
    };

    rows.forEach((row, idx) => {
        Object.keys(row).forEach(key => {
            const label = formatLabel(key);
            const unit = units[key] || '';
            let value = row[key];
            if (typeof value === 'number') value = value.toFixed(4);
            csv += `${label};${unit};${value}\n`;
        });
        if (idx < rows.length - 1) csv += '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
}

function addExportButton(containerId, results) {
    const container = document.getElementById(containerId);
    if (!container) return;
    // Supprimer un éventuel bouton existant
    const oldBtn = container.querySelector('.btn-export');
    if (oldBtn) oldBtn.remove();

    const btn = document.createElement('button');
    btn.className = 'btn-export';
    btn.textContent = '📥 Exporter CSV';
    btn.addEventListener('click', () => exportToCSV(results, 'hydrocalc_export'));
    container.appendChild(btn);
}
// js/ui/svgViz.js
/**
 * Visualisations SVG inline — HydroCalc Étape B
 * Aucune librairie externe, uniquement du SVG pur en HTML via innerHTML.
 */

/**
 * Génère un ID unique pour les clipPath et autres éléments SVG.
 * @returns {string} ID unique
 */
function generateUniqueId() {
    return 'hc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
}

/**
 * Render la visualisation Manning-Strickler (section transversale).
 * @param {string} containerId - ID du conteneur où ajouter le SVG
 * @param {Object} data - Données du calcul Manning
 * @param {number} data.D - Diamètre (m)
 * @param {number} data.normalDepth_m - Hauteur normale (m)
 * @param {number} data.velocity_ms - Vitesse (m/s)
 */
export function renderManningViz(containerId, { D, normalDepth_m, velocity_ms }) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Clamp du taux de remplissage (évite division par zéro et valeurs hors limites)
    let fillRatio = D > 0 ? normalDepth_m / D : 0;
    fillRatio = Math.max(0.01, Math.min(fillRatio, 0.99));

    const h_svg = fillRatio * 220;          // hauteur d'eau en SVG (px)
    const waterTop = 258 - h_svg;           // coordonnée y du haut de l'eau (base=258)

    // Couleur du statut h/D
    let statusColor, statusText;
    if (fillRatio < 0.3) {
        statusColor = '#f59e0b';
        statusText = '⚠ Taux faible (< 30%)';
    } else if (fillRatio <= 0.8) {
        statusColor = '#10b981';
        statusText = '✓ Taux optimal (30–80%)';
    } else if (fillRatio < 1.0) {
        statusColor = '#f59e0b';
        statusText = '⚠ Quasi-plein (> 80%)';
    } else {
        statusColor = '#ef4444';
        statusText = '⛔ Plein (100%)';
    }

    const uid = generateUniqueId();

    // Construction du SVG
    const svg = `
        <svg id="manning-viz" viewBox="0 0 280 290" width="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <clipPath id="${uid}">
                    <circle cx="140" cy="148" r="110"/>
                </clipPath>
            </defs>

            <!-- Titre -->
            <text x="140" y="18" font-size="15" font-weight="700" fill="#0f172a" text-anchor="middle">
                Section transversale — Manning-Strickler
            </text>

            <!-- Zone eau (clippée) -->
            <rect x="30" y="${waterTop}" width="220" height="${h_svg + 5}"
                  fill="#3b82f6" opacity="0.5" clip-path="url(#${uid})"/>
            <!-- Surface de l'eau -->
            <line x1="30" y1="${waterTop}" x2="250" y2="${waterTop}"
                  stroke="#1d4ed8" stroke-width="1.5" stroke-dasharray="6 3"
                  clip-path="url(#${uid})"/>

            <!-- Cercle de la conduite (par dessus) -->
            <circle cx="140" cy="148" r="110" fill="none" stroke="#64748b" stroke-width="3.5"/>

            <!-- Étiquette h/D en haut -->
            <text x="140" y="48" font-size="15" font-weight="700" fill="${statusColor}" text-anchor="middle">
                h/D = ${(fillRatio * 100).toFixed(1)}%
            </text>

            <!-- Flèche Diamètre D (horizontale sous la conduite) -->
            <line x1="30" y1="260" x2="250" y2="260" stroke="#475569" stroke-width="1"/>
            <!-- Têtes de flèche -->
            <line x1="30" y1="254" x2="36" y2="260" stroke="#475569" stroke-width="1"/>
            <line x1="30" y1="266" x2="36" y2="260" stroke="#475569" stroke-width="1"/>
            <line x1="250" y1="254" x2="244" y2="260" stroke="#475569" stroke-width="1"/>
            <line x1="250" y1="266" x2="244" y2="260" stroke="#475569" stroke-width="1"/>
            <text x="140" y="278" font-size="11" fill="#475569" text-anchor="middle">
                D = ${D.toFixed(3)} m
            </text>

            <!-- Flèche hauteur h (verticale à gauche) -->
            <line x1="18" y1="258" x2="18" y2="${waterTop}" stroke="#1d4ed8" stroke-width="1.5"/>
            <!-- Têtes de flèche verticales -->
            <line x1="12" y1="258" x2="18" y2="252" stroke="#1d4ed8" stroke-width="1.5"/>
            <line x1="24" y1="258" x2="18" y2="252" stroke="#1d4ed8" stroke-width="1.5"/>
            <line x1="12" y1="${waterTop}" x2="18" y2="${waterTop + 6}" stroke="#1d4ed8" stroke-width="1.5"/>
            <line x1="24" y1="${waterTop}" x2="18" y2="${waterTop + 6}" stroke="#1d4ed8" stroke-width="1.5"/>
            <!-- Label h (rotated) -->
            <text x="11" y="${(258 + waterTop) / 2}" font-size="10" fill="#1d4ed8"
                  text-anchor="middle" transform="rotate(-90, 11, ${(258 + waterTop) / 2})">
                h = ${normalDepth_m.toFixed(3)} m
            </text>

            <!-- Vitesse (en bas à droite dans l'eau si assez de place) -->
            ${h_svg > 30 ? `
                <text x="200" y="${Math.min(waterTop + h_svg - 10, 240)}" font-size="10" fill="#1e40af" text-anchor="end">
                    V = ${velocity_ms.toFixed(3)} m/s
                </text>
            ` : ''}

            <!-- Badge statut en bas -->
            <text x="140" y="288" font-size="11" font-weight="600" fill="${statusColor}" text-anchor="middle">
                ${statusText}
            </text>
        </svg>
    `;

    // Wrapper avec header
    const wrapper = document.createElement('div');
    wrapper.className = 'svg-viz-container';
    wrapper.innerHTML = `<div class="svg-viz-header">📐 Visualisation</div>` + svg;
    container.appendChild(wrapper);
}

/**
 * Render la visualisation Darcy-Weisbach (schéma conduite).
 * @param {string} containerId - ID du conteneur où ajouter le SVG
 * @param {Object} data - Données du calcul Darcy
 * @param {number} data.Q - Débit (m³/s)
 * @param {number} data.D - Diamètre (m)
 * @param {number} data.L - Longueur (m)
 * @param {number} data.velocity_ms - Vitesse (m/s)
 * @param {number} data.headLoss_m - Perte de charge (m)
 */
export function renderDarcyViz(containerId, { Q, D, L, velocity_ms, headLoss_m }) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const xStart = 55;
    const xEnd = 425;
    const pipeYcenter = 110;
    const halfD_svg = 22;
    const pipeY1 = pipeYcenter - halfD_svg;   // 88
    const pipeY2 = pipeYcenter + halfD_svg;   // 132

    // Flèche de vitesse
    const arrowLen = Math.max(40, Math.min(velocity_ms * 28, 280));
    const xArrowStart = xStart + 20;
    const xArrowEnd = xArrowStart + arrowLen;

    // Ligne piézométrique (perte de charge)
    const drop_svg = headLoss_m > 0
        ? Math.max(8, Math.min(headLoss_m * 4, 75))
        : 0;
    const piezo_y_left = pipeY1 - 35;
    const piezo_y_right = piezo_y_left + drop_svg;

    // Formatage du diamètre pour l'affichage
    const diamLabel = D >= 1 ? D.toFixed(2) + ' m' : (D * 1000).toFixed(0) + ' mm';

    const uid = generateUniqueId(); // pas utilisé pour clipPath ici, mais pour rester cohérent

    const svg = `
        <svg id="darcy-viz" viewBox="0 0 480 190" width="100%" xmlns="http://www.w3.org/2000/svg">
            <!-- Titre -->
            <text x="240" y="16" font-size="12" fill="#64748b" text-anchor="middle">
                Schéma conduite — Darcy-Weisbach
            </text>

            <!-- Conduite : fond intérieur -->
            <rect x="${xStart}" y="${pipeY1}" width="${xEnd - xStart}" height="44" fill="#e0f2fe" rx="0"/>

            <!-- Parois supérieure et inférieure -->
            <line x1="${xStart}" y1="${pipeY1}" x2="${xEnd}" y2="${pipeY1}" stroke="#64748b" stroke-width="2.5"/>
            <line x1="${xStart}" y1="${pipeY2}" x2="${xEnd}" y2="${pipeY2}" stroke="#64748b" stroke-width="2.5"/>

            <!-- Bouchons -->
            <line x1="${xStart}" y1="${pipeY1}" x2="${xStart}" y2="${pipeY2}" stroke="#64748b" stroke-width="2"/>
            <line x1="${xEnd}" y1="${pipeY1}" x2="${xEnd}" y2="${pipeY2}" stroke="#64748b" stroke-width="2"/>

            <!-- Flèche de vitesse -->
            <line x1="${xArrowStart}" y1="${pipeYcenter}" x2="${xArrowEnd}" y2="${pipeYcenter}" stroke="#0a6eff" stroke-width="2.5"/>
            <polygon points="${xArrowEnd},${pipeYcenter} ${xArrowEnd-10},${pipeYcenter-5} ${xArrowEnd-10},${pipeYcenter+5}" fill="#0a6eff"/>
            <text x="${xArrowStart + arrowLen / 2}" y="${pipeY1 - 8}" font-size="11" fill="#0a6eff" text-anchor="middle">
                V = ${velocity_ms.toFixed(3)} m/s
            </text>

            <!-- Ligne piézométrique (LPC) si perte de charge > 0 -->
            ${drop_svg > 0 ? `
                <line x1="${xStart}" y1="${piezo_y_left}" x2="${xEnd}" y2="${piezo_y_right}"
                      stroke="#ef4444" stroke-width="1.5" stroke-dasharray="8 4"/>
                <text x="${xEnd + 8}" y="${piezo_y_right}" font-size="10" fill="#ef4444">LPC</text>

                <!-- Lignes verticales de hf -->
                <line x1="${xStart}" y1="${piezo_y_left}" x2="${xStart}" y2="${pipeY1}"
                      stroke="#cbd5e1" stroke-width="1" stroke-dasharray="4 3"/>
                <line x1="${xEnd}" y1="${piezo_y_right}" x2="${xEnd}" y2="${pipeY1}"
                      stroke="#cbd5e1" stroke-width="1" stroke-dasharray="4 3"/>

                <!-- Label hf centré au-dessus de la LPC, dans le viewBox -->
<text x="${(xStart + xEnd) / 2}" y="${piezo_y_left - 6}"
      font-size="11" fill="#ef4444" text-anchor="middle" font-weight="600">
    hf = ${headLoss_m.toFixed(4)} m
</text>
            ` : ''}

            <!-- Dimensions L -->
            <text x="240" y="155" font-size="11" fill="#475569" text-anchor="middle">L = ${L} m</text>
            <line x1="${xStart}" y1="160" x2="${xEnd}" y2="160" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3 3"/>

            <!-- Diamètre D (à gauche) -->
            <text x="18" y="${pipeYcenter + 4}" font-size="11" fill="#475569" text-anchor="middle"
                  transform="rotate(-90, 18, ${pipeYcenter})">
                D = ${diamLabel}
            </text>
        </svg>
    `;

    const wrapper = document.createElement('div');
    wrapper.className = 'svg-viz-container';
    wrapper.innerHTML = `<div class="svg-viz-header">📐 Visualisation</div>` + svg;
    container.appendChild(wrapper);
}
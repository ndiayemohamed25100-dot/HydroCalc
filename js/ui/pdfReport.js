import { lastResult } from '../utils/state.js';

/**
 * Génère un rapport PDF imprimable à partir du dernier résultat calculé.
 * Injecte une div #print-area, déclenche window.print(), puis la supprime.
 */
export function generatePDFReport() {
  if (!lastResult) {
    alert('Aucun calcul à exporter.');
    return;
  }

  const { moduleLabel, inputs, results, normItems, formulaText, svgId } = lastResult;

  // Échappement des caractères HTML
  const escapeHtml = (str) => {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return String(str).replace(/[&<>"']/g, (m) => map[m]);
  };

  // Construction des lignes de tableau
  const buildTableRows = (items) => {
    let rows = '';
    items.forEach(({ label, value, unit }) => {
      const val = unit && unit !== '--' && unit !== '' ? `${value} ${unit}` : value;
      rows += `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(val)}</td></tr>`;
    });
    return rows;
  };

  // Date formatée
  const now = new Date();
  const dateStr = now.toLocaleDateString('fr-FR');
  const dateTimeStr = now.toLocaleString('fr-FR');

  // Badges normatifs
  let badgesHtml = '';
  if (normItems && normItems.length) {
    normItems.forEach(({ type, text }) => {
      const icon = type === 'success' ? '✓' : type === 'warning' ? '⚠' : '✗';
      badgesHtml += `<div class="print-badge ${escapeHtml(type)}">${icon} ${escapeHtml(text)}</div>`;
    });
  } else {
    badgesHtml = '<div class="print-badge" style="color:#666;">Aucune interprétation normative disponible.</div>';
  }

  // Construction du HTML complet
  const html = `
    <div class="print-header">
      <div class="print-logo">💧 HydroCalc v1.0</div>
      <div class="print-meta">
        Module : ${escapeHtml(moduleLabel)}<br>
        Date : ${escapeHtml(dateStr)}<br>
        Polytech Diamniadio — UAM Dakar
      </div>
    </div>

    <div class="print-section">
      <div class="print-section-title">▌ Paramètres d'entrée</div>
      <table class="print-table">
        <thead><tr><th>Paramètre</th><th>Valeur</th></tr></thead>
        <tbody>${buildTableRows(inputs)}</tbody>
      </table>
    </div>

    <div class="print-section">
      <div class="print-section-title">▌ Résultats calculés</div>
      <table class="print-table">
        <thead><tr><th>Résultat</th><th>Valeur</th></tr></thead>
        <tbody>${buildTableRows(results)}</tbody>
      </table>
    </div>

    <div class="print-section">
      <div class="print-section-title">▌ Interprétation normative</div>
      ${badgesHtml}
    </div>

    <div class="print-section">
      <div class="print-section-title">▌ Formule développée</div>
      <pre class="print-formula">${escapeHtml(formulaText)}</pre>
    </div>

    ${svgId ? `
      <div class="print-section">
        <div class="print-section-title">▌ Visualisation</div>
        <div class="print-svg-container" id="print-svg-target"></div>
      </div>
    ` : ''}

    <div class="print-footer">
      Généré par HydroCalc v1.0 — Polytech Diamniadio<br>
      Université Amadou Makhtar Mbow, Dakar, Sénégal<br>
      ${escapeHtml(dateTimeStr)}
    </div>
  `;

  // Création de la zone d'impression
  const printArea = document.createElement('div');
  printArea.id = 'print-area';
  printArea.innerHTML = html;
  document.body.appendChild(printArea);

  // Injection du SVG cloné
  if (svgId) {
    const target = document.getElementById('print-svg-target');
    const originalSvg = document.getElementById(svgId);
    if (target && originalSvg) {
      const clone = originalSvg.cloneNode(true);
      // Supprimer d'éventuels attributs de style width/height qui pourraient limiter l'affichage
      clone.removeAttribute('style');
      target.appendChild(clone);
    }
  }

  // Déclencher l'impression
  window.print();
  // Fallback : nettoyage garanti après 800ms
setTimeout(function() {
    const el = document.getElementById('print-area');
    if (el) el.remove();
}, 800);

  // Nettoyage après impression (ou annulation)
  window.addEventListener('afterprint', function cleanup() {
    const el = document.getElementById('print-area');
    if (el) el.remove();
    // Retirer l'écouteur après exécution (once déjà utilisé)
  }, { once: true });
}
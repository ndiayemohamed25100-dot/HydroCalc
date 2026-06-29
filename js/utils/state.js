export let lastResult = null;

/**

Stocke le dernier calcul réussi d'un module.

@param {Object} data - Données structurées du calcul.

@param {string} data.moduleId - Identifiant du module ('darcy'|'manning'|'bernoulli'|'pumps')

@param {string} data.moduleLabel - Nom affichable du module

@param {Array<{label:string, value:string, unit:string}>} data.inputs - Paramètres saisis

@param {Array<{label:string, value:string, unit:string}>} data.results - Résultats calculés

@param {Array<{type:'success'|'warning'|'danger', text:string}>} data.normItems - Interprétation normative

@param {string} data.formulaText - Formule développée (avec sauts de ligne)

@param {string|null} data.svgId - ID de l'élément SVG dans le DOM, ou null
*/
export function setLastResult(data) {
lastResult = data;
}

export function clearLastResult() {
lastResult = null;
}
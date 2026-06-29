// js/utils/history.js
const STORAGE_KEY = 'hydrocalc_history';
const MAX_ENTRIES = 10;

/**
 * Sauvegarde un calcul dans l'historique (localStorage)
 * @param {string} module - Nom du module (ex: "Darcy-Weisbach")
 * @param {Object} inputs - Objet des paramètres saisis
 * @param {Object} results - Objet des résultats calculés
 */
export function saveToHistory(module, inputs, results) {
    const history = getHistory();
    const entry = {
        id: Date.now(),
        date: new Date().toLocaleString('fr-FR'),
        module: module,
        inputs: inputs,
        results: results
    };
    // Ajouter en tête (le plus récent en premier)
    history.unshift(entry);
    // Garder seulement MAX_ENTRIES
    if (history.length > MAX_ENTRIES) history.pop();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

/**
 * Récupère l'historique depuis localStorage
 * @returns {Array} Tableau des entrées (les plus récentes en premier)
 */
export function getHistory() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    try {
        return JSON.parse(data);
    } catch {
        return [];
    }
}

/**
 * Vide complètement l'historique
 */
export function clearHistory() {
    localStorage.removeItem(STORAGE_KEY);
}
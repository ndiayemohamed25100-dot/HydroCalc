/**
 * ==========================================
 * Point d'entrée principal
 * ==========================================
 */
import {
    setupDarcyForm,
    setupManningForm,
    setupBernoulliForm,
    setupPumpPowerForm,
    setupNPSHForm,
    setupHMTForm
} from './ui/formHandlers.js';
import { getHistory, clearHistory } from './utils/history.js';
import { generatePDFReport } from './ui/pdfReport.js';

function init() {
    console.log('💧 HydroCalc - Initialisation...');

    // Configurer tous les formulaires
    setupDarcyForm();
    setupManningForm();
    setupBernoulliForm();
    setupPumpPowerForm();
    setupNPSHForm();
    setupHMTForm();

    // Navigation
    setupNavigation();

    // Initialiser l'affichage de l'historique
    setupHistoryTab();

    // === VALIDATION DYNAMIQUE DES CHAMPS ===
    setupDynamicValidation();

    // === BOUTONS PDF ===
    setupPDFButtons();

    console.log('✅ HydroCalc - Initialisation terminée');
}

function setupNavigation() {
    const tabs = document.querySelectorAll('.tab-btn');
    const sections = {
        darcy: document.getElementById('section-darcy'),
        manning: document.getElementById('section-manning'),
        bernoulli: document.getElementById('section-bernoulli'),
        pompes: document.getElementById('section-pompes'),
        historique: document.getElementById('section-historique')
    };

    function showSection(sectionId) {
        // Cacher toutes
        Object.values(sections).forEach(s => s.classList.remove('active'));
        // Afficher la section demandée
        if (sections[sectionId]) sections[sectionId].classList.add('active');
        // Mettre à jour les onglets
        tabs.forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.section === sectionId) tab.classList.add('active');
        });

        // Si on affiche l'historique, rafraîchir la liste
        if (sectionId === 'historique') {
            renderHistory();
        }
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const id = this.dataset.section;
            if (id) showSection(id);
        });
    });

    // Afficher Darcy par défaut
    showSection('darcy');
}

// ========== HISTORIQUE ==========
function setupHistoryTab() {
    // Bouton "Effacer l'historique"
    const clearBtn = document.getElementById('clearHistoryBtn');
    if (clearBtn) {
        clearBtn.addEventListener('click', function() {
            if (confirm('Voulez-vous vraiment effacer tout l\'historique ?')) {
                clearHistory();
                renderHistory();
            }
        });
    }
}

function renderHistory() {
    const container = document.getElementById('historyList');
    if (!container) return;

    const history = getHistory();
    if (history.length === 0) {
        container.innerHTML = '<p style="color:#7f8c8d; text-align:center; padding:20px;">Aucun calcul enregistré.</p>';
        return;
    }

    let html = '';
    history.forEach(entry => {
        // Extraire quelques résultats clés pour l'affichage
        const resultsPreview = Object.entries(entry.results)
            .slice(0, 3) // on prend les 3 premiers résultats
            .map(([key, value]) => {
                const label = key.replace(/_/g, ' ');
                return `${label}: ${typeof value === 'number' ? value.toFixed(2) : value}`;
            })
            .join(' | ');

        html += `
            <div class="history-card" style="
                background: #f8f9fa;
                border-radius: 8px;
                padding: 15px;
                margin-bottom: 12px;
                border-left: 4px solid #3498db;
                cursor: pointer;
                transition: 0.2s;
                box-shadow: 0 2px 4px rgba(0,0,0,0.05);
            " data-entry='${JSON.stringify(entry)}'>
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap;">
                    <strong style="font-size:1.05rem;">${entry.module}</strong>
                    <span style="color:#7f8c8d; font-size:0.85rem;">${entry.date}</span>
                </div>
                <div style="margin-top:8px; color:#2c3e50; font-size:0.9rem;">
                    ${resultsPreview}
                </div>
            </div>
        `;
    });

    container.innerHTML = html;

    // Ajouter l'événement de clic sur chaque carte pour réafficher les détails
    container.querySelectorAll('.history-card').forEach(card => {
        card.addEventListener('click', function() {
            const entry = JSON.parse(this.dataset.entry);
            // Afficher les détails dans une modale ou une zone dédiée ?
            const details = Object.entries(entry.results)
                .map(([key, value]) => `${key}: ${typeof value === 'number' ? value.toFixed(4) : value}`)
                .join('\n');
            if (typeof window.openHistoryModal === 'function') {
                window.openHistoryModal(`Détails du calcul (${entry.module})`, details);
            } else {
                alert(`📋 Détails du calcul (${entry.module})\n\n${details}`);
            }
        });
    });
}

// ========== VALIDATION DYNAMIQUE DES CHAMPS ==========
function setupDynamicValidation() {
    document.querySelectorAll('.form-group input').forEach(input => {
        input.addEventListener('blur', function() {
            const val = parseFloat(this.value);
            if (this.hasAttribute('required') && (isNaN(val) || val <= 0)) {
                this.classList.add('is-invalid');
                this.classList.remove('is-valid');
            } else if (!isNaN(val) && val > 0) {
                this.classList.add('is-valid');
                this.classList.remove('is-invalid');
            } else {
                this.classList.remove('is-valid', 'is-invalid');
            }
        });
    });
}

// ========== BOUTONS PDF ==========
function setupPDFButtons() {
    document.querySelectorAll('.pdf-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            generatePDFReport();
        });
    });
}

// Lancer au chargement du DOM
document.addEventListener('DOMContentLoaded', init);
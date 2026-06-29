# 💧 HydroCalc — Calculateur Hydraulique Web

> Outil pédagogique et professionnel de calcul hydraulique destiné aux étudiants, enseignants et ingénieurs francophones.

[![Déployé sur Vercel](https://img.shields.io/badge/Déployé%20sur-Vercel-000000?style=flat&logo=vercel)](https://hydrocalc.vercel.app)
[![Licence MIT](https://img.shields.io/badge/Licence-MIT-blue.svg)](LICENSE)
![Version](https://img.shields.io/badge/Version-1.1-1e3a8a)
![Langage](https://img.shields.io/badge/Stack-HTML%20%2F%20CSS%20%2F%20JS-orange)

---

## 📌 Présentation

**HydroCalc** est une application web de calcul hydraulique construite en HTML/CSS/JavaScript vanilla, sans framework ni dépendance externe. Elle a été développée dans le cadre d'un projet académique à **Polytech Diamniadio** (Université Amadou Makhtar Mbow, Dakar, Sénégal).

L'objectif est de fournir un outil :
- **Pédagogique** : formules développées avec valeurs substituées, interprétation normative automatique
- **Professionnel** : calculs rigoureux conformes aux normes AEP et assainissement
- **Accessible** : 100 % web, sans installation, sans inscription, responsive mobile

---

## ✨ Fonctionnalités

| Fonctionnalité | Description |
|---|---|
| 4 modules de calcul | Darcy-Weisbach, Manning-Strickler, Bernoulli, Pompes |
| Colebrook-White itératif | Calcul automatique du coefficient de frottement f |
| Interprétation normative | Badges colorés (AEP, assainissement) avec seuils normatifs |
| Formule développée | Affichage de la formule avec valeurs numériques substituées |
| Visualisation SVG inline | Section transversale Manning, schéma Darcy-Weisbach |
| Rapport PDF imprimable | Via `window.print()` + `@media print` CSS |
| Export CSV | Historique des calculs exportable |
| Historique localStorage | 10 derniers calculs sauvegardés localement |
| Responsive mobile | Interface adaptée à tous les écrans |

---

## 🧮 Modules de calcul

### 1. Darcy-Weisbach
Calcul des pertes de charge en conduite sous pression.

**Entrées :** Débit Q, Diamètre D, Longueur L, Rugosité absolue ε (mm), Viscosité cinématique ν (m²/s)

**Méthode :**
- Calcul automatique du facteur f par **équation de Colebrook-White itérative** (50 itérations max, convergence 1×10⁻⁸)
- Formule de Poiseuille pour le régime laminaire (Re < 2 300)

```
1/√f = -2 × log₁₀(ε/(3.7D) + 2.51/(Re×√f))
hf = f × (L/D) × V²/(2g)
```

**Sorties :** Vitesse V, Reynolds Re, Facteur f, Perte de charge hf, Gradient J (m/km), Régime

**Normes AEP :** V ∈ [0.3 ; 2.0] m/s · J ∈ [1 ; 5] m/km · Re > 4 000

---

### 2. Manning-Strickler
Calcul de la hauteur normale en section circulaire par dichotomie numérique.

**Entrées :** Débit Q, Diamètre D, Coefficient de Strickler Ks, Pente S₀

**Méthode :** Dichotomie sur [0, D] pour trouver h tel que Q(h) = Q_cible

```
Q = Ks × A × Rh^(2/3) × S₀^(1/2)
```

**Sorties :** Hauteur h, Taux de remplissage h/D (%), Vitesse V, Section A, Perte de charge

**Normes assainissement :** h/D ∈ [30 ; 80 %] · V > 0.6 m/s (auto-curage)

---

### 3. Bernoulli
Bilan énergétique entre deux points d'un écoulement.

**Entrées :** P₁, V₁, Z₁, P₂, V₂, Z₂, ρ

```
H = P/(ρg) + V²/(2g) + Z
ΔH = H₁ - H₂
```

**Sorties :** Charges totales H₁ et H₂, Pertes de charge ΔH, Sens d'écoulement

---

### 4. Pompes
Trois sous-modules indépendants.

| Sous-module | Formule principale |
|---|---|
| Puissance | Ph = ρ × g × Q × H · Pa = Ph / η |
| NPSH | NPSH = (P_abs - P_vap) / (ρg) + z |
| HMT | HMT = Hg + ΔH_pertes + (P_ref - P_asp)/(ρg) |

---

## 🏗️ Architecture du projet

```
HydroCalc/
├── index.html                   # Landing page + App (SPA)
├── css/
│   └── style.css                # Design system complet + @media print
└── js/
    ├── main.js                  # Point d'entrée, navigation, historique
    ├── modules/
    │   ├── darcyWeisbach.js     # Colebrook-White + Darcy-Weisbach
    │   ├── manningStrickler.js  # Dichotomie numérique Manning
    │   ├── bernoulli.js         # Équation de Bernoulli
    │   └── pumps.js             # Puissance + NPSH + HMT
    ├── utils/
    │   ├── constants.js         # GRAVITY, RHO_EAU, RHO_AIR
    │   ├── validation.js        # Validation des entrées par module
    │   ├── history.js           # localStorage (10 entrées max)
    │   ├── norms.js             # Interprétation normative AEP/assainissement
    │   └── state.js             # Store dernier calcul (pour rapport PDF)
    └── ui/
        ├── render.js            # Affichage résultats + badges normatifs
        ├── formHandlers.js      # Gestionnaires de formulaires
        ├── svgViz.js            # Visualisations SVG inline
        └── pdfReport.js        # Génération rapport PDF imprimable
```

**Principes d'architecture :**
- ES Modules natifs (pas de bundler)
- Séparation stricte calcul / UI / état
- Zéro dépendance externe (pas de framework, pas de librairie)
- Pattern store léger (`state.js`) pour la communication inter-modules

---

## 🎨 Design System

| Élément | Choix |
|---|---|
| Police titres | IBM Plex Sans (400/500/600/700) |
| Police corps | Inter (400/500/600) |
| Police résultats | JetBrains Mono (400/500) |
| Couleur primaire | `#1e3a8a` (Bleu ingénierie) |
| Couleur Darcy | `#1e3a8a` (Bleu) |
| Couleur Manning | `#065f46` (Vert eau) |
| Couleur Bernoulli | `#92400e` (Ambre) |
| Couleur Pompes | `#5b21b6` (Violet) |
| Landing | Fond sombre `#050d1a` + halo lumineux |
| App | Fond clair `#f8fafc` + cartes blanches |

---

## 📊 Analyse comparative

HydroCalc se distingue des outils existants sur plusieurs points :

| Critère | Engineering ToolBox | LMNO Engineering | EPANET | **HydroCalc** |
|---|:---:|:---:|:---:|:---:|
| Web + mobile sans installation | ✅ | ✅ | ❌ | ✅ |
| Gratuit sans inscription | ✅ | Partiel | ✅ | ✅ |
| Interprétation normative | ❌ | ❌ | ❌ | ✅ |
| Formule développée | ❌ | Partielle | ❌ | ✅ |
| Visualisation SVG | ❌ | ❌ | ✅ | ✅ |
| Rapport PDF | ❌ | ❌ | ✅ | ✅ |
| Responsive mobile | ❌ | ❌ | ❌ | ✅ |
| Normes AEP/assainissement Africa | ❌ | ❌ | ❌ | ✅ |

---

## 🗺️ Roadmap

### ✅ v1.0 — Base fonctionnelle
4 modules · Validation · CSV · Historique · SVG · Landing page

### ✅ v1.1 — Rigueur scientifique (actuel)
- Colebrook-White itératif (f automatique)
- Reynolds, régime, gradient J dans les résultats
- Rapport PDF imprimable (`@media print`)
- Refonte UI/UX (IBM Plex Sans, cartes colorées par module, landing dark)

### ⬜ v1.2 — Productivité ingénieur
- Sélecteur matériau (PVC, béton, acier…) → ε et Ks automatiques
- Convertisseur d'unités m³/s ↔ L/s ↔ m³/h
- Comparaison de scénarios A vs B
- Tooltips explicatifs sur chaque paramètre

### ⬜ v2.0 — Plateforme hydraulique
- Calcul réseau multi-tronçons
- Courbe H-Q pompe (SVG interactif)
- Mode pédagogique pas-à-pas
- PWA installable (Service Worker)

### ⬜ v3.0 — Référence francophone
- Données pluviométriques ANACIM Sénégal
- Mode enseignant / mode étudiant
- Dimensionnement assisté automatique

---

## 🚀 Utilisation locale

Aucune installation requise. Cloner le dépôt et ouvrir dans un navigateur :

```bash
git clone https://github.com/ndiayemohamed25100-dot/HydroCalc.git
cd HydroCalc
```

Ouvrir `index.html` directement dans Chrome/Firefox/Edge.

> **Note :** Les ES Modules nécessitent un serveur HTTP local pour éviter les erreurs CORS.
> Utiliser l'extension **Live Server** de VS Code, ou :
> ```bash
> python -m http.server 5500
> ```

---

## 🔬 Références scientifiques

- **Colebrook-White (1939)** — Turbulent flow in pipes, Journal of the Institution of Civil Engineers
- **Manning (1891)** — On the flow of water in open channels and pipes
- **Darcy-Weisbach** — Équation de perte de charge linéaire
- **Bernoulli (1738)** — Hydrodynamica
- **Norme NF EN 805** — Alimentation en eau potable, exigences AEP
- **Norme NF EN 752** — Réseaux d'évacuation et d'assainissement

---

## 👤 Auteur

**Mohamed Ndiaye**
Étudiant L2 — Géosciences Appliquées et Environnement
Spécialisation : Hydraulique et Assainissement
Polytech Diamniadio — Université Amadou Makhtar Mbow, Dakar, Sénégal

---

## 📄 Licence

Ce projet est distribué sous licence **MIT**.
Utilisation libre à des fins pédagogiques et professionnelles.

---

*HydroCalc v1.1 — Projet académique Polytech Diamniadio · 2026*
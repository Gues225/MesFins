# MesFins — Sais enfin si tu peux te le permettre

Coach financier personnel pour l'Afrique de l'Ouest francophone. **Aucun compte bancaire, aucune connexion internet, aucune donnée envoyée.** Tout reste sur ton appareil.

MesFins répond à la question que tout le monde se pose : *"Combien je peux dépenser ce week-end sans mettre en danger mon loyer ?"*

![Écran d'accueil MesFins](app/screenshots/shot-hero.png)

---

## 🎯 Positionnement : le coach, pas le tableur

Le marché des SaaS de budget est saturé par des outils comptables (YNAB, Bankin', etc.). MesFins ne concurrence pas les banques : il devient **le conseiller financier de poche** de celles et ceux qui veulent une réponse simple en FCFA.

### Différenciateurs
- **Langage naturel** : "Je peux sortir ce week-end ?", "Où je dépense trop ?"
- **100 % offline** : pas de synchronisation bancaire, pas d'inscription
- **Pensé pour le FCFA** : montants entiers, pas de centimes, vocabulaire local
- **3 gestes pour saisir une dépense** : montant → catégorie → valider
- **Santé financière sur 4 piliers** : épargne, charges fixes, dépenses variables, coussin de sécurité

---

## ✨ Fonctionnalités

### 💬 Coach IA local
- Score de santé financière 0–100
- "Safe to spend" : ce que tu peux dépenser cette semaine sans risque
- Plan d'action du mois en 3 étapes
- Réponses contextualisées aux questions courantes (week-end, épargne, dette, objectif)

### 📊 Dashboard premium animé
- Compteurs animés (ease-out-expo)
- Sparkline de flux, donut de répartition, barres mensuelles, jauge radiale
- Glassmorphism, aurora background, micro-interactions au survol

### 📝 Gestion complète
- **Revenus** : salaire + revenus secondaires, activation/désactivation
- **Charges fixes** : jour de prélèvement, suivi payé/non-payé, alertes retard
- **Dépenses variables** : saisie rapide, catégories, notes, historique
- **Épargne** : projets personnalisés avec progression et calcul mensuel
- **Fonds d'urgence** : objectif 3–6 mois de charges fixes

### 🛡️ Vie privée
- Stockage `localStorage` uniquement
- Export JSON complet
- Aucun tracker, aucune publicité, aucun serveur

---

## 🚀 Démarrer

```bash
cd app
npm install
npm run dev
```

Ouvrir http://localhost:5173

## Build production

```bash
cd app
npm run build
```

Sortie dans `app/dist/`. Le workflow GitHub Pages dans `.github/workflows/deploy.yml` publie automatiquement la branche `gh-pages`.

---

## 🛠 Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- `vite-plugin-pwa`
- Motion maison (IntersectionObserver, requestAnimationFrame, SVG, Web Animations API)
- localStorage offline-first

---

## 📈 Feuille de route SaaS

### Livré (v1.0)
- [x] Landing page SaaS avec positionnement coach
- [x] Onboarding 3 étapes + mode démo
- [x] Dashboard animé avec graphiques maison
- [x] Coach IA local (score, insights, safe-to-spend)
- [x] Gestion revenus / charges fixes / dépenses variables / épargne
- [x] Paramètres, catégories personnalisables, export JSON
- [x] PWA installable

### Prochaines étapes
- [ ] Bilan automatique de fin de mois
- [ ] Export CSV / PDF
- [ ] Historique 12 mois et tendances
- [ ] Modèles de mois récurrents
- [ ] Synchronisation chiffrée optionnelle (cloud WorkBuddy)
- [ ] Mode couple / famille
- [ ] Rappels de prélèvements (notifications locales)

---

## 🤝 Contribuer

Le projet est personnel mais ouvert. Les propositions autour du **positionnement coach**, de l'**accessibilité**, et de l'**animation** sont particulièrement bienvenues.

---

© 2026 — MesFins. Conçu pour l'Afrique de l'Ouest francophone.

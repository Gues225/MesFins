/* ============================================================
   Contenu marketing de la landing page
   ------------------------------------------------------------
   Centralisé ici pour être modifié sans toucher au JSX.
   ============================================================ */

export const brand = {
  name: 'MesFins',
  tagline: 'Ton argent, enfin expliqué clairement.',
  promise:
    'Le coach financier qui te dit exactement ce que tu peux dépenser cette semaine — sans compter chaque centime.',
  currency: 'FCFA',
};

export const heroStats = [
  { value: 30, suffix: ' s', label: 'pour connaître ton reste à vivre' },
  { value: 3, suffix: ' taps', label: 'pour enregistrer une dépense' },
  { value: 100, suffix: ' %', label: 'de tes données reste sur ton téléphone' },
];

export const painPoints = [
  {
    icon: '📉',
    title: 'Tu finis le mois sans savoir où est passé ton argent',
    body: 'Les apps te donnent des camemberts. Ils ne te disent jamais ce que tu peux dépenser demain.',
  },
  {
    icon: '🧾',
    title: 'Tu essaies de tenir un budget dans un carnet ou un Excel',
    body: 'Trop de saisie, aucun retour. Tu abandonnes au bout de 3 semaines — comme 8 personnes sur 10.',
  },
  {
    icon: '😰',
    title: 'Tu as peur de la fin de mois, pas de l\'argent',
    body: 'Le problème n\'est pas ton salaire : c\'est de ne pas voir venir. Une seule alerte t\'aurait évité le découvert.',
  },
];

export const features = [
  {
    icon: '✦',
    title: 'Coach conversationnel',
    body: 'Demande « je peux sortir ce week-end ? » et obtiens un montant précis, basé sur TES chiffres. Pas une moyenne nationale.',
    accent: 'violet',
  },
  {
    icon: '◎',
    title: 'Safe to spend',
    body: 'Le seul chiffre qui compte : combien tu peux dépenser cette semaine sans compromettre ton loyer ni ton épargne.',
    accent: 'mint',
  },
  {
    icon: '⚡',
    title: 'Saisie en 3 gestes',
    body: 'Montant, catégorie, valider. Conçu pour être fait entre deux stations de taxi, pas devant un tableur.',
    accent: 'gold',
  },
  {
    icon: '◈',
    title: '100 % local, 0 compte requis',
    body: 'Tes données financières ne quittent jamais ton appareil. Pas de serveur, pas de revente, pas de pub.',
    accent: 'sky',
  },
  {
    icon: '↗',
    title: 'Projection fin de mois',
    body: 'À ce rythme, tu seras à X le 30. Tu le sais le 12, pas le 28 quand il est trop tard.',
    accent: 'mint',
  },
  {
    icon: '◐',
    title: 'Pensé pour le FCFA',
    body: 'Revenus irréguliers, tontines, charges familiales, jours de prélèvement mobiles : la réalité d\'ici.',
    accent: 'violet',
  },
];

export const comparison = [
  { criterion: 'Prix mensuel', mesfins: '0 FCFA (essentiel)', ynab: '≈ 9 000 FCFA', bankin: '≈ 6 500 FCFA' },
  { criterion: 'Compte bancaire requis', mesfins: 'Non', ynab: 'Non', bankin: 'Oui' },
  { criterion: 'Fonctionne hors ligne', mesfins: 'Oui', ynab: 'Partiel', bankin: 'Non' },
  { criterion: 'Données sur ton appareil', mesfins: 'Oui', ynab: 'Cloud US', bankin: 'Cloud EU' },
  { criterion: 'Conseil personnalisé en français', mesfins: 'Natif, quotidien', ynab: 'Non', bankin: 'Non' },
  { criterion: 'Devise FCFA native', mesfins: 'Oui', ynab: 'Non', bankin: 'Partiel' },
  { criterion: 'Installation PWA (sans store)', mesfins: 'Oui', ynab: 'Non', bankin: 'Non' },
  { criterion: 'Temps de mise en route', mesfins: '2 min', ynab: '45 min', bankin: '10 min' },
];

export const steps = [
  {
    n: '01',
    title: 'Renseigne ton revenu net',
    body: 'Un seul chiffre, celui qui tombe sur ton compte. Rien d\'autre n\'est obligatoire.',
  },
  {
    n: '02',
    title: 'Ajoute tes charges fixes',
    body: 'Loyer, énergie, abonnements, crédit. On calcule ton plancher mensuel instantanément.',
  },
  {
    n: '03',
    title: 'Laisse le coach travailler',
    body: 'Chaque dépense saisie affine le calcul. Ton safe to spend se met à jour en temps réel.',
  },
];

export const testimonials = [
  {
    name: 'Aminata K.',
    role: 'Chargée de clientèle, Abidjan',
    quote: 'Je savais que je dépensais trop, mais pas où. En une semaine, le coach m\'a montré que mes sorties week-end me coûtaient 90 000 FCFA par mois.',
    initials: 'AK',
    color: '#47e6a8',
  },
  {
    name: 'Serge M.',
    role: 'Développeur freelance, Dakar',
    quote: 'Mes revenus varient chaque mois. C\'est la première app qui s\'adapte au lieu de me demander un salaire fixe que je n\'ai pas.',
    initials: 'SM',
    color: '#a78bfa',
  },
  {
    name: 'Fatou D.',
    role: 'Enseignante, Cotonou',
    quote: 'Le « tu peux dépenser 25 000 cette semaine » m\'a fait arrêter les découverts. Je n\'ai plus honte d\'ouvrir mon appli bancaire.',
    initials: 'FD',
    color: '#ffc961',
  },
];

export const faq = [
  {
    q: 'Mes données financières sont-elles vraiment privées ?',
    a: 'Oui. MesFins fonctionne intégralement dans ton navigateur : tout est stocké dans le stockage local de ton appareil. Aucune donnée n\'est transmise à un serveur, aucun compte n\'est créé, aucune publicité n\'est affichée. Tu peux exporter ou effacer tes données à tout moment depuis les paramètres.',
  },
  {
    q: 'Faut-il connecter mon compte bancaire ?',
    a: 'Non, et c\'est volontaire. La connexion bancaire est la première cause d\'abandon : elle échoue, elle demande des identifiants, elle effraie. Ici, tu saisis uniquement ce qui compte, et le coach fait le reste.',
  },
  {
    q: 'Ça marche si mes revenus sont irréguliers ?',
    a: 'Oui. Tu peux marquer un revenu comme « ponctuel » ou « récurrent ». Le coach raisonne sur le revenu actif du mois et recalcule ton safe to spend à chaque ajout — un freelance n\'est pas traité comme un salarié.',
  },
  {
    q: 'Comment l\'app calcule-t-elle ce que je peux dépenser ?',
    a: 'Elle prend ton revenu net, retire les charges fixes du mois, puis répartit ce qui reste sur les jours restants. Le « safe to spend » correspond à 7 jours de cette marge, arrondi au millier. La méthode est expliquée dans l\'app, aucune boîte noire.',
  },
  {
    q: 'Faut-il passer par l\'App Store ?',
    a: 'Non. MesFins est une PWA : tu l\'ouvres dans ton navigateur puis tu l\'ajoutes à l\'écran d\'accueil. Elle se comporte ensuite comme une application native et fonctionne hors connexion.',
  },
  {
    q: 'Et si je veux changer de téléphone ?',
    a: 'Exporte tes données en JSON depuis les paramètres et importe-les sur le nouveau appareil. Une synchronisation chiffrée optionnelle arrive dans l\'offre Pro.',
  },
];

export const pricing = [
  {
    name: 'Essentiel',
    price: '0',
    period: 'gratuit, pour toujours',
    tagline: 'Tout ce qu\'il faut pour reprendre le contrôle.',
    features: [
      'Revenus et charges fixes illimités',
      'Saisie de dépenses variables en 3 gestes',
      'Safe to spend hebdomadaire',
      'Score de santé financière',
      '3 projets d\'épargne',
      '100 % hors ligne, données locales',
    ],
    cta: 'Commencer gratuitement',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '2 500',
    period: 'FCFA / mois',
    tagline: 'Pour ceux qui veulent piloter, pas seulement suivre.',
    features: [
      'Tout l\'Essentiel',
      'Coach conversationnel illimité',
      'Projection 12 mois et scénarios',
      'Projets d\'épargne illimités',
      'Export CSV / PDF pour ton comptable',
      'Synchronisation chiffrée multi-appareils',
      'Alertes par notification',
    ],
    cta: 'Essayer 30 jours',
    highlight: true,
  },
  {
    name: 'Famille',
    price: '4 500',
    period: 'FCFA / mois, 5 profils',
    tagline: 'Un budget commun, sans compter les comptes.',
    features: [
      'Tout le Pro',
      'Jusqu\'à 5 profils liés',
      'Budget foyer partagé',
      'Objectifs communs (scolarité, tontine)',
      'Rapport mensuel familial',
    ],
    cta: 'Nous contacter',
    highlight: false,
  },
];

export const logos = ['Abidjan', 'Dakar', 'Cotonou', 'Lomé', 'Bamako', 'Ouagadougou', 'Douala', 'Niamey'];

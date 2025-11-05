# Budget Tracker

Une application web simple et élégante pour suivre votre budget mensuel, inspirée du design Apple.

## Fonctionnalités

### 🔄 Synchronisation cross-device (NOUVEAU!)
- **Synchronisation cloud automatique** avec Firebase
- **Accédez à vos données** depuis n'importe quel appareil ou navigateur
- **Authentification sécurisée** (Email/Password + Google)
- **Synchronisation en temps réel** - Les modifications apparaissent instantanément
- **Fallback localStorage** - Fonctionne sans connexion

👉 [**Guide de configuration Firebase**](FIREBASE_SETUP.md)

### Dashboard intuitif
- Vue d'ensemble de vos entrées d'argent (salaire et autres)
- Suivi des dépenses totales
- Calcul automatique de vos économies
- Visualisation des statistiques en temps réel

### Gestion des entrées
- **Salaire** : Suivez vos revenus salariaux
- **Autres entrées** : Virements, primes, etc.

### Catégories de dépenses
- **Courses** : Supermarchés, épiceries
- **Essence** : Carburant
- **Laverie** : Pressing, laverie automatique
- **Abonnements** : Gym, internet, streaming, loyer, transport, etc.
- **Restaurants et bars** : Sorties, restaurants
- **Investissement** : Achats durables, équipements
- **Cadeaux et plaisirs** : Cadeaux, loisirs

### Objectifs d'économie
- Définissez jusqu'à 3 objectifs de dépenses
- Visualisation de la progression avec barres de progression
- Code couleur selon le niveau de dépenses

### Fonctionnalités supplémentaires
- Persistance des données (LocalStorage)
- Interface responsive (mobile et desktop)
- Ajout/suppression facile de transactions
- Tri automatique par date
- Calculs automatiques
- Format français pour dates et montants

## Comment utiliser

### 1. Ouvrir l'application
Ouvrez simplement le fichier `index.html` dans votre navigateur web.

### 2. Configurer une nouvelle période
- Cliquez sur "Nouvelle période" dans l'en-tête
- Définissez la date de début et fin de votre période budgétaire
- Indiquez votre prochaine date de paie
- Choisissez si vous voulez réinitialiser les données ou juste changer la période

### 3. Ajouter des entrées d'argent
- Cliquez sur "+ Ajouter" dans la section "Entrées d'argent"
- Sélectionnez le type (Salaire ou Autre entrée)
- Remplissez la description, le montant et la date
- Cliquez sur "Ajouter"

### 4. Ajouter des dépenses
- Dans chaque catégorie, cliquez sur "+ Ajouter"
- Remplissez la description (ex: "Auchan", "Carmelo")
- Indiquez le montant et la date
- Cliquez sur "Ajouter"

### 5. Définir vos objectifs
- Dans la section "Objectifs d'économie", modifiez les valeurs des objectifs
- Les barres de progression se mettent à jour automatiquement
- Vert : sous l'objectif
- Orange : proche de l'objectif (>90%)
- Rouge : objectif dépassé (>100%)

### 6. Supprimer une transaction
- Cliquez sur le "×" à côté d'une transaction
- Confirmez la suppression

## Calculs automatiques

L'application effectue les calculs suivants :

- **Entrées totales** = Salaire + Autres entrées
- **Dépenses totales** = Somme de toutes les catégories
- **Dépenses ajustées** = Dépenses totales - Autres entrées (pour les statistiques)
- **Économies** = Salaire - Dépenses totales
- **Pourcentages** :
  - % du salaire économisé
  - % par rapport aux objectifs de dépenses

## Technologies utilisées

- HTML5
- CSS3 (Design inspiré d'Apple)
- JavaScript Vanilla (ES6+)
- LocalStorage pour la persistance hors ligne
- Firebase Authentication & Firestore (optionnel pour la synchronisation cloud)

## Compatibilité

- Chrome, Firefox, Safari, Edge (versions récentes)
- Responsive : fonctionne sur mobile, tablette et desktop

## Données et Synchronisation

### Mode Local (par défaut)
Les données sont stockées localement dans votre navigateur (LocalStorage). Elles ne sont jamais envoyées sur un serveur.

### Mode Synchronisé (optionnel)
Après configuration de Firebase :
- Les données sont automatiquement sauvegardées dans Firebase Firestore
- Synchronisation en temps réel entre tous vos appareils
- Vos données restent privées et sécurisées (seul votre compte y a accès)
- Fallback automatique vers localStorage si la connexion échoue

Pour activer la synchronisation cloud, consultez le [guide de configuration Firebase](FIREBASE_SETUP.md).

Pour réinitialiser complètement l'application, videz le LocalStorage de votre navigateur ou créez une nouvelle période avec réinitialisation.

## Raccourcis clavier

- **ESC** : Fermer les modales ouvertes

## Déploiement

Pour héberger l'application :

1. **GitHub Pages** : Pushez les fichiers sur GitHub et activez GitHub Pages
2. **Netlify/Vercel** : Glissez-déposez le dossier sur leur interface
3. **Serveur web** : Uploadez les fichiers sur votre hébergement web

Aucune configuration serveur n'est nécessaire, c'est une application 100% client-side.

---

Développé avec Claude Code

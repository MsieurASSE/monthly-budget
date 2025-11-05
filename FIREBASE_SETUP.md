# Configuration Firebase pour la synchronisation cross-device

Ce guide explique comment configurer Firebase pour synchroniser vos données de budget entre différents appareils et navigateurs.

## 🎯 Pourquoi Firebase ?

Firebase offre :
- ✅ **Synchronisation automatique** - Les données se synchronisent instantanément entre appareils
- ✅ **Authentification sécurisée** - Email/password + Google Sign-In
- ✅ **Gratuit** - Free tier généreux (suffisant pour usage personnel)
- ✅ **Facile à configurer** - Quelques minutes seulement
- ✅ **Fiable** - Infrastructure Google Cloud

## 📋 Étape 1 : Créer un projet Firebase

1. Allez sur [Firebase Console](https://console.firebase.google.com/)
2. Cliquez sur **"Ajouter un projet"**
3. Donnez un nom à votre projet (ex: "budget-tracker")
4. Désactivez Google Analytics (optionnel pour ce projet)
5. Cliquez sur **"Créer le projet"**

## 🔐 Étape 2 : Activer l'authentification

1. Dans la console Firebase, allez dans **Authentication** (menu gauche)
2. Cliquez sur **"Commencer"**
3. Dans l'onglet **"Sign-in method"** :
   - Activez **"Email/Password"**
   - Activez **"Google"** (optionnel)

## 💾 Étape 3 : Créer la base de données Firestore

1. Dans la console Firebase, allez dans **Firestore Database** (menu gauche)
2. Cliquez sur **"Créer une base de données"**
3. Sélectionnez **"Démarrer en mode production"**
4. Choisissez un emplacement proche de vous (ex: europe-west)
5. Cliquez sur **"Activer"**

### Configurer les règles de sécurité

1. Dans Firestore, allez dans l'onglet **"Règles"**
2. Remplacez les règles par ceci :

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Chaque utilisateur peut uniquement lire/écrire ses propres données
    match /users/{userId}/budgetData/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

3. Cliquez sur **"Publier"**

## ⚙️ Étape 4 : Obtenir votre configuration

1. Dans la console Firebase, cliquez sur l'icône **engrenage** ⚙️ à côté de "Vue d'ensemble du projet"
2. Allez dans **"Paramètres du projet"**
3. Faites défiler vers le bas jusqu'à **"Vos applications"**
4. Cliquez sur **"Web"** (icône `</>`)
5. Donnez un surnom à votre application (ex: "Budget Tracker Web")
6. **NE cochez PAS** Firebase Hosting
7. Cliquez sur **"Enregistrer l'application"**
8. Copiez la configuration qui ressemble à ça :

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "votre-projet.firebaseapp.com",
  projectId: "votre-projet",
  storageBucket: "votre-projet.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456"
};
```

## 🔧 Étape 5 : Configurer l'application

1. Ouvrez le fichier `firebase-config.js` dans votre éditeur
2. Remplacez la configuration existante par votre propre configuration
3. Sauvegardez le fichier

**Important** : Ne partagez jamais publiquement votre `firebase-config.js` si vous utilisez des règles de sécurité laxistes. Avec les règles recommandées ci-dessus, seuls les utilisateurs authentifiés peuvent accéder à leurs propres données.

## ✅ Étape 6 : Tester

1. Ouvrez `index.html` dans votre navigateur
2. Cliquez sur **"Se connecter"** dans le coin supérieur droit
3. Créez un compte ou connectez-vous
4. Ajoutez quelques transactions
5. Ouvrez l'application sur un autre appareil ou navigateur
6. Connectez-vous avec le même compte
7. Vos données devraient apparaître automatiquement ! 🎉

## 🔄 Comment ça fonctionne

- **Sans connexion** : Les données sont stockées uniquement dans localStorage (comme avant)
- **Avec connexion** : 
  - Les données sont automatiquement sauvegardées dans Firebase à chaque modification
  - Lors de la connexion, les données Firebase sont chargées
  - La synchronisation se fait automatiquement en arrière-plan

## 💡 Utilisation

### Créer un compte
1. Cliquez sur **"Se connecter"**
2. Cliquez sur **"Créer un compte"**
3. Entrez votre email et mot de passe
4. Vos données localStorage actuelles seront automatiquement migrées vers Firebase

### Se connecter sur un autre appareil
1. Cliquez sur **"Se connecter"**
2. Entrez vos identifiants
3. Vos données se synchroniseront automatiquement

### Se déconnecter
- Cliquez sur **"Se déconnecter"**
- Vos données restent en localStorage mais ne se synchronisent plus

## 🛡️ Sécurité

- Vos données sont privées et sécurisées
- Seul votre compte peut accéder à vos données
- Firebase utilise HTTPS pour toutes les communications
- Les règles Firestore empêchent tout accès non autorisé

## 📱 Limites du plan gratuit Firebase

Firebase offre un free tier très généreux :
- **Authentification** : Illimité
- **Firestore** :
  - 1 Go de stockage
  - 50 000 lectures/jour
  - 20 000 écritures/jour
  - 20 000 suppressions/jour

Pour une app de budget personnel, ces limites sont largement suffisantes !

## ❓ Dépannage

### "Firebase non configuré"
- Vérifiez que `firebase-config.js` contient votre vraie configuration
- Actualisez la page

### "Erreur d'authentification"
- Vérifiez que l'authentification Email/Password est activée dans Firebase Console
- Vérifiez votre connexion Internet

### "Erreur de synchronisation"
- Vérifiez que les règles Firestore sont correctement configurées
- Vérifiez que la base de données Firestore est créée

### Les données ne se synchronisent pas
- Assurez-vous d'être connecté (votre email apparaît en haut à droite)
- Vérifiez la console du navigateur pour les erreurs
- Vérifiez que le statut de sync indique "Synchronisé"

## 🔗 Ressources

- [Documentation Firebase](https://firebase.google.com/docs)
- [Console Firebase](https://console.firebase.google.com/)
- [Règles de sécurité Firestore](https://firebase.google.com/docs/firestore/security/get-started)

---

**Note** : Si vous ne configurez pas Firebase, l'application continue de fonctionner normalement avec localStorage uniquement. Firebase est entièrement optionnel !

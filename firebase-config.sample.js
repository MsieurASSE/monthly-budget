// Firebase configuration
// IMPORTANT: Remplacez ces valeurs par votre propre configuration Firebase
// Pour obtenir votre config:
// 1. Allez sur https://console.firebase.google.com/
// 2. Créez un nouveau projet (ou sélectionnez un existant)
// 3. Allez dans Paramètres du projet > Vos applications > Ajouter une application Web
// 4. Copiez la configuration ici

window.firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Instructions pour configurer Firebase:
// 1. Créez un projet Firebase sur https://console.firebase.google.com/
// 2. Activez Authentication > Sign-in method > Email/Password et Google
// 3. Créez une base de données Firestore en mode production
// 4. Ajoutez ces règles de sécurité Firestore:
/*
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/budgetData/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
*/

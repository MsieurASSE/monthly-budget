# 📱 Guide Utilisateur - Synchronisation Cross-Device

## 🎯 Qu'est-ce que la synchronisation cross-device ?

La synchronisation cross-device vous permet d'accéder à vos données de budget depuis **n'importe quel appareil** :
- 📱 Téléphone
- 💻 Ordinateur personnel  
- 🖥️ Ordinateur de travail
- 🌐 N'importe quel navigateur

Toutes vos données se synchronisent **automatiquement et en temps réel** !

## ⚡ Démarrage rapide

### Option 1 : Utilisation sans synchronisation (Mode local)
**Rien à faire !** L'application fonctionne directement dans votre navigateur.
- Vos données sont stockées localement
- Pas besoin de compte
- Parfait pour une utilisation sur un seul appareil

### Option 2 : Activer la synchronisation cloud
Pour synchroniser entre appareils, vous aurez besoin de :
1. Un compte Google (gratuit)
2. 5-10 minutes pour la configuration
3. Suivre le [Guide de configuration Firebase](FIREBASE_SETUP.md)

## 🔄 Comment utiliser la synchronisation

### Créer un compte

1. Cliquez sur **"Se connecter"** en haut à droite
2. Cliquez sur **"Créer un compte"**
3. Entrez votre email et mot de passe (minimum 6 caractères)
4. Cliquez sur **"S'inscrire"**

✅ **Vos données actuelles seront automatiquement sauvegardées dans le cloud !**

### Se connecter

1. Cliquez sur **"Se connecter"**
2. Entrez votre email et mot de passe
3. Cliquez sur **"Continuer"**

✅ **Vos données du cloud sont automatiquement chargées !**

### Connexion avec Google

1. Cliquez sur **"Se connecter"**
2. Cliquez sur **"Continuer avec Google"**
3. Sélectionnez votre compte Google

✅ **Connexion ultra-rapide !**

### Se déconnecter

1. Cliquez sur **"Se déconnecter"**

⚠️ **Vos données restent en local mais ne se synchronisent plus**

## 🎨 Interface utilisateur

### Quand vous n'êtes PAS connecté

```
┌─────────────────────────────────────┐
│  Budget Tracker                     │
│                                     │
│  [Se connecter]                     │
└─────────────────────────────────────┘
```

### Quand vous ÊTES connecté

```
┌─────────────────────────────────────┐
│  Budget Tracker                     │
│                                     │
│  votre@email.com  [Se déconnecter]  │
│  🔄 Synchronisé                     │
└─────────────────────────────────────┘
```

### Indicateurs de synchronisation

- 🔄 **Synchronisation...** (icône tourne) : En cours de sync
- ✅ **Synchronisé** (icône fixe) : Tout est à jour
- ❌ **Erreur de sync** : Problème de connexion

## 💡 Cas d'usage typiques

### Scénario 1 : Ajouter une dépense sur mobile

```
Au supermarché
    ↓
Ouvrir l'app sur votre téléphone
    ↓
Ajouter "Courses - 45€"
    ↓
🔄 Synchronisation automatique
    ↓
De retour chez vous sur PC
    ↓
La dépense apparaît automatiquement !
```

### Scénario 2 : Travailler sur plusieurs appareils

```
Vous commencez sur PC de travail
    ↓
Ajoutez quelques transactions
    ↓
Rentrez chez vous
    ↓
Continuez sur PC personnel
    ↓
Tout est déjà synchronisé !
```

### Scénario 3 : Partage en couple

```
Vous créez un compte partagé
    ↓
Partagez les identifiants avec votre conjoint
    ↓
Chacun peut ajouter des dépenses
    ↓
Tout le monde voit les mises à jour en temps réel
```

## 🛡️ Sécurité et confidentialité

### Vos données sont protégées

✅ **Chiffrement** : Communication HTTPS
✅ **Authentification** : Seul votre compte peut accéder à vos données
✅ **Isolation** : Chaque utilisateur a ses propres données
✅ **Aucun partage** : Vos données ne sont jamais partagées avec des tiers

### Recommandations

- 🔐 Utilisez un mot de passe fort
- 📧 Utilisez une adresse email sécurisée
- 🚫 Ne partagez jamais votre mot de passe
- 🔄 Changez régulièrement votre mot de passe

## ❓ FAQ

### Est-ce gratuit ?
Oui ! Firebase offre un plan gratuit largement suffisant pour un usage personnel.

### Dois-je configurer Firebase moi-même ?
Seulement si vous voulez héberger l'application vous-même. Sinon, l'administrateur de l'instance le fait une fois pour tous les utilisateurs.

### Puis-je utiliser l'app sans connexion ?
Oui ! L'app fonctionne toujours en mode local avec localStorage.

### Mes données sont-elles sauvegardées ?
- **Mode local** : Uniquement dans votre navigateur
- **Mode synchronisé** : Dans Firebase Firestore (cloud Google)

### Que se passe-t-il si je perds ma connexion Internet ?
- Les modifications sont enregistrées localement
- La synchronisation reprend automatiquement quand la connexion revient

### Puis-je utiliser plusieurs comptes ?
Oui, vous pouvez créer plusieurs comptes et vous connecter avec celui que vous voulez.

### Comment supprimer mon compte ?
Pour l'instant, contactez l'administrateur de l'instance. Une fonctionnalité de suppression de compte sera ajoutée prochainement.

### Puis-je exporter mes données ?
Actuellement, les données sont dans votre navigateur (localStorage) et Firebase. Une fonctionnalité d'export JSON sera ajoutée prochainement.

## 🆘 Problèmes courants

### "Mode local uniquement" s'affiche
**Cause** : Firebase n'est pas configuré
**Solution** : L'administrateur doit configurer Firebase

### "Sync indisponible"
**Cause** : Erreur de configuration Firebase
**Solution** : Vérifier la configuration ou contacter l'administrateur

### Les données ne se synchronisent pas
**Solutions** :
1. Vérifiez votre connexion Internet
2. Déconnectez-vous et reconnectez-vous
3. Actualisez la page
4. Videz le cache du navigateur

### "Mot de passe incorrect"
**Solutions** :
1. Vérifiez les majuscules/minuscules
2. Réinitialisez votre mot de passe (fonctionnalité à venir)
3. Créez un nouveau compte si nécessaire

## 📞 Support

Pour toute question ou problème :
1. Consultez ce guide
2. Consultez le [Guide de configuration](FIREBASE_SETUP.md)
3. Consultez les [Notes d'implémentation](IMPLEMENTATION_NOTES.md)
4. Contactez l'administrateur de votre instance

---

**Profitez de votre expérience Budget Tracker synchronisée ! 🎉**

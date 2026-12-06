# Find Your Match

**Find your people. Play your game.**

Find Your Match est une application web pour le football amateur, pensée d'abord pour le téléphone. Elle permet à une équipe de **trouver un adversaire**, de lui **envoyer un défi** et de **confirmer le match**. À terme, elle permettra aussi aux joueurs de trouver une équipe, de suivre leurs statistiques et de se retrouver dans des classements. Lancement prévu en Île-de-France, pour les formats 5v5, 6v6, 7v7, 8v8 et 11v11.

Ce dossier contient la première version fonctionnelle, avec un parcours complet de bout en bout :

**Créer un compte → Créer son profil → Créer une équipe → Trouver un adversaire → Envoyer un défi → Confirmer le match**

Technologies : Next.js 16, React 19, TypeScript et Supabase (base de données + comptes).


**Appli en ligne : https://frostsuuuu.github.io/find-my-match/**
Elle se met à jour toute seule à chaque modification de la branche `main` (GitHub Actions → GitHub Pages).
Les pages de détail utilisent un paramètre dans l'adresse, par exemple `/equipe/fiche?id=...`, `/defis/fiche?id=...` ou `/matchs/fiche?id=...`.

---

## 1. Lancer l'appli sur son ordinateur

Il faut **Node.js** (gratuit) : télécharger la version « LTS » sur https://nodejs.org et l'installer.

Puis ouvrir un terminal dans ce dossier et taper :

```bash
npm install      # une seule fois : télécharge les briques nécessaires (1 à 2 min)
npm run dev      # lance l'appli
```

Ouvrir http://localhost:3000 dans le navigateur. Pour la voir comme sur un téléphone : clic droit > Inspecter > icône téléphone.

Sans aucun réglage, l'appli démarre en **mode démo** (voir plus bas).

---

## 2. Brancher la vraie base de données (Supabase, gratuit)

1. Créer un compte sur https://supabase.com, puis **New project**.
   - Région : **Europe (Paris ou Frankfurt)**, important pour le RGPD.
   - Garder le mot de passe de la base en lieu sûr.
2. Menu de gauche : **SQL Editor** > **New query**. Copier-coller tout le fichier `supabase/schema.sql`, puis **Run**. On doit voir « Success ». (Le script peut être relancé sans risque.)
3. **Project Settings > API** (ou bouton **Connect**) : copier le **Project URL** et la clé **anon public** (ou **publishable**).
4. Dans ce dossier, copier le fichier `.env.example` sous le nom `.env.local` et y coller les deux valeurs.
5. Relancer `npm run dev`. Le bandeau « Mode démo » disparaît : l'appli utilise la vraie base.

Pour les premiers tests, on peut désactiver l'e-mail de confirmation : **Authentication > Sign In / Providers > Email > Confirm email**. À réactiver avant l'ouverture au public.

Pour tester un défi pour de vrai : créer deux comptes (un dans une fenêtre normale, un en navigation privée), une équipe chacun, et se défier.

> **Important.** Le fichier `.env.local` ne doit jamais être envoyé sur GitHub (il est déjà ignoré grâce au fichier `.gitignore`). Et on ne met **jamais** la clé `service_role` / `secret` dans l'appli : seule la clé publique y va. La sécurité est assurée par les règles écrites dans `schema.sql` (par exemple, seul le capitaine défié peut accepter un défi).

### Mettre en ligne (facultatif)

Sur https://vercel.com (gratuit) : **Add New > Project**, choisir le dépôt GitHub, ajouter les variables `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` avant de cliquer **Deploy**. Ensuite, dans Supabase > **Authentication > URL Configuration**, mettre l'adresse du site dans **Site URL**.

---

## 3. Les deux modes

- **Mode démo** (par défaut) : tout est gardé dans le navigateur, avec 6 équipes fictives. Un bandeau noir le signale. Comme il n'y a pas de vrai adversaire, des boutons marqués **« Simulé »** permettent de jouer le rôle de l'autre capitaine (« Il accepte », « Il confirme »).
- **Mode réel** : dès que les clés Supabase sont renseignées. Comptes, équipes et défis sont partagés entre tous les utilisateurs, et les boutons simulés disparaissent.

---

## 4. Ce qui est déjà fait

| Fonction | État |
|---|---|
| Inscription, connexion, déconnexion | Fonctionne |
| Fiche joueur : pseudo, ville, âge facultatif, postes, pied fort, style de jeu, bio, niveau déclaré | Fonctionne |
| Création d'équipe : nom, sigle, ville, format, niveau, terrain habituel, présentation. Le capitaine rejoint l'effectif automatiquement | Fonctionne |
| Find a Match : annonces et équipes, filtres (ville, format, niveau, date, intérieur/extérieur, terrain réservé, budget) | Fonctionne |
| Recommandations d'adversaires (même ville, niveau proche, même format) | Fonctionne, version simple |
| Publier une annonce « on cherche un adversaire » | Fonctionne |
| Envoyer, accepter, refuser, annuler un défi | Fonctionne, protégé par la base |
| Page commune du match : équipes, joueurs, horaire, terrain, lien vers la carte | Fonctionne |
| Confirmation du match par les deux capitaines (Déclaré → Confirmé) | Fonctionne |
| Find a Player : liste des joueurs avec filtre par poste | Fonctionne, en consultation seulement |

Tout ce qui n'existe pas encore est marqué **« Bientôt »** dans l'appli : distance en km, inviter des joueurs, discuter avec l'autre capitaine, score et évaluations après le match, niveau communautaire, fiabilité, CV footballistique.

---

## 5. Ce qu'il reste à faire

### Pour terminer le MVP (première version publique)
- **Résultats** : score saisi et validé par les deux capitaines ; un résultat contesté ne compte pas tout de suite.
- **Évaluations simples** sur 5 étoiles (niveau, fair-play, ponctualité), avec protections contre les fausses notes et les abus.
- **Find a Player complet** : inviter un joueur dans son équipe (lien d'invitation), recruter pour un seul match, filtres niveau, localisation, disponibilités et distance.
- **CV footballistique** : anciens clubs, périodes, catégories, niveau, centres de formation, distinctions, en distinguant déclaré et vérifié.
- **Photos et logos** (stockage Supabase).
- **Terrains favoris** et zones de déplacement des équipes, distance en km.
- **Classements simples** par ville, format et niveau.
- **Avant l'ouverture au public** : conditions d'utilisation, politique de confidentialité (RGPD), signalement, modération, protection contre le spam.

### V2
Réseau social (fil d'actualité, publications, photos, commentaires, réactions, abonnements aux équipes), messagerie et notifications, statistiques détaillées (buts, passes, séries, taux de victoire), indicateurs de fiabilité et de réputation, badges, **The Weekly Match**, tournois, matchs vérifiés par un arbitre ou un organisateur.

### V3
Partenariats avec des complexes sportifs (aucun n'existe aujourd'hui), réservations, paiements, championnats et divisions, applications mobiles iOS et Android si nécessaire.

---

## 6. Comment le code est organisé

```
find-your-match/
├─ supabase/schema.sql      La base de données et ses règles de sécurité
├─ src/app/                 Les écrans (un dossier = une adresse dans l'appli)
│  ├─ page.tsx              Accueil
│  ├─ inscription/          Créer un compte
│  ├─ connexion/            Se connecter
│  ├─ profil/  profil/creer Fiche joueur
│  ├─ equipe/  equipe/creer  equipe/[id]   Équipes
│  ├─ match/  match/publier Find a Match et publication d'annonce
│  ├─ defi/equipe/[id]  defi/annonce/[id]  Envoyer un défi
│  ├─ defis/  defis/[id]    Défis reçus et envoyés : accepter, refuser, annuler
│  ├─ matchs/[id]           Page commune du match et confirmation
│  ├─ joueurs/              Find a Player
│  └─ globals.css           Toute l'identité visuelle (couleurs, typo, boutons)
├─ src/components/          Briques réutilisées (logo, barre du bas, formulaires)
├─ src/lib/
│  ├─ types.ts              La forme des données (joueur, équipe, défi, match)
│  ├─ session.tsx           Qui est connecté, son profil, ses équipes
│  └─ store/                Accès aux données
│     ├─ supabase.ts        Mode réel
│     └─ demo.ts            Mode démo
├─ public/                  Logo
├─ captures/                Aperçu du parcours en images
└─ .env.example             Modèle pour le fichier .env.local (clés Supabase)
```

Identité visuelle : noir `#111111`, vert pelouse `#1F7A3E` (`#2E9E52` sur fond noir), blanc cassé `#F5F5F2`. Typographies : Bricolage Grotesque et Instrument Serif en italique pour les mots d'accent.

---

## 7. Mettre ce dossier sur GitHub

1. Sur https://github.com, créer un nouveau dépôt vide (de préférence **privé**), sans README.
2. Dans un terminal ouvert dans ce dossier :

```bash
git init
git add .
git commit -m "Première version de Find Your Match"
git branch -M main
git remote add origin https://github.com/NOM-DU-COMPTE/find-your-match.git
git push -u origin main
```

Remplacer `NOM-DU-COMPTE` par le nom du compte GitHub.

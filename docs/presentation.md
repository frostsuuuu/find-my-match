# Find Your Match

**Find your people. Play your game.**

Le réseau du foot amateur en Île-de-France. Une équipe y trouve un adversaire à son niveau. Un joueur y trouve une équipe, pour un soir ou pour la saison. Du 5 contre 5 au 11 contre 11, dans une appli web pensée pour le téléphone.

![Maquette validée : accueil, « Où jouer » et défi reçu](images/v2-clair.webp)
*La maquette validée. Noms, terrains et carte sont fictifs.*

- Appli en ligne (mode démo) : https://frostsuuuu.github.io/find-my-match/
- Le guide technique pour lancer le code : [README.md](../README.md)

---

## 1. L'idée

Aujourd'hui, un capitaine organise ses matchs sur WhatsApp, Instagram et au bouche-à-oreille. Il relance les copains, cherche une équipe en face, espère qu'elle viendra et qu'elle aura son niveau.

Find Your Match règle ça. Une équipe publie un défi ou cherche un adversaire avec des filtres simples (ville, date, format, niveau). L'autre capitaine accepte. Une page commune réunit les deux équipes, l'heure et le terrain. Après le match, le score et les avis construisent la réputation de chacun.

Deuxième pilier, aussi visible sur l'accueil : **Find a Player**. Un capitaine complète son effectif, un joueur seul trouve un match, sans forcément rejoindre une équipe pour toujours.

Le défi est pensé comme une affiche de match : **BLV** *contre* **OBE**, en très grand, puis le jour, l'heure et le lieu.

**Ce que dit l'analyse de marché (octobre 2026)**

- **Le vrai rival**, c'est WhatsApp et les groupes d'amis : gratuits et déjà installés. L'appli doit faire gagner du temps dès le premier jour.
- **Notre place** : Poteau domine déjà le joueur seul en foot à 5. Mais « l'équipe qui cherche une équipe », du 5 au 11, n'a pas de leader clair en France.
- **Le risque n°1** : la poule et l'œuf. Sans équipes inscrites, personne ne trouve d'adversaire. Le lancement doit se concentrer sur quelques quartiers.

## 2. Pour qui on construit

| Qui | Ce qu'il veut |
|---|---|
| Le capitaine loisir | Une équipe régulière à 5 ou à 7. Un adversaire fiable, de son niveau, près de chez lui. |
| Le joueur seul | Il vient d'arriver ou ses amis ne jouent plus. Une place dans un match ce soir, ou une équipe. |
| L'équipe à 11 | D'anciens joueurs de club, sans licence. Trouver 22 joueurs et un stade, c'est plus dur qu'à 5. |
| Le complexe sportif (plus tard) | Remplir ses créneaux creux. Partenaire possible, mais **aucun partenariat n'existe aujourd'hui**. |

## 3. L'univers : sport premium, mais friendly

L'ambiance voulue, c'est le mélange du **vestiaire avant un gros match** (intense, concentré) et d'un **magazine haut de gamme** (épuré, élégant). Les références : les slogans géants de Nike, le minimalisme d'Apple ou Porsche, le prestige des grands clubs. Sans jamais copier leurs designs.

**Couleurs officielles**

| Couleur | Code |
|---|---|
| Noir | `#111111` |
| Vert pelouse | `#1F7A3E` (`#2E9E52` sur fond noir) |
| Blanc cassé | `#F5F5F2` |

Le vert est celui d'une vraie pelouse. Le vert fluo a été écarté : il faisait trop « interface générée par IA ».

**Les principes**

- **Une idée par écran.** L'accueil pose une seule question : « Tu cherches quoi ce soir ? », avec deux énormes choix, *Un match* ou *Des joueurs*.
- **Une typo puissante.** Bricolage Grotesque, très grasse, pour les titres. Une italique fine (Instrument Serif) pour les mots d'accent, comme « *contre* » ou « *adversaire* ».
- **Un ton élégant mais complice.** Direct (« Trouve ton adversaire »), sobre quand il faut, proche du langage du terrain.
- **Le logo.** FYM en lettres très grasses, avec un pin de géolocalisation vert pelouse à la fin : le foot, près de chez toi. Fichier : [`public/logo-find-your-match.svg`](../public/logo-find-your-match.svg).
- **Ce qu'on refuse.** Les photos de banque d'images, les images générées par IA, les cartes arrondies à la chaîne, les dégradés artificiels et les écrans trop chargés.

**Idées gardées pour plus tard**

- Animation d'ouverture : « Find Your » en blanc et « Match » en vert, sur fond noir. Le nom n'est pas sur l'icône, on le découvre en ouvrant l'appli. Pas encore construite.
- Un symbole sans lettres pour l'icône d'appli a été exploré, sans choix final.

### Comment on est arrivé là

Trois directions ont été dessinées, puis simplifiées jusqu'à la version claire noir et vert.

| | |
|---|---|
| ![Nocturne](images/nocturne.webp) **1 · Nocturne** : noir et vert lumineux, un terrain éclairé le soir. Aimée, mais trop chargée. | ![Tracé](images/trace.webp) **2 · Tracé** : bleu nuit et or, les lignes du terrain, esprit club prestigieux. |
| ![Édition](images/edition.webp) **3 · Édition** : crème et bordeaux, façon magazine. Écartée. | ![Simplifiée](images/simple-noir.webp) **4 · Simplifiée** : une idée par écran. Plus claire, mais le tout noir « faisait dormir ». |

**5 · Claire, noir et vert (retenue)** : fond clair, grands aplats verts, et un écran « Où jouer ». C'est l'image en haut de cette page.

## 4. Ce que fait Find Your Match (la vision complète)

La partie 6 dit ce qui existe déjà.

- **Find a Match (fonction principale).** Un capitaine publie un défi ou cherche une équipe. Filtres : ville, distance, date, heure, format, niveau, intérieur ou extérieur, terrain réservé, budget. On envoie, accepte, refuse ou annule un défi. Après acceptation, une page commune présente équipes, joueurs, horaire et terrain. Des recommandations selon le niveau, la distance et les disponibilités.
- **Find a Player.** Recruter un joueur manquant pour un soir ou pour la saison. Un joueur seul trouve un match sans rejoindre une équipe pour toujours. Filtres : poste, niveau, lieu, disponibilités, distance.
- **Profil et CV footballistique.** Photo, pseudo, ville, postes, pied fort, style de jeu, bio, niveau, stats, équipes. Le CV : anciens clubs, périodes, catégories, niveau, centres de formation, distinctions. On distingue le parcours *déclaré* et *vérifié*. Mobilité facultative : permis, véhicule, rayon de déplacement.
- **Équipes et clubs.** Nom, logo, ville, capitaine et administrateurs, effectif, photos, historique, palmarès, niveau, réputation, terrains favoris. Un joueur peut être dans plusieurs équipes.
- **Notation et fiabilité.** Notes sur 5 étoiles. Pour chaque joueur : niveau déclaré, niveau donné par la communauté, indice de performance, fiabilité, réputation. Une équipe a deux notes : niveau sportif et réputation (fair-play, ponctualité). Protections contre les fausses notes : une mauvaise note isolée ne détruit pas une réputation. Trois statuts de match :
  - **Déclaré** : le match est annoncé
  - **Confirmé** : les deux capitaines valident
  - **Vérifié** : un arbitre ou organisateur l'atteste (facultatif)
- **Stats et classements.** Matchs, victoires, nuls, défaites, buts, passes, séries. Au départ, des classements simples par ville, format et niveau. Un score contesté ne compte pas tout de suite. Amicaux et compétitions officielles restent séparés.
- **Fil d'actu et The Weekly Match.** Publications, photos, commentaires, abonnements aux équipes, messagerie, partage des résultats. *The Weekly Match* : les meilleures perfs de la semaine, les équipes en forme, les matchs marquants. Les récompenses reposent sur des données fiables.
- **Où jouer.** Terrains favoris, complexes préférés, zones et rayon de déplacement. Une carte qui sépare les city stades gratuits en plein air et les five payants. Des liens vers Le Five ou UrbanSoccer renverraient simplement vers leurs sites : **aucun partenariat n'existe**, et on n'en affiche jamais un qui n'est pas signé.

## 5. Le premier parcours, de bout en bout

C'est le fil rouge du développement. Il marche déjà dans l'appli.

1. **Créer un compte** : e-mail et mot de passe.
2. **Créer son profil** : postes, pied fort, niveau déclaré.
3. **Créer une équipe** : nom, sigle, ville, format. Le capitaine y entre seul.
4. **Trouver un adversaire** : annonces, équipes, filtres et « Recommandé ».
5. **Envoyer un défi** : l'autre capitaine accepte ou refuse.
6. **Confirmer le match** : les deux capitaines valident, Déclaré devient Confirmé.

## 6. Où on en est aujourd'hui

Une vraie appli web, pas une simple vitrine. Règle d'or : **chaque bouton marche, ou il est clairement marqué Bientôt ou Simulé.**

![Six écrans de l'appli actuelle](images/appli-aujourdhui.webp)
*L'appli réelle, en mode démo, sur un écran d'iPhone.*

| Fonction | État |
|---|---|
| Inscription, connexion, déconnexion | Marche |
| Fiche joueur : pseudo, ville, postes, pied fort, style, bio, niveau déclaré | Marche |
| Création d'équipe, le capitaine rejoint l'effectif | Marche |
| Find a Match : annonces, équipes et filtres | Marche |
| Recommandations simples (même ville, niveau proche, même format) | Marche |
| Publier une annonce « on cherche un adversaire » | Marche |
| Envoyer, accepter, refuser, annuler un défi | Marche |
| Page commune du match et confirmation par les deux capitaines | Marche |
| Find a Player : liste des joueurs, filtre par poste | Marche |
| Distance en km, logo, invitations, messagerie, score, notes, CV, statut Vérifié | Bientôt |
| Boutons « Il accepte » et « Il confirme » pour jouer l'autre capitaine (mode démo) | Simulé |

- **Mode démo** (par défaut) : tout reste dans le navigateur, avec 6 équipes fictives. Des boutons « Simulé » permettent de jouer l'autre capitaine.
- **Mode réel** : dès qu'on branche la base Supabase, comptes et défis sont partagés entre tous.

Technique : Next.js et React pour l'appli, Supabase pour la base de données et les comptes. Tout est gratuit pour tester et lancer une bêta. Le mode réel n'a pas encore tourné sur un vrai projet Supabase : c'est le prochain test.

## 7. La feuille de route

| MVP (on est ici) | V2 | V3 |
|---|---|---|
| Comptes et profils | Réseau social complet, fil d'actu | Partenariats avec des complexes (à négocier) |
| CV footballistique | Commentaires et réactions | Réservations et paiements |
| Équipes | The Weekly Match | Championnats et divisions |
| Recherche d'adversaires et de joueurs | Statistiques détaillées | Applis iOS et Android si besoin |
| Annonces et défis | Badges et tournois | |
| Terrains favoris | Vérifications sportives | |
| Confirmations et résultats | | |
| Évaluations et classements simples | | |

**Prochaines étapes proposées**

1. Score validé par les deux capitaines, puis évaluations simples (niveau, fair-play) avec protections contre les abus.
2. Inviter des joueurs dans son équipe par lien, et Find a Player complet.
3. Logo d'équipe et photos, puis le CV footballistique.
4. Classements par ville, format et niveau.
5. Avant d'ouvrir au public : conditions d'utilisation, confidentialité (RGPD), signalement et modération.

## 8. Nos règles de jeu

- Le téléphone d'abord. Chaque écran est pensé pour une main et un pouce.
- Une idée par écran. Si on se perd, c'est qu'il y a trop de choses.
- Find a Match et Find a Player sont aussi visibles l'un que l'autre sur l'accueil.
- Rien de faux qui se fait passer pour du vrai : ce qui n'existe pas est marqué Bientôt ou Simulé.
- Jamais de partenariat inventé. On peut faire un lien vers un site, pas annoncer un accord.
- La confiance avant tout : notes protégées, scores contestés mis de côté, données personnelles respectées (RGPD).
- Un budget proche de zéro au départ, avec des outils qui peuvent grandir.

---

**Find your people. Play your game.**

*Les équipes, noms et terrains montrés dans les maquettes sont fictifs.*

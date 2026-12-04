# Daara Serigne Mor Diop
## Système de design et plan de réalisation technique

**Version :** 1.0  
**Date :** 4 décembre 2026  
**Type de document :** Référentiel UI/UX et feuille de route de développement  
**Plateformes :** Android, iOS et Web (back-office)  
**Langues :** Français et arabe  

---

# 1. Objectif du document

Ce document définit les fondations visuelles et techniques de l'application **Daara Serigne Mor Diop**. Il sert de référence pour concevoir les interfaces, organiser le code et planifier le développement.

L'application doit permettre au public et aux membres du Dahira de consulter les brochures, les horaires de prières, les vidéos, les informations biographiques et les événements. Un back-office permettra aux administrateurs et éditeurs autorisés de gérer les contenus.

# 2. Identité visuelle

## 2.1 Direction artistique

Le style retenu est **minimaliste, sobre et élégant**, avec une dominante blanche, des accents verts et des détails dorés.

Principes à respecter :

- Interface claire et facile à comprendre.
- Hiérarchie visuelle simple.
- Espaces généreux entre les éléments.
- Cartes aux coins légèrement arrondis.
- Icônes cohérentes et discrètes.
- Or utilisé comme couleur d'accent, et non comme couleur principale de texte.
- Contraste suffisant pour garantir la lisibilité.
- Même identité graphique sur mobile et sur le back-office.

## 2.2 Palette de couleurs

| Rôle | Couleur | Code hexadécimal |
|---|---|---|
| Vert principal | Vert profond | `#14583E` |
| Vert foncé | Vert sombre | `#0B3929` |
| Vert clair | Fond secondaire vert | `#E8F1EB` |
| Or | Accent et décoration | `#D8B65B` |
| Blanc | Fond principal | `#FFFFFF` |
| Crème | Fond doux et cartes | `#F7F6F0` |
| Texte principal | Gris très foncé | `#252A27` |
| Texte secondaire | Gris | `#747B75` |
| Bordure | Gris clair | `#E5E9E5` |
| Succès | Vert | `#238653` |
| Erreur | Rouge | `#C84B4B` |

## 2.3 Typographie

Choisir des polices lisibles et compatibles avec les caractères latins et arabes.

Recommandations :

- Français : Inter ou une police sans-serif équivalente.
- Arabe : Noto Sans Arabic ou une police arabe équivalente.
- Titres : graisse semi-bold ou bold.
- Paragraphes : graisse regular.
- Horaires : chiffres bien lisibles, avec une taille supérieure au texte courant.

Échelle indicative :

| Élément | Taille |
|---|---:|
| Petit texte / légende | 12 px |
| Texte courant | 14 px |
| Sous-titre | 16 px |
| Titre de section | 22 px |
| Grand titre | 28 px |

## 2.4 Espacements et arrondis

Échelle d'espacement :

| Token | Valeur |
|---|---:|
| `xs` | 4 px |
| `sm` | 8 px |
| `md` | 16 px |
| `lg` | 24 px |
| `xl` | 32 px |
| `xxl` | 48 px |

Rayons :

| Token | Valeur |
|---|---:|
| `sm` | 8 px |
| `md` | 12 px |
| `lg` | 20 px |
| `full` | 999 px |

# 3. Composants UI réutilisables

Les composants suivants devront être conçus une seule fois, puis réutilisés dans les différents écrans.

| Composant | Responsabilité |
|---|---|
| `PrimaryButton` | Bouton d'action principal vert |
| `SecondaryButton` | Bouton secondaire |
| `AppHeader` | En-tête, titre et actions |
| `PrayerCard` | Affichage d'un horaire de prière |
| `BrochureCard` | Présentation d'une brochure |
| `VideoCard` | Miniature et informations d'une vidéo |
| `EventCard` | Résumé d'un événement |
| `LanguageSwitcher` | Changement français / arabe |
| `BottomNavigation` | Navigation principale mobile |
| `EmptyState` | État vide lorsqu'aucun contenu n'est disponible |
| `LoadingState` | Indicateur de chargement |
| `ErrorState` | Message d'erreur et possibilité de réessayer |
| `SearchInput` | Champ de recherche |
| `SectionHeader` | Titre de section et action complémentaire |

Chaque composant devra gérer les états nécessaires : normal, appuyé, désactivé, chargement et erreur lorsque cela s'applique.

# 4. Application mobile

## 4.1 Navigation principale

La navigation principale mobile comportera quatre entrées :

1. **Accueil** : résumé des informations importantes.
2. **Bibliothèque** : brochures et documents.
3. **Activités** : événements et annonces.
4. **Profil** : compte, favoris et préférences.

Les vidéos, les horaires, la biographie et les autres rubriques seront accessibles depuis l'accueil ou depuis une navigation secondaire clairement identifiée.

## 4.2 Inventaire des écrans

| Écran | Contenu et fonctionnalités |
|---|---|
| Splash screen | Logo et lancement de l'application |
| Onboarding | Présentation des principales fonctionnalités |
| Connexion | Authentification des membres |
| Inscription | Création d'un compte |
| Accueil | Horaires, nouveautés, annonces et raccourcis |
| Bibliothèque | Catalogue, catégories, recherche et filtres |
| Détail d'une brochure | Métadonnées, téléchargement et partage |
| Lecteur PDF | Lecture, zoom, navigation entre pages |
| Horaires de prières | Horaires publiés, période de validité et prochaine prière |
| Vidéothèque | Catalogue et lecture des vidéos |
| Détail d'une vidéo | Description, catégorie et partage |
| Biographie | Histoire, parcours et archives |
| Événements | Liste et calendrier |
| Détail d'un événement | Affiche, date, heure, lieu et rappel |
| Favoris | Brochures, vidéos et événements enregistrés |
| Profil | Informations personnelles et préférences |
| Paramètres | Langue, notifications, confidentialité et compte |

## 4.3 Accueil

L'écran d'accueil devra présenter, dans cet ordre de priorité :

- Identité du Dahira et accès au profil.
- Date du jour et message de bienvenue.
- Prochaine prière et horaires du jour.
- Accès rapide à la bibliothèque.
- Dernières brochures publiées.
- Dernières vidéos.
- Prochains événements.
- Annonces importantes.

Éviter de surcharger l'écran : afficher un aperçu de chaque rubrique avec un accès « Voir tout ».

## 4.4 Connexion et inscription

L'accès aux ressources publiques ne doit pas obligatoirement nécessiter un compte.

L'authentification sera utile pour les fonctionnalités personnelles, notamment les favoris et les préférences.

Écrans à prévoir :

- Connexion par adresse e-mail et mot de passe.
- Création de compte.
- Mot de passe oublié.
- Validation des champs et messages d'erreur.
- Accès à l'application en mode visiteur.

## 4.5 Bibliothèque et lecteur PDF

La bibliothèque permettra de :

- Parcourir les catégories.
- Rechercher un document par titre.
- Filtrer par langue.
- Ouvrir un PDF.
- Télécharger un document.
- Consulter les documents téléchargés hors connexion.
- Ajouter un document aux favoris.
- Partager un lien vers un document.

Le lecteur PDF devra proposer :

- Affichage du document.
- Zoom avant et arrière.
- Navigation entre les pages.
- Indication du numéro de page.
- Téléchargement ou accès hors connexion.
- Partage du document.
- Gestion des erreurs de chargement.

## 4.6 Horaires de prières

Les horaires seront publiés par les responsables habilités.

L'écran devra présenter les six horaires tels qu'ils figurent sur le calendrier officiel du Dahira :

- Fajar.
- Sobhа.
- Tisbar.
- Takoussane.
- Timis.
- Gué.

Fonctionnalités :

- Affichage du calendrier actuellement en vigueur.
- Date de début et date de fin de validité.
- Prochaine prière.
- Compte à rebours, si l'heure de l'appareil est disponible.
- Historique des calendriers précédents.
- Notifications configurables.

**Règle importante :** les horaires officiels saisis et publiés par l'administration font foi. L'application ne doit pas les remplacer silencieusement par des horaires calculés automatiquement.

## 4.7 Vidéothèque et biographie

La vidéothèque proposera des catégories telles que les enseignements, conférences, conseils spirituels, rappels et archives.

La biographie présentera les informations validées par les responsables : présentation, parcours, enseignements, chronologie, photographies et témoignages autorisés.

## 4.8 Événements

Chaque événement pourra comporter :

- Titre et description.
- Affiche.
- Date et heure.
- Lieu.
- Informations pratiques.
- Statut : à venir, en cours, terminé ou annulé.

Les utilisateurs pourront consulter les détails, partager l'événement et configurer un rappel.

# 5. Back-office administrateur

## 5.1 Objectif

Le back-office sera une application web destinée aux administrateurs et éditeurs. Il permettra de gérer les contenus sans devoir modifier le code de l'application mobile.

## 5.2 Navigation du back-office

Menus recommandés :

- Tableau de bord.
- Brochures.
- Catégories.
- Horaires de prières.
- Vidéos.
- Biographie.
- Événements.
- Annonces et notifications.
- Membres.
- Administrateurs et éditeurs.
- Paramètres.
- Journal d'activité.

## 5.3 Tableau de bord

Le tableau de bord pourra afficher :

- Nombre de membres inscrits.
- Nombre de brochures publiées.
- Nombre de vidéos disponibles.
- Nombre d'événements à venir.
- Nombre de téléchargements, si cette mesure est collectée.
- Dernières actions administratives.

Les statistiques devront être calculées à partir des données réellement disponibles.

## 5.4 Gestion des contenus

Pour chaque type de contenu, prévoir les opérations suivantes selon les permissions :

- Créer.
- Modifier.
- Prévisualiser.
- Publier ou dépublier.
- Archiver.
- Supprimer avec confirmation.

Les contenus importants devront pouvoir passer par un statut de brouillon avant publication.

## 5.5 Gestion des rôles

Rôles initiaux :

- **Visiteur** : consultation des contenus publics.
- **Membre** : consultation et fonctionnalités personnelles.
- **Éditeur** : création et modification des contenus autorisés.
- **Administrateur** : gestion complète, utilisateurs, rôles et paramètres.

Les permissions seront contrôlées côté serveur. Masquer un bouton dans l'interface ne constitue pas une protection suffisante.

# 6. Architecture technique

## 6.1 Technologies retenues

| Couche | Technologie |
|---|---|
| Application mobile | React Native |
| Environnement mobile | Expo |
| Langage | TypeScript |
| Navigation mobile | Expo Router |
| Requêtes API | TanStack Query |
| État global léger | Zustand |
| Formulaires | React Hook Form |
| Validation | Zod |
| Backend | NestJS |
| API | REST |
| ORM | TypeORM |
| Base de données | MySQL 8 |
| Authentification | JWT et Passport |
| Hachage des mots de passe | Argon2 ou bcrypt |
| Back-office | React + TypeScript |
| Styles web | Tailwind CSS |
| Documentation API | Swagger / OpenAPI |
| Conteneurisation | Docker |
| Versionnement | Git et GitHub |

## 6.2 Architecture générale

```text
                 UTILISATEURS
                       |
          +------------+------------+
          |                         |
    APPLICATION MOBILE        BACK-OFFICE
    React Native / Expo       React / TypeScript
          |                         |
          +------------+------------+
                       |
                    HTTPS
                       |
                    API REST
                       |
                     NESTJS
                       |
          +------------+------------+
          |            |            |
        MySQL       Stockage     Notifications
                    des médias       Push
```

## 6.3 Organisation des dépôts

Structure recommandée pour un dépôt unique :

```text
daara-serigne-mor-diop/
├── mobile/
│   ├── app/
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   ├── theme/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── store/
│   │   └── i18n/
│   └── assets/
│
├── backend/
│   └── src/
│       ├── auth/
│       ├── users/
│       ├── roles/
│       ├── permissions/
│       ├── brochures/
│       ├── categories/
│       ├── prayer-schedules/
│       ├── videos/
│       ├── biography/
│       ├── events/
│       ├── announcements/
│       ├── notifications/
│       ├── favorites/
│       ├── uploads/
│       └── common/
│
├── admin/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── layouts/
│       ├── services/
│       └── hooks/
│
├── documentation/
│   ├── cahier-des-charges.md
│   ├── systeme-de-design.md
│   └── architecture.md
│
├── .gitignore
└── README.md
```

# 7. Internationalisation français / arabe

L'application devra prendre en charge le français (`fr`) et l'arabe (`ar`).

Pour l'arabe :

- Activer une mise en page de droite à gauche (RTL).
- Adapter l'alignement des textes.
- Utiliser une police compatible.
- Vérifier les icônes directionnelles.
- Tester les formulaires, cartes, tableaux et menus.
- Prévoir des contenus distincts par langue lorsque les traductions existent.

La langue wolof pourra être ajoutée dans une version ultérieure.

# 8. Sécurité, confidentialité et qualité

Exigences minimales :

- Hachage sécurisé des mots de passe.
- Authentification et autorisations vérifiées par le backend.
- Validation des données reçues par l'API.
- Protection contre les injections SQL.
- Limitation des tentatives sur les routes sensibles.
- Contrôle des types et tailles de fichiers téléversés.
- HTTPS obligatoire en production.
- Journalisation des actions administratives.
- Sauvegardes régulières de la base de données.
- Politique de confidentialité accessible.
- Possibilité de demander la suppression d'un compte.
- Collecte limitée aux données nécessaires.

Performance :

- Pagination des listes.
- Chargement progressif des images.
- Mise en cache des données publiques.
- Gestion des erreurs réseau.
- Téléchargement explicite des PDF pour le mode hors connexion.
- Pas de téléchargement automatique des vidéos.

# 9. Plan de développement

## Phase 1 – Conception et préparation

- Valider le cahier des charges.
- Confirmer les contenus et les catégories.
- Concevoir les maquettes détaillées dans Figma.
- Définir les parcours utilisateurs.
- Concevoir le modèle de données.
- Préparer le dépôt Git.

**Livrables :** maquettes, architecture, modèle de données et dépôt initialisé.

## Phase 2 – Initialisation technique

- Initialiser Expo et React Native.
- Initialiser NestJS.
- Initialiser React pour le back-office.
- Configurer TypeScript.
- Configurer MySQL et TypeORM.
- Préparer Docker pour l'environnement local.
- Configurer les variables d'environnement.

**Livrables :** trois applications démarrables et configuration locale documentée.

## Phase 3 – Backend prioritaire

- Authentification.
- Utilisateurs, rôles et permissions.
- Catégories et brochures.
- Horaires de prières.
- Vidéos.
- Biographie.
- Événements.
- Annonces.
- Favoris et préférences.

**Livrables :** API REST documentée et testée.

## Phase 4 – Application mobile

- Navigation et identité visuelle.
- Accueil.
- Bibliothèque et lecteur PDF.
- Horaires.
- Vidéothèque.
- Biographie.
- Événements.
- Connexion et inscription.
- Profil et favoris.
- Internationalisation.

**Livrable :** application mobile connectée à l'API.

## Phase 5 – Back-office

- Authentification administrative.
- Tableau de bord.
- Gestion des brochures.
- Gestion des horaires.
- Gestion des vidéos et de la biographie.
- Gestion des événements et annonces.
- Gestion des membres et des rôles.

**Livrable :** interface web opérationnelle pour les responsables.

## Phase 6 – Notifications et mode hors connexion

- Notifications push.
- Préférences de notification.
- Téléchargement des PDF.
- Consultation hors connexion des documents téléchargés.
- Gestion des erreurs de synchronisation.

## Phase 7 – Tests et validation

- Tests unitaires du backend.
- Tests d'intégration API.
- Tests des parcours mobiles.
- Tests des permissions.
- Tests français et arabe RTL.
- Tests sur plusieurs tailles d'écran.
- Tests de téléchargement et lecture PDF.
- Validation des contenus par les responsables du Dahira.

## Phase 8 – Déploiement

- Héberger le backend.
- Déployer le back-office.
- Configurer MySQL et le stockage des médias.
- Configurer les notifications.
- Générer les applications Android et iOS.
- Préparer les fiches de publication.
- Publier après validation.

# 10. Critères d'acceptation

La première version pourra être considérée comme prête lorsque :

- Les contenus publics sont consultables sans inscription.
- Les brochures PDF peuvent être ouvertes et téléchargées.
- Les horaires officiels peuvent être publiés et mis à jour.
- Les vidéos sont consultables.
- La biographie est accessible.
- Les événements et leurs détails sont consultables.
- Les utilisateurs peuvent gérer leurs favoris.
- Les interfaces française et arabe fonctionnent, y compris en RTL.
- Les administrateurs peuvent gérer les contenus.
- Les éditeurs ne peuvent effectuer que les actions autorisées.
- Les données personnelles sont protégées.
- Les parcours essentiels ont été testés sur Android et iOS.

# 11. Livrables finaux

1. Code source de l'application mobile.
2. Code source du backend NestJS.
3. Code source du back-office React.
4. Base de données et migrations.
5. Documentation d'installation.
6. Documentation API Swagger.
7. Maquettes Figma.
8. Tests et rapports de validation.
9. Version Android prête à distribuer.
10. Version iOS préparée pour publication.

# 12. Évolutions possibles

Après la première version, le projet pourra intégrer :

- Langue wolof.
- Diffusion en direct.
- Podcasts et contenus audio.
- Recherche avancée dans les brochures.
- Programme d'apprentissage.
- Calendrier islamique.
- Espace de contributions ou de dons, après validation des responsables.
- Gestion avancée des membres du Dahira.

---

# Conclusion

Le système de design de **Daara Serigne Mor Diop** repose sur une interface minimaliste, blanche, verte et dorée. L'architecture technique sépare l'application mobile, le backend et le back-office afin de faciliter la maintenance et l'évolution du projet.

Le développement devra avancer par étapes, en privilégiant d'abord les fonctionnalités essentielles : bibliothèque, horaires officiels, vidéos, biographie et événements. Les responsables du Dahira conserveront le contrôle éditorial grâce au back-office et à un système de rôles et permissions.

**Stack principale : React Native + Expo + TypeScript, NestJS, MySQL, TypeORM et React.**

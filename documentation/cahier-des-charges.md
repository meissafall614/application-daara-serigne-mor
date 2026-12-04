# CAHIER DES CHARGES

## Application mobile -- Daara Serigne Mor Diop

**Version :** 1.0\
**Date :** 04 décembre 2026\
**Type de projet :** Application mobile communautaire et plateforme de
gestion de contenus\
**Plateformes :** Android et iOS\
**Langues :** Français et arabe\
**Public cible :** Grand public, membres du Dahira et responsables

------------------------------------------------------------------------

# PARTIE I -- SPÉCIFICATIONS FONCTIONNELLES

## 1. Présentation générale

Daara Serigne Mor Diop est une application mobile destinée à centraliser
les ressources documentaires, les enseignements, les informations
religieuses et les activités du Dahira.

Elle permettra aux utilisateurs de consulter les brochures de Serigne
Mor Diop, de suivre les horaires des cinq prières, de regarder des
vidéos, de découvrir son histoire et de rester informés des événements
organisés par le Dahira.

L'application sera accessible au grand public. Certaines fonctionnalités
personnelles et réservées aux membres nécessiteront une
authentification.

## 2. Objectifs fonctionnels

-   Numériser et centraliser les brochures et documents.
-   Faciliter la consultation des ressources en français et en arabe.
-   Diffuser les horaires officiels des prières.
-   Constituer une vidéothèque des enseignements.
-   Présenter l'histoire et le parcours de Serigne Mor Diop.
-   Informer les utilisateurs des événements et annonces.
-   Donner aux responsables les moyens de gérer les contenus.
-   Assurer la conservation et l'accessibilité des archives.

## 3. Utilisateurs et rôles

### 3.1 Visiteur

-   Consulter les brochures publiques.
-   Consulter les horaires de prières.
-   Regarder les vidéos publiques.
-   Lire la biographie.
-   Consulter les événements.
-   Changer la langue de l'application.

### 3.2 Membre

Toutes les fonctionnalités du visiteur, avec :

-   Création d'un compte.
-   Gestion de son profil.
-   Ajout de brochures aux favoris.
-   Ajout de vidéos aux favoris.
-   Enregistrement d'événements.
-   Gestion de ses préférences de notifications.

### 3.3 Éditeur

-   Ajouter des brochures.
-   Modifier les informations des documents.
-   Publier des vidéos.
-   Ajouter des événements.
-   Modifier les contenus historiques.
-   Préparer les annonces.

### 3.4 Administrateur

-   Toutes les permissions de l'éditeur.
-   Gestion des utilisateurs.
-   Gestion des rôles et permissions.
-   Publication des horaires de prières.
-   Validation des contenus avant publication.
-   Gestion des catégories.
-   Gestion des notifications.
-   Consultation des statistiques.
-   Archivage et suppression contrôlée des contenus.

**Règle :** les éditeurs ne pourront pas modifier les rôles ou les
permissions des administrateurs.

## 4. Modules fonctionnels

### Module A -- Accueil

L'écran d'accueil présentera :

-   Logo et identité visuelle du Dahira.
-   Message de bienvenue.
-   Prochaine heure de prière.
-   Dernières brochures publiées.
-   Dernières vidéos.
-   Prochains événements.
-   Dernières annonces.

Des raccourcis permettront d'accéder aux principales fonctionnalités.

### Module B -- Bibliothèque numérique

La bibliothèque constituera le cœur documentaire de l'application.

Catégories initiales :

1.  Brochures N°1 à N°6.
2.  Lakhdari -- français.
3.  Lakhdari -- arabe.
4.  Faratayé Diouli.
5.  Glorifications et invocations au cours de la prière.
6.  Mouharram.
7.  Rabii Oul Awwal.
8.  Ramadan.
9.  Zull Hijja.
10. Yobbelou GDD 2023.
11. Yobbelou GDD 2024.
12. Yobbelou GDD 2025.
13. Yobbelou Daaya 2026.
14. Guide de l'enterrement d'un musulman.
15. Enterrement et Fidaa.

Fonctionnalités :

-   Affichage des brochures sous forme de catalogue.
-   Recherche par titre et catégorie.
-   Filtrage par langue.
-   Visualisation des fichiers PDF.
-   Téléchargement des documents.
-   Lecture hors connexion après téléchargement.
-   Ajout aux favoris.
-   Partage de documents.
-   Affichage de la date de publication.

Chaque document possédera un titre, une description, une catégorie, une
langue, un fichier PDF, une date de publication et un statut.

### Module C -- Horaires des cinq prières

L'application affichera les horaires officiels communiqués par les
responsables.

Prières :

-   Fajar.
-   Sobhа.
-   Tisbar.
-   Takoussane.
-   Timis.
-   Gué.

Fonctionnalités :

-   Affichage des horaires du jour.
-   Calendrier hebdomadaire.
-   Consultation des anciennes publications.
-   Compte à rebours avant la prochaine prière.
-   Notifications personnalisables.
-   Affichage de la période de validité.
-   Mise à jour des horaires par l'administration.

Le système devra gérer les périodes de validité des horaires afin
d'éviter l'affichage d'un ancien calendrier comme étant celui du jour.

Les horaires officiels seront publiés par les responsables. Le système
ne devra pas les remplacer automatiquement par des calculs
astronomiques.

### Module D -- Vidéothèque

Cette section permettra de consulter les vidéos de Serigne Mor Diop.

Catégories proposées :

-   Enseignements.
-   Conférences.
-   Conseils spirituels.
-   Rappels religieux.
-   Archives.
-   Événements du Dahira.

Fonctionnalités :

-   Lecture vidéo.
-   Recherche.
-   Filtrage par catégorie.
-   Favoris.
-   Partage.
-   Description et date de publication.
-   Affichage des vidéos récemment ajoutées.

Les vidéos pourront être hébergées sur un service de stockage compatible
avec la diffusion vidéo ou sur une plateforme externe autorisée.

### Module E -- Histoire et biographie

Cette rubrique présentera les informations historiques et biographiques
concernant Serigne Mor Diop.

Contenus envisagés :

-   Présentation générale.
-   Biographie.
-   Parcours.
-   Enseignements.
-   Chronologie.
-   Galerie de photographies.
-   Archives et témoignages.

Les informations historiques devront être validées par les responsables
habilités avant leur publication.

### Module F -- Événements

Cette rubrique permettra de consulter les activités organisées par le
Dahira.

Types d'événements :

-   Gamou.
-   Yobbelou.
-   Conférences.
-   Rencontres.
-   Cérémonies.
-   Journées religieuses.

Informations d'un événement :

-   Titre.
-   Description.
-   Affiche.
-   Date.
-   Heure.
-   Lieu.
-   Coordonnées géographiques facultatives.
-   Statut : à venir, en cours, terminé ou annulé.

Fonctionnalités :

-   Calendrier.
-   Liste des événements.
-   Fiche détaillée.
-   Partage.
-   Rappel.
-   Enregistrement dans les favoris.

### Module G -- Annonces et notifications

Les notifications permettront de communiquer rapidement avec les
utilisateurs.

Exemples :

-   Nouvelle brochure disponible.
-   Nouveau calendrier de prières.
-   Nouvelle vidéo.
-   Événement à venir.
-   Annonce officielle.
-   Modification d'un événement.

Les utilisateurs pourront choisir les catégories de notifications qu'ils
souhaitent recevoir, lorsque cela est pertinent.

### Module H -- Profil utilisateur

L'espace personnel contiendra :

-   Informations du profil.
-   Adresse e-mail.
-   Préférences linguistiques.
-   Favoris.
-   Historique des contenus consultés.
-   Préférences de notifications.
-   Déconnexion.
-   Demande de suppression du compte.

L'inscription ne sera pas obligatoire pour consulter les ressources
publiques.

------------------------------------------------------------------------

# PARTIE II -- SPÉCIFICATIONS TECHNIQUES

## 5. Technologies retenues

### Application mobile

-   React Native.
-   Expo.
-   TypeScript.
-   Expo Router pour la navigation.
-   TanStack Query pour les requêtes API.
-   Zustand pour certains états globaux.
-   React Hook Form pour les formulaires.
-   Zod pour la validation.
-   Expo Notifications pour les notifications locales et l'intégration
    push.
-   Expo SQLite ou un stockage local adapté pour certaines données hors
    connexion.

### Backend

-   NestJS.
-   TypeScript.
-   API REST.
-   TypeORM.
-   JWT pour l'authentification.
-   Passport.js.
-   Bcrypt ou Argon2 pour le hachage des mots de passe.
-   Swagger pour documenter l'API.

### Base de données

-   MySQL 8.
-   TypeORM pour les entités et migrations.

### Interface d'administration

-   React.
-   TypeScript.
-   Tailwind CSS.
-   React Router.
-   TanStack Query.
-   Recharts pour les statistiques éventuelles.

### Outils

-   Visual Studio Code.
-   Git et GitHub.
-   Postman.
-   Docker.
-   Figma.
-   GitHub Actions pour l'intégration continue.

## 6. Architecture générale

L'application sera organisée en trois parties principales :

1.  Application mobile : interface utilisée par les visiteurs et
    membres.
2.  Backend : gestion des données, authentification et logique métier.
3.  Back-office : interface destinée aux administrateurs et éditeurs.

Architecture logique :

``` text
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
          +----------+-----------+
          |          |           |
       MySQL     Stockage    Notifications
                 des médias     Push
          |          |           |
          +----------+-----------+
```

## 7. Organisation des modules NestJS

Le backend sera organisé selon une architecture modulaire.

Modules proposés :

``` text
src/
├── auth/
├── users/
├── roles/
├── permissions/
├── brochures/
├── categories/
├── prayer-schedules/
├── videos/
├── biography/
├── events/
├── announcements/
├── notifications/
├── favorites/
├── uploads/
├── analytics/
├── common/
├── config/
└── database/
```

Chaque module contiendra selon ses besoins :

-   Controller.
-   Service.
-   Entity.
-   DTO.
-   Repository ou couche d'accès aux données.
-   Guards et validations nécessaires.

Les contrôleurs exposeront les routes API. Les services contiendront la
logique métier.

## 8. Modèle de données MySQL

Tables principales :

  Table                Description
  -------------------- --------------------------------------
  users                Comptes utilisateurs
  roles                Rôles des utilisateurs
  permissions          Permissions disponibles
  role_permissions     Association rôles et permissions
  categories           Catégories documentaires
  brochures            Brochures et documents PDF
  prayer_schedules     Périodes de publication des horaires
  prayer_times         Horaires individuels
  videos               Vidéos et métadonnées
  biography_sections   Sections biographiques
  events               Événements
  announcements        Annonces
  notifications        Historique des notifications
  favorites            Favoris des utilisateurs
  user_preferences     Langue et préférences
  media_files          Métadonnées des fichiers stockés

### Relations principales

-   Un utilisateur possède un rôle.
-   Un rôle peut posséder plusieurs permissions.
-   Une catégorie contient plusieurs brochures.
-   Une période d'horaires contient plusieurs horaires de prières.
-   Un utilisateur possède plusieurs favoris.
-   Un événement peut être associé à une affiche.
-   Une vidéo peut appartenir à une catégorie.
-   Une notification peut cibler une catégorie d'utilisateurs ou
    l'ensemble du public.

Les clés étrangères, index et contraintes d'unicité seront définis pour
assurer l'intégrité des données.

## 9. API REST

Préfixe : `/api/v1`

### Authentification

``` http
POST /auth/register
POST /auth/login
POST /auth/refresh
POST /auth/logout
GET  /auth/me
```

### Utilisateurs

``` http
GET    /users
GET    /users/:id
PATCH  /users/:id
DELETE /users/:id
```

### Bibliothèque

``` http
GET    /brochures
GET    /brochures/:id
POST   /brochures
PATCH  /brochures/:id
DELETE /brochures/:id
GET    /categories
```

### Horaires

``` http
GET  /prayer-schedules/current
GET  /prayer-schedules
GET  /prayer-schedules/:id
POST /prayer-schedules
PATCH /prayer-schedules/:id
```

### Vidéos

``` http
GET    /videos
GET    /videos/:id
POST   /videos
PATCH  /videos/:id
DELETE /videos/:id
```

### Biographie

``` http
GET    /biography
GET    /biography/:id
POST   /biography
PATCH  /biography/:id
```

### Événements

``` http
GET    /events
GET    /events/:id
POST   /events
PATCH  /events/:id
DELETE /events/:id
```

### Annonces et notifications

``` http
GET  /announcements
POST /announcements
GET  /notifications
POST /notifications
PATCH /notifications/:id/read
```

### Favoris

``` http
GET    /favorites
POST   /favorites
DELETE /favorites/:id
```

Toutes les routes d'administration devront être protégées par des
contrôles d'authentification et d'autorisation.

------------------------------------------------------------------------

# PARTIE III -- SÉCURITÉ ET QUALITÉ

## 10. Sécurité

Mesures obligatoires :

-   Authentification sécurisée.
-   Mots de passe hachés.
-   JWT avec durée de vie contrôlée.
-   Renouvellement sécurisé des jetons.
-   Contrôle d'accès par rôle et permission.
-   Validation des données côté serveur.
-   Protection contre les injections SQL.
-   Limitation du nombre de requêtes sensibles.
-   Vérification des fichiers téléchargés.
-   Contrôle du type MIME et de la taille des fichiers.
-   HTTPS en production.
-   Journalisation des actions administratives.
-   Sauvegardes régulières de la base de données.

Les fichiers administratifs et les documents publics devront avoir des
règles d'accès distinctes.

## 11. Internationalisation

L'application devra prendre en charge :

-   Français : `fr`.
-   Arabe : `ar`.

Pour l'arabe :

-   Affichage de droite à gauche (RTL).
-   Alignement adapté.
-   Gestion des polices arabes.
-   Vérification de la mise en page.
-   Traduction des menus et messages.

Les contenus pourront exister dans les deux langues sans obligation de
disposer systématiquement des deux versions.

Les données multilingues devront être structurées de façon à faciliter
l'ajout ultérieur du wolof.

## 12. Performance et disponibilité

-   Pagination des listes.
-   Chargement progressif des images.
-   Compression des images.
-   Mise en cache des données publiques.
-   Téléchargement des PDF.
-   Lecture hors connexion des documents téléchargés.
-   Gestion des erreurs réseau.
-   Optimisation du poids de l'application.
-   Surveillance des erreurs serveur.

Les vidéos ne seront pas téléchargées automatiquement afin de limiter la
consommation de données mobiles.

## 13. Confidentialité et données personnelles

-   Collecter uniquement les informations nécessaires.
-   Permettre la suppression d'un compte.
-   Ne jamais exposer les mots de passe.
-   Protéger les données des membres.
-   Prévoir une politique de confidentialité.
-   Informer les utilisateurs sur les notifications.
-   Limiter les permissions de l'application mobile.

------------------------------------------------------------------------

# PARTIE IV -- BACK-OFFICE ADMINISTRATIF

## 14. Fonctionnalités du tableau de bord

Le back-office constituera le centre de gestion de l'application.

### Tableau de bord

Statistiques :

-   Nombre d'utilisateurs.
-   Nombre de brochures publiées.
-   Nombre de vidéos.
-   Nombre d'événements.
-   Nombre de téléchargements.
-   Dernières activités administratives.

### Gestion documentaire

L'administrateur pourra :

-   Ajouter un PDF.
-   Modifier son titre.
-   Choisir sa catégorie.
-   Définir sa langue.
-   Publier ou dépublier.
-   Archiver.
-   Supprimer avec confirmation.

### Gestion des horaires

-   Créer un nouveau calendrier.
-   Renseigner les horaires.
-   Définir la date de début.
-   Définir la date de fin.
-   Prévisualiser.
-   Publier.
-   Archiver l'ancien calendrier.

### Gestion des vidéos

-   Ajouter une vidéo ou un lien autorisé.
-   Ajouter une miniature.
-   Renseigner le titre.
-   Ajouter une description.
-   Choisir une catégorie.
-   Publier ou dépublier.

### Gestion des événements

-   Créer un événement.
-   Ajouter une affiche.
-   Renseigner la date et le lieu.
-   Modifier les informations.
-   Annuler ou terminer un événement.

### Gestion des comptes

-   Consulter les membres.
-   Créer un compte éditeur.
-   Modifier les rôles.
-   Suspendre un compte.
-   Consulter les journaux d'activité.

------------------------------------------------------------------------

# PARTIE V -- PLAN DE DÉVELOPPEMENT

## 15. Développement par phases

### Phase 1 -- Conception

-   Validation du cahier des charges.
-   Identité visuelle.
-   Maquettes Figma.
-   Diagrammes UML.
-   Modèle relationnel de données.
-   Définition des parcours utilisateurs.

### Phase 2 -- Initialisation technique

-   Création des dépôts GitHub.
-   Initialisation Expo.
-   Initialisation NestJS.
-   Installation MySQL.
-   Configuration TypeORM.
-   Configuration Docker.
-   Configuration de l'environnement de développement.

### Phase 3 -- Backend

-   Authentification.
-   Gestion des utilisateurs.
-   Rôles et permissions.
-   Gestion des brochures.
-   Gestion des horaires.
-   Gestion des vidéos.
-   Gestion des événements.
-   Gestion des annonces.

### Phase 4 -- Application mobile

-   Splash screen.
-   Onboarding.
-   Accueil.
-   Navigation.
-   Bibliothèque PDF.
-   Horaires de prières.
-   Vidéothèque.
-   Biographie.
-   Événements.
-   Notifications.
-   Profil.

### Phase 5 -- Back-office

-   Authentification administrative.
-   Tableau de bord.
-   Gestion des brochures.
-   Gestion des horaires.
-   Gestion des vidéos.
-   Gestion des événements.
-   Gestion des utilisateurs.
-   Publication des annonces.

### Phase 6 -- Fonctionnalités avancées

-   Internationalisation complète.
-   Mode hors connexion.
-   Favoris.
-   Notifications push.
-   Optimisation des performances.

### Phase 7 -- Tests

-   Tests unitaires.
-   Tests d'intégration.
-   Tests API avec Postman.
-   Tests sur appareils Android.
-   Tests iOS.
-   Tests de sécurité.
-   Tests RTL en arabe.
-   Tests de publication des contenus.

### Phase 8 -- Déploiement

-   Hébergement du backend.
-   Déploiement du back-office.
-   Configuration de la base de données.
-   Configuration du stockage.
-   Génération des versions Android et iOS.
-   Préparation des fiches de publication.
-   Publication après validation des responsables.

------------------------------------------------------------------------

# PARTIE VI -- LIVRABLES ET VALIDATION

## 16. Livrables attendus

1.  Code source de l'application mobile.
2.  Code source du backend.
3.  Code source du back-office.
4.  Base de données MySQL.
5.  Documentation technique.
6.  Documentation des API Swagger.
7.  Maquettes Figma.
8.  Documentation d'installation.
9.  Tests et rapports de validation.
10. Version Android prête à être distribuée.
11. Version iOS préparée pour publication.

## 17. Critères de validation

Le projet sera considéré comme fonctionnel lorsque :

-   Un visiteur peut consulter les brochures sans créer de compte.
-   Les PDF peuvent être ouverts et téléchargés.
-   Les horaires officiels peuvent être publiés et mis à jour.
-   Les utilisateurs peuvent consulter les vidéos.
-   Les événements sont consultables.
-   Les notifications fonctionnent.
-   L'interface française et arabe est opérationnelle.
-   Les administrateurs peuvent gérer les contenus.
-   Les éditeurs disposent uniquement de leurs permissions.
-   Les données personnelles sont protégées.
-   L'application fonctionne sur Android et iOS.

## 18. Évolutions futures

Les fonctionnalités suivantes pourront être étudiées après la première
version :

-   Ajout du wolof.
-   Diffusion de conférences en direct.
-   Podcasts audio.
-   Espace de questions et réponses.
-   Programme d'apprentissage religieux.
-   Recherche avancée dans les documents.
-   Calendrier islamique.
-   Espace de contributions et de dons, sous réserve de validation par
    les responsables.
-   Espace de gestion des membres du Dahira.

------------------------------------------------------------------------

# CONCLUSION

Daara Serigne Mor Diop ambitionne de devenir une plateforme numérique de
référence pour la conservation, la diffusion et la transmission des
enseignements et des activités du Dahira.

Le projet sera construit autour d'une architecture moderne, modulaire,
évolutive et sécurisée.

La priorité sera donnée à une première version stable, simple
d'utilisation et accessible, avant l'intégration progressive de
fonctionnalités avancées.

**Technologies principales : React Native, Expo, TypeScript, NestJS,
MySQL, TypeORM et React.**

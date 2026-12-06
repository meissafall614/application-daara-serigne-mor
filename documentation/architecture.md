# Architecture et décisions

Synthèse technique. Les documents de référence restent `cahier-des-charges.md` et `systeme-de-design.md`.

## Vue d'ensemble

```text
Mobile (Expo)      Back-office (React)
      \                 /
           HTTPS
             |
     API REST /api/v1 (NestJS)
             |
   MySQL 8 | Stockage médias | Notifications push
```

## Stack

- **Mobile** : React Native, Expo, TypeScript, Expo Router, TanStack Query, Zustand, React Hook Form, Zod, Expo Notifications, Expo SQLite
- **Backend** : NestJS, TypeORM, MySQL 8, JWT + Passport, Argon2, Swagger
- **Back-office** : React, TypeScript, Tailwind CSS, React Router, TanStack Query, Recharts
- **Outils** : Docker, Git/GitHub, Postman, GitHub Actions, Figma

## Règles clés

- Horaires de prières : saisis et publiés par l'administration, jamais calculés automatiquement ; période de validité (début / fin) pour ne pas afficher un ancien calendrier. Six horaires : Fajar, Sobha, Tisbar, Takoussane, Timis, Gué.
- Permissions toujours vérifiées côté serveur (guards NestJS).
- Un éditeur ne peut pas modifier les rôles ni les permissions des administrateurs.
- Contenus multilingues (fr, ar) structurés pour ajouter le wolof plus tard.
- Vidéos jamais téléchargées automatiquement ; PDF téléchargés explicitement pour le hors-ligne.

## Décisions à trancher

| Sujet | Constat | Choix retenu pour l'instant |
|---|---|---|
| Navigation mobile | Le design system indique Accueil / Bibliothèque / Activités / Profil ; les maquettes montrent Accueil / Bibliothèque / Vidéos / Profil (et Favoris sur la seconde planche) | Suivre le design system, à confirmer |
| « Cinq prières » | Le cahier des charges liste six horaires | Six horaires implémentés |

## Modèle de données (tables)

users, roles, permissions, role_permissions, categories, brochures, prayer_schedules, prayer_times,
videos, biography_sections, events, announcements, notifications, favorites, user_preferences, media_files.

## Permissions et hiérarchie

- Permissions de la forme `ressource:action` (34 au total), associées aux rôles par `role_permissions`.
- Routes protégées par `@RequirePermissions(...)` (toutes les permissions listées sont exigées).
- Les routes sans `@Public()` exigent une connexion ; sans `@RequirePermissions`, aucun droit particulier.
- L'administrateur possède toujours toutes les permissions : son rôle n'est modifiable par aucune route.
- Hiérarchie member < editor < admin : un non-administrateur ne gère que des rôles strictement inférieurs au sien, ne peut pas accorder une permission qu'il ne détient pas, et ne peut pas modifier son propre rôle.
- Le dernier administrateur actif ne peut être ni rétrogradé ni suspendu.

## Fichiers et publication

- Les fichiers sont stockés hors base (dossier `UPLOADS_DIR`), clés `AAAA/MM/uuid.ext`, métadonnées dans `media_files`.
- Type détecté par octets magiques (PDF, JPEG, PNG, WebP) ; PDF ≤ 25 Mo, image ≤ 5 Mo ; SVG refusé.
- Un fichier est public si et seulement si une brochure publiée l'utilise ; sinon il est privé.
- URLs publiques : `GET /files/:id` (lecture), `GET /brochures/:id/download` (téléchargement + compteur).
- Workflow : draft → pending_review → published → archived. Soumettre : `*:update` ; publier ou dépublier : `*:publish` ; archiver : `*:delete`. Un contenu publié ou archivé ne se modifie qu'avec `*:publish`.
- Recherche de brochures par `LIKE` sur le titre (le catalogue reste petit) plutôt que FULLTEXT.

## Horaires de prières

- Un calendrier = une période (début, fin) + six horaires fixes (Fajar, Sobha, Tisbar, Takoussane, Timis, Gué), saisis à la main, jamais calculés.
- Les six horaires sont obligatoires et doivent suivre l'ordre chronologique de la journée.
- `GET /prayer-schedules/current` : calendrier publié dont la période contient la date du jour (fuseau `APP_TIMEZONE`, Africa/Dakar) ; 404 sinon.
- `GET /prayer-schedules?scope=all|past|upcoming` : historique des calendriers publiés.
- Deux calendriers publiés ne peuvent pas se chevaucher (409). Le compte à rebours « prochaine prière » est calculé par l'application mobile à partir des horaires.

## Vidéos et biographie

- Téléversements via un dossier temporaire (jamais en mémoire) : PDF ≤ 25 Mo, image ≤ 5 Mo, vidéo MP4/WebM ≤ 200 Mo. Type détecté par octets magiques.
- `GET /files/:id` prend en charge l'en-tête Range (206, 416) : lecture vidéo progressive et reprise.
- Vidéo = fichier hébergé (`source=upload`) ou lien externe (`source=external`) limité à YouTube, Vimeo et Facebook en https. L'API calcule `embedUrl` et la miniature YouTube.
- Visibilité des fichiers : un fichier est public si et seulement si un contenu publié le référence (`media/media-usage.ts`). Tout nouveau contenu avec image doit y ajouter sa colonne.
- L'éditeur publie lui-même les vidéos (`video:publish`), mais pas la biographie : les textes historiques et religieux passent par une validation. Réordonner la biographie exige `biography:publish`.
- Biographie : titres et textes en JSON `{fr, ar, wo}`, texte brut ou Markdown (pas de HTML), colonne `deleted_at` ajoutée aux sections (suppression logique).

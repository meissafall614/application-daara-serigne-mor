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

## Événements, annonces et tâches planifiées

- Un événement a deux statuts : `status` (publication, workflow habituel) et `eventStatus` (temporel : upcoming, ongoing, finished, cancelled).
- `eventStatus` est calculé d'après `starts_at` / `ends_at` (UTC) : à chaque modification de dates, et chaque minute par `EventStatusScheduler` (aussi au démarrage). Sans `ends_at`, durée supposée de 3 heures. Seule l'annulation est manuelle (`PATCH /events/:id/cancellation`, droit de publier requis, événement publié uniquement).
- Les dates sont envoyées avec un fuseau explicite (ISO 8601 avec Z ou ±hh:mm).
- Annonces : épinglées en tête, `expires_at` facultatif évalué à chaque lecture (aucune tâche). Épingler exige `announcement:publish`.
- Nettoyage quotidien (03:30 fichiers, 03:45 jetons, Africa/Dakar), délai de grâce `MAINTENANCE_ORPHAN_GRACE_HOURS` (24 h) : enregistrements de fichiers sans contenu, fichiers disque sans enregistrement (noms générés uniquement), fichiers temporaires > 2 h, jetons de rafraîchissement expirés. Lancement manuel : `npm run maintenance`.
- Un nouveau contenu qui référence un fichier doit ajouter sa colonne dans `media/media-usage.ts` (PUBLISHED_USAGES si le contenu est publiable), sinon son fichier serait supprimé comme orphelin.
- Une seule instance du serveur est supposée : plusieurs instances exécuteraient les tâches en double (sans danger ici, les opérations sont idempotentes).

## Favoris, historique, notifications, audit

- Favoris et historique renvoient le contenu dans le format public ; un contenu dépublié reste listé avec `available: false`.
- Notifications : une ligne dans `notifications` = boîte de réception + base du push. Audiences : all (appareils anonymes compris), members, role, user. Texte localisé par appareil (fr, ar, repli fr).
- Envoi automatique par événement interne (`content.published`, `content.event-cancelled`) émis par les services de contenu ; dédoublonné sur 24 h ; `notify: false` pour publier sans notifier.
- Push : API Expo (`PUSH_ENABLED`, `EXPO_ACCESS_TOKEN`), lots de 100, jetons `DeviceNotRegistered` supprimés. Les préférences de l'utilisateur filtrent le push, pas la boîte de réception.
- Les appareils s'enregistrent à chaque lancement (`POST /devices`, authentification facultative). Un visiteur détache le jeton du compte précédent.
- Les rappels d'événements et de prières sont des notifications locales de l'application, pas des envois serveur.
- Journal d'activité : intercepteur global sur POST/PUT/PATCH/DELETE réussis avec auteur connu, noms de champs et valeurs sûres uniquement. `@SkipAudit()` exclut les actions personnelles. Les connexions échouées ne sont pas journalisées. Derrière un reverse proxy, activer `app.set('trust proxy', 1)` pour enregistrer la vraie adresse IP.
- Nettoyage : notifications > 180 jours, appareils inactifs > 270 jours (03:50).

## Application mobile : session et composants

- Jetons dans `expo-secure-store` (jamais `AsyncStorage`). Profil en cache pour démarrer sans réseau ; la validation se fait en arrière-plan.
- `apiFetch` : jeton ajouté s'il existe, renouvelé avant expiration (marge de 30 s) et rejoué une fois après un 401. Le rafraîchissement est **partagé** entre appels simultanés (le serveur révoque toutes les sessions si un ancien jeton de rafraîchissement est rejoué).
- Seul un refus du serveur (401/403) sur le rafraîchissement vide la session ; une panne réseau ne déconnecte jamais.
- Premier lancement : écran de bienvenue (`/welcome`) ; le choix « sans compte » est mémorisé. La redirection se fait dans `app/(tabs)/_layout.tsx`.
- Composants : `components/ui` (boutons, champs, en-têtes, états) et `components/cards` (BrochureCard, VideoCard, EventCard, PrayerCard). Tous gèrent le RTL (`start`/`end`, chevrons directionnels). `app/components-gallery.tsx` (développement uniquement) les présente et teste la session.
- Les URLs renvoyées par l'API sont relatives à sa racine : `mediaUrl()` les préfixe.

## Accueil, bibliothèque et lecture hors connexion (mobile)

- Accueil : chaque section a sa propre requête (clé `['home', …]`), son état de chargement et d'erreur ; une section vide est masquée. Tirer vers le bas rafraîchit toutes les clés `home`.
- Prochaine prière : `features/prayers/next-prayer.ts` (logique pure testée), heure de Dakar via `utils/dakar-time.ts`. Après la dernière prière, la suivante est celle de demain seulement si le calendrier couvre demain ; sinon rien n'est inventé.
- Bibliothèque : requête infinie (20 par page), recherche différée de 400 ms, catégories et langue passées au serveur.
- Téléchargements : PDF et couverture dans `Paths.document/brochures` (stockage permanent), métadonnées persistées dans AsyncStorage (`downloads.v1`) avec une copie de la brochure. Un document téléchargé est toujours lu depuis le téléphone ; le détail et le lecteur fonctionnent sans réseau.
- Lecteur : `react-native-pdf` (module natif, development build). Dans Expo Go, repli vers « ouvrir avec une autre application ».
- Partage : titre + lien public `/files/:id` du PDF.

## Horaires, vidéos, biographie, activités et rappels (mobile)

- Horaires : calendrier en vigueur, calendriers à venir (`scope=upcoming`) et historique paginé (`scope=past`). Prochaine prière calculée localement d'après les horaires officiels (jamais inventée).
- Vidéos hébergées : `expo-video` sur `/files/:id` (lecture par morceaux). YouTube/Vimeo : WebView verrouillée sur une page HTML locale (adresse d'intégration revérifiée côté application, origine https envoyée en Referer, navigation externe bloquée). Facebook : ouverture externe.
- Biographie : sections regroupées par type ; texte en Markdown limité (titres, gras, italique, listes, citations), sans HTML, sans liens ni images.
- Rappels d'événements : notifications locales (`expo-notifications`), un rappel par événement, délais 1 j / 3 h / 1 h / 30 min, persistés dans AsyncStorage (`event-reminders.v1`) et reprogrammés si la date de l'événement change.
- Toucher une notification (locale ou serveur) ouvre l'écran indiqué par `{screen, id}` (`features/notifications/routing.ts`), y compris à froid.
- Favoris : `useFavorites(type)` pour brochures, vidéos et événements.

## Profil, paramètres et notifications (mobile)

- Compte : `PATCH /auth/me` (nom), `POST /auth/change-password` (révoque toutes les sessions, renvoie de nouveaux jetons pour l'appareil courant), `POST /auth/delete-account` (membres uniquement, mot de passe exigé, suppression en cascade). Mauvais mot de passe = 403 (jamais 401, que le client interpréterait comme un jeton expiré).
- Appareil : `POST /devices` à chaque lancement, changement de compte ou de langue, une fois par semaine au maximum sinon (`push.registration.v1`). Silencieux tant que la permission n'est pas accordée ; invitation unique après l'écran de bienvenue (`push.prompted`). Déconnexion = réenregistrement anonyme.
- Les catégories de notifications ne sont réglables que pour un compte connecté (le serveur ne peut pas filtrer les appareils anonymes).
- Rappels de prières : notifications locales (`prayer-AAAA-MM-JJ-prière`), 7 jours, 40 maximum, reprogrammées à l'ouverture et au retour dans l'application d'après les calendriers publiés. Délai stocké sur l'appareil (`prayer-reminders.v1`) et envoyé au serveur sans être relu. Hors connexion, les rappels existants sont conservés.
- Boîte de réception : lecture optimiste (liste et compteur), compteur rafraîchi chaque minute, au retour dans l'application et à la réception d'une notification.
- Langue : `PATCH /me/preferences` au changement de langue (le serveur met à jour la langue des appareils du compte).

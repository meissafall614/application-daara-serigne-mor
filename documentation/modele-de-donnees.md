# Modèle de données MySQL 8

Conventions (étape 2). Les entités TypeORM et les migrations de l'étape 3 et suivantes suivent ce document.

## Conventions générales

- Clés primaires : `id INT UNSIGNED AUTO_INCREMENT`.
- Colonnes communes : `created_at`, `updated_at` (DATETIME). `deleted_at` (suppression logique) sur les contenus.
- Encodage : `utf8mb4_unicode_ci` (arabe compris).
- **Statut de publication** (`publication_status`) : `draft`, `pending_review`, `published`, `archived`. Un éditeur passe un contenu en `pending_review`, un administrateur le valide en `published`.
- **Textes multilingues** : colonnes `JSON` de la forme `{"fr": "...", "ar": "..."}`. Ajouter le wolof plus tard revient à ajouter la clé `wo`, sans migration. Utilisé pour catégories, biographie, événements et annonces.
- **Brochures et vidéos** : le contenu appartient à une langue (ex. Lakhdari français / arabe), donc `title` simple + colonne `language` (`fr`, `ar`, plus `wo` plus tard).
- Fichiers : jamais en base, seulement leurs métadonnées dans `media_files`.

## Schéma relationnel

```mermaid
erDiagram
  roles ||--o{ users : "possède"
  roles ||--o{ role_permissions : ""
  permissions ||--o{ role_permissions : ""
  users ||--o| user_preferences : ""
  users ||--o{ refresh_tokens : ""
  users ||--o{ device_tokens : ""
  users ||--o{ favorites : ""
  users ||--o{ view_history : ""
  users ||--o{ audit_logs : "agit"
  users ||--o{ notification_reads : ""
  categories ||--o{ brochures : "contient"
  categories ||--o{ videos : "classe"
  media_files ||--o{ brochures : "PDF / couverture"
  media_files ||--o{ videos : "fichier / miniature"
  media_files ||--o{ events : "affiche"
  prayer_schedules ||--|{ prayer_times : "contient"
  notifications ||--o{ notification_reads : ""
```

## Accès et utilisateurs

### roles
| Colonne | Type | Notes |
|---|---|---|
| id | INT UNSIGNED PK | |
| name | VARCHAR(30) UNIQUE | `member`, `editor`, `admin` (le visiteur n'a pas de compte) |
| description | VARCHAR(255) NULL | |

### permissions
| Colonne | Type | Notes |
|---|---|---|
| id | INT UNSIGNED PK | |
| code | VARCHAR(60) UNIQUE | format `ressource:action`, ex. `brochure:create`, `brochure:publish`, `user:manage`, `role:manage` |
| description | VARCHAR(255) NULL | |

### role_permissions
`role_id` FK, `permission_id` FK, PK composite (`role_id`, `permission_id`).
Règle métier (service) : un éditeur ne peut ni modifier les rôles ni les permissions d'un administrateur.

### users
| Colonne | Type | Notes |
|---|---|---|
| id | INT UNSIGNED PK | |
| full_name | VARCHAR(120) | |
| email | VARCHAR(190) UNIQUE | |
| password_hash | VARCHAR(255) | Argon2 |
| role_id | INT UNSIGNED FK roles | défaut : `member` |
| avatar_id | INT UNSIGNED FK media_files NULL | |
| status | ENUM('active','suspended','pending_deletion') | défaut `active` |
| email_verified_at | DATETIME NULL | |
| last_login_at | DATETIME NULL | |
| deletion_requested_at | DATETIME NULL | demande de suppression du compte |
| created_at, updated_at | DATETIME | |

### user_preferences
| Colonne | Type | Notes |
|---|---|---|
| user_id | INT UNSIGNED PK, FK users | 1 ligne par utilisateur |
| language | ENUM('fr','ar') | défaut `fr` |
| notify_prayers | BOOLEAN | défaut true |
| prayer_reminder_minutes | SMALLINT UNSIGNED | délai avant la prière, défaut 10 |
| notify_brochures, notify_videos, notify_events, notify_announcements | BOOLEAN | défaut true |

### refresh_tokens
`id`, `user_id` FK, `token_hash` VARCHAR(255), `expires_at`, `revoked_at` NULL, `created_at`. Permet le renouvellement et la déconnexion sécurisés (le jeton n'est jamais stocké en clair).

## Contenus

### media_files
| Colonne | Type | Notes |
|---|---|---|
| id | INT UNSIGNED PK | |
| storage_key | VARCHAR(255) UNIQUE | chemin ou clé dans le stockage |
| original_name | VARCHAR(255) | |
| mime_type | VARCHAR(100) | contrôlé à l'upload |
| size_bytes | BIGINT UNSIGNED | contrôlé à l'upload |
| kind | ENUM('pdf','image','video') | |
| visibility | ENUM('public','private') | règles d'accès distinctes |
| uploaded_by | INT UNSIGNED FK users NULL | |
| created_at | DATETIME | |

### categories
| Colonne | Type | Notes |
|---|---|---|
| id | INT UNSIGNED PK | |
| type | ENUM('brochure','video') | |
| slug | VARCHAR(100) | unique avec `type` |
| name | JSON | `{"fr","ar"}` |
| sort_order | SMALLINT | |
| is_active | BOOLEAN | |

Données initiales brochures : les 15 catégories du cahier des charges. Vidéos : Enseignements, Conférences, Conseils spirituels, Rappels religieux, Archives, Événements du Dahira.

### brochures
| Colonne | Type | Notes |
|---|---|---|
| id | INT UNSIGNED PK | |
| title | VARCHAR(255) | |
| description | TEXT NULL | |
| category_id | FK categories | |
| language | ENUM('fr','ar') | |
| file_id | FK media_files | le PDF |
| cover_id | FK media_files NULL | couverture |
| page_count | SMALLINT UNSIGNED NULL | |
| status | publication_status | |
| published_at | DATETIME NULL | date de publication affichée |
| download_count | INT UNSIGNED | statistique du tableau de bord |
| created_by | FK users | |
| created_at, updated_at, deleted_at | DATETIME | |

Index : (`status`, `published_at`), (`category_id`), FULLTEXT (`title`).

### videos
| Colonne | Type | Notes |
|---|---|---|
| id | INT UNSIGNED PK | |
| title | VARCHAR(255) | |
| description | TEXT NULL | |
| category_id | FK categories | |
| language | ENUM('fr','ar','wo') | |
| source | ENUM('upload','external') | fichier hébergé ou lien autorisé |
| file_id | FK media_files NULL | si `upload` |
| external_url | VARCHAR(500) NULL | si `external` |
| thumbnail_id | FK media_files NULL | |
| duration_seconds | INT UNSIGNED NULL | |
| status, published_at, created_by, created_at, updated_at, deleted_at | comme brochures | |

### biography_sections
| Colonne | Type | Notes |
|---|---|---|
| id | INT UNSIGNED PK | |
| section_type | ENUM('presentation','biography','journey','teachings','timeline','gallery','testimony') | |
| title | JSON | `{"fr","ar"}` |
| body | JSON | `{"fr","ar"}`, texte riche |
| image_id | FK media_files NULL | |
| year | SMALLINT NULL | pour la chronologie |
| sort_order | SMALLINT | |
| status | publication_status | validation par les responsables avant publication |
| created_by, created_at, updated_at | | |

### events
| Colonne | Type | Notes |
|---|---|---|
| id | INT UNSIGNED PK | |
| type | ENUM('gamou','yobbelou','conference','meeting','ceremony','religious_day') | |
| title | JSON | `{"fr","ar"}` |
| description | JSON NULL | |
| poster_id | FK media_files NULL | |
| starts_at | DATETIME | |
| ends_at | DATETIME NULL | |
| location_name | VARCHAR(190) | |
| latitude, longitude | DECIMAL(9,6) NULL | facultatifs |
| event_status | ENUM('upcoming','ongoing','finished','cancelled') | mis à jour par une tâche planifiée ; `cancelled` posé manuellement |
| status | publication_status | |
| created_by, created_at, updated_at, deleted_at | | |

### announcements
`id`, `title` JSON, `body` JSON, `is_pinned` BOOLEAN, `status` publication_status, `published_at`, `expires_at` NULL, `created_by`, timestamps, `deleted_at`.

## Horaires de prières

### prayer_schedules
| Colonne | Type | Notes |
|---|---|---|
| id | INT UNSIGNED PK | |
| title | VARCHAR(150) | ex. « Du 04/12/2026 au 10/12/2026 » |
| start_date | DATE | début de validité |
| end_date | DATE | fin de validité (≥ start_date) |
| status | publication_status | |
| published_at | DATETIME NULL | |
| created_by | FK users | |
| created_at, updated_at | | |

Règles : deux calendriers `published` ne peuvent pas se chevaucher (contrôlé dans le service). Le calendrier courant = celui dont la période contient la date du jour. Un calendrier publié dont la période est terminée reste consultable dans l'historique ; un archivage explicite le retire de l'application. Publier un calendrier qui chevauche un autre calendrier publié est refusé (409). Rien n'est calculé automatiquement.

### prayer_times
| Colonne | Type | Notes |
|---|---|---|
| id | INT UNSIGNED PK | |
| schedule_id | FK prayer_schedules ON DELETE CASCADE | |
| prayer | ENUM('fajar','sobha','tisbar','takoussane','timis','gue') | six horaires |
| time | TIME | |

Contrainte UNIQUE (`schedule_id`, `prayer`).

## Interactions utilisateur

### favorites
`id`, `user_id` FK, `target_type` ENUM('brochure','video','event'), `target_id` INT UNSIGNED, `created_at`. UNIQUE (`user_id`, `target_type`, `target_id`). La cible est polymorphe : l'existence est vérifiée dans le service, sans clé étrangère.

### view_history
`id`, `user_id` FK, `target_type` ENUM('brochure','video'), `target_id`, `viewed_at`. Alimente « Mon historique » du profil.

## Notifications

### notifications
| Colonne | Type | Notes |
|---|---|---|
| id | INT UNSIGNED PK | |
| type | ENUM('brochure','prayer_schedule','video','event','announcement','event_update') | sert aux préférences |
| title | JSON | `{"fr","ar"}` |
| body | JSON | |
| audience | ENUM('all','members','role','user') | |
| target_role_id | FK roles NULL | si `role` |
| target_user_id | FK users NULL | si `user` |
| payload | JSON NULL | lien profond (ex. `{"brochureId": 3}`) |
| sent_at | DATETIME NULL | |
| created_by | FK users NULL | |
| created_at | DATETIME | |

### notification_reads
`notification_id` FK, `user_id` FK, `read_at`, PK composite. Gère `PATCH /notifications/:id/read` pour les notifications diffusées à tous.

### device_tokens
`id`, `user_id` FK NULL (visiteur possible), `expo_push_token` VARCHAR(255) UNIQUE, `platform` ENUM('android','ios'), `language` ENUM('fr','ar'), `last_seen_at`, `created_at`. Les visiteurs sans compte peuvent recevoir les notifications publiques.

## Administration

### audit_logs
`id`, `user_id` FK NULL, `action` VARCHAR(60) (ex. `brochure.publish`), `entity_type` VARCHAR(60), `entity_id` INT UNSIGNED NULL, `metadata` JSON NULL, `ip_address` VARCHAR(45) NULL, `created_at`. Alimente le journal d'activité du back-office.

## Ajouts par rapport au cahier des charges

Le cahier liste 16 tables. Cinq s'y ajoutent pour couvrir des fonctionnalités qu'il demande sans les modéliser : `refresh_tokens` (renouvellement et déconnexion JWT), `device_tokens` (notifications push), `notification_reads` (état lu), `audit_logs` (journalisation des actions admin) et `view_history` (historique du profil). Soit 21 tables au total.

## Données initiales (seeders)

- Rôles `member`, `editor`, `admin` et leurs permissions.
- Catégories de brochures (15) et de vidéos (6).
- Un compte administrateur initial, créé par script à partir de variables d'environnement.

## Ajustements de l'étape 11

- `view_history` : une ligne par contenu consulté (index unique), la date `viewed_at` est mise à jour ; 200 entrées maximum par utilisateur.
- `notifications` : colonnes ajoutées `push_recipients`, `push_failures` (résultat de l'envoi) et `sent_at` (renseignée une fois le push envoyé).
- `user_preferences` : `prayer_reminder_minutes = 0` signifie « aucun rappel » ; les rappels sont programmés localement par l'application.

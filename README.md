# Daara Serigne Mor Diop

Application mobile (Android / iOS) et back-office web pour centraliser les brochures,
horaires de prières, vidéos, biographie et événements du Dahira.

## Structure

| Dossier | Contenu | Stack |
|---|---|---|
| `mobile/` | Application visiteurs et membres | React Native, Expo, TypeScript |
| `backend/` | API REST `/api/v1` | NestJS, TypeORM, MySQL 8 |
| `admin/` | Back-office administrateurs et éditeurs | React, TypeScript, Tailwind |
| `documentation/` | Cahier des charges, design system, architecture, maquettes, plan d'avancement | Markdown |

## Démarrage local

```bash
cp .env.example .env     # puis adapter les mots de passe
docker compose up -d     # MySQL (3306) + phpMyAdmin (8080)
```

## Documentation

- [Cahier des charges](documentation/cahier-des-charges.md)
- [Système de design et plan de réalisation](documentation/systeme-de-design.md)
- [Architecture et décisions](documentation/architecture.md)
- [Modèle de données MySQL](documentation/modele-de-donnees.md)
- [Plan d'avancement par étapes](documentation/plan-etapes.md)
- Maquettes : `documentation/maquettes/`

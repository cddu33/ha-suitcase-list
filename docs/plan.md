# Suitcase List : fonctionnement et suite prévue

Pour installer et utiliser l'intégration, voir le [README](../README.md). Ce document explique comment elle est faite.

## Vue d'ensemble

```
 Navigateur ou app Compagnon              Home Assistant
┌──────────────────────────┐        ┌──────────────────────────────┐
│ frontend/ (TypeScript)   │ Web-   │ custom_components/           │
│  écrans                  │ Socket │   suitcase_list              │
│  copie des lignes        │◄──────►│  lignes, droits, photos      │
│  changements en attente  │        │  rappels, capteurs           │
└──────────────────────────┘        └──────────────────────────────┘
```

Une intégration, et non une application Home Assistant (add-on) : la connexion, les droits, les rappels et les automatisations sont alors directs.

| Fichier Python | Rôle |
|---|---|
| `lists.py`, `access.py` | Les listes, et qui peut les ouvrir |
| `store.py`, `schema.py` | Les lignes d'une liste, et ce qui est accepté |
| `photos.py` | Les photos, dans un dossier privé |
| `reminders.py` | Les notifications envoyées aux téléphones |
| `websocket_api.py`, `export.py` | Ce que la page peut demander |
| `sensor.py`, `diagnostics.py` | Les capteurs, et le fichier à joindre à un signalement |

| Dossier de `frontend/src` | Rôle |
|---|---|
| `data` | Copie des lignes, changements en attente, calculs |
| `transfer` | Lecture d'une liste écrite ou d'un fichier exporté |
| `ui` | Écrans ; `ui/kit` contient les composants, `ui/i18n` les textes |

## Règles à garder

**Données.** Un fichier JSON par liste, dans `.storage/`, compris dans la sauvegarde de Home Assistant. Une version déjà publiée doit toujours pouvoir être mise à jour sans rien perdre.

**Conflits.** La version la plus récente d'une ligne gagne (`updatedAt`, puis `deviceId`). Une suppression laisse une marque, sans les textes. Un envoi est accepté en entier ou pas du tout.

**Hors ligne.** La page garde les changements dans le navigateur et les envoie au retour de Home Assistant. Elle relit tout à chaque démarrage du serveur, qui a pu être restauré.

**Photos.** Elles sont dans le dossier privé `suitcase_list/`, et la page les demande par une commande qui vérifie les droits. Jamais dans la bibliothèque d'images de Home Assistant : ses images se lisent sans connexion avec leur adresse, et elle n'est pas prévue pour les autres intégrations. Les métadonnées, dont la position GPS, sont refusées.

**Droits.** Le serveur les vérifie à chaque commande. Il répond la même chose pour une liste interdite et pour une liste qui n'existe pas.

**Rappels « s'il reste des affaires à ranger ».** Ils se reconnaissent à leur identifiant, un UUID de version 8. Chaque liste en reçoit un, une seule fois.

**Fichiers exportés.** Le format `valise-tracker-export`, version 1, garde son nom. Les identifiants sont conservés : importer deux fois le même fichier ne crée pas de doublon.

**Composants de Home Assistant.** Ils ne sont pas garantis d'une version à l'autre. La page passe toujours par `ui/kit`, qui a un remplaçant simple pour chacun.

**Cache.** Les navigateurs gardent les fichiers de la page un mois. Leur adresse contient donc une empreinte, écrite dans `build.json` par `npm run build`.

## À venir

- **Liste de tâches** « À ranger » : cocher une ligne range les pièces restantes dans la valise prévue. Sans valise prévue, l'action est refusée avec une explication.

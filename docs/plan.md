# Plan : intégration « Valises » pour Home Assistant

- **Statut** : proposition, à valider avant d'écrire le code
- **Date** : 24/12/2026
- **Vérifié avec** : Home Assistant 2026.12.3, Flutter 3.50.4, valise-tracker 1.1.0 (branche `dev`)

## But

Ouvrir « Valises » depuis le menu de Home Assistant (HA), dans un navigateur ou dans l'app Compagnon, avec les écrans de l'application valise-tracker. Les données restent sur le serveur HA, sans Firebase et sans compte de plus.

## Décision

Une **intégration** (`custom_components/valise_tracker`), pas une application HA (add-on) : la connexion, les rappels et les automatisations sont alors directs.

**On garde les écrans Flutter et leur base locale. HA remplace Firebase** comme lieu de partage.

```
 App Compagnon ou navigateur                  Home Assistant
┌───────────────────────────────┐        ┌──────────────────────────────┐
│ Panneau « Valises »           │        │ custom_components/           │
│  └ iframe : app Flutter web   │        │   valise_tracker             │
│     écrans, règles, import    │ Web-   │  - lignes partagées (JSON)   │
│     base SQLite de la page    │ Socket │  - photos du coffre          │
│     HaTransport ◄─────────────┼────────┼► - commandes et abonnement   │
└───────────────────────────────┘        │  - entités, liste, rappels   │
                                         └──────────────────────────────┘
```

L'application passe déjà par une interface, `SyncTransport`, prévue pour remplacer Firebase « sans toucher au reste ». On écrit donc :

- côté Dart, `HaTransport`, qui parle à HA ;
- côté Python, un petit serveur qui garde les lignes, compare leurs versions et prévient les autres écrans.

Rangement, recherche, catalogue, import et calculs ne sont pas réécrits. Plus tard, l'app Android pourra utiliser le même `HaTransport` et rester utilisable sans réseau.

| Autre option | Raison du refus |
|---|---|
| Réécrire les écrans en page web | Le plus gros du travail, pour refaire l'existant. Reste le repli si Flutter est trop lent dans Compagnon |
| Règles en Python, écrans Flutter sans base | Règles écrites deux fois, dépôts Dart à refaire |
| Application HA (add-on) | Rappels et automatisations à relier à HA, seconde base à gérer |

## Ce que l'essai a montré

Essai jetable du 24/12/2026, avec de fausses données, dans Chromium au format téléphone :

| Point | Résultat |
|---|---|
| Compilation web telle quelle | Échoue : deux fichiers utilisent SQLite natif (`storage_guard.dart`, `safety_backup.dart`) |
| Après adaptation de ces deux fichiers | Compile |
| Onglets Valises, Affaires, Personnes et Coffre, dans une iframe | S'affichent correctement, navigation comprise |
| Poids | Environ 7 Mo de code et 5,5 Mo de moteur graphique ; 1,7 et 2,1 Mo une fois compressés |

**Pas encore essayé** : la base SQLite dans la page, la saisie au clavier, l'ajout d'une photo, un vrai HA et l'app Compagnon sur un téléphone. C'est l'objet de l'étape 1.

## Dépôts

| Dépôt | Contenu |
|---|---|
| `valise-tracker` (privé) | Écrans, `lib/main_ha.dart`, `HaTransport`, compilation web |
| `ha-valise-tracker` (public) | Intégration Python, page compilée, tests, documentation |

**À savoir** : ce dépôt est public. La page compilée y sera téléchargeable par tous, même si son code source reste privé. HACS exige un dépôt public ; une copie manuelle du dossier fonctionne aussi avec un dépôt privé.

```
custom_components/valise_tracker/
  __init__.py        démarrage, arrêt
  manifest.json      une seule instance (single_config_entry)
  config_flow.py     ajout depuis l'interface de HA, sans YAML
  store.py           lignes, versions, compteurs
  websocket_api.py   commandes de la page
  photos.py          envoi et lecture des photos, avec connexion
  panel.py           entrée « Valises » du menu
  todo.py, sensor.py, services.yaml, reminders.py
  strings.json, translations/
  frontend/          page compilée et panneau
tests/
hacs.json
```

## Détails techniques

**Données.** Les mêmes lignes que le partage actuel : personnes, valises, affaires, rangement, photos, numéros, départ, rappels et objets des rappels. Elles sont dans un fichier JSON géré par HA (`Store`, avec version et migration), dans `.storage/`.

**Photos.** Dans un dossier `valise_tracker/` de la configuration, jamais dans `www/`, qui est lisible sans connexion. L'intégration refuse les fichiers trop lourds et retire aussi les métadonnées, dont la position GPS.

**Sauvegarde.** Les deux emplacements font partie de la configuration, et les exclusions de la sauvegarde de HA ne les concernent pas. À confirmer par une vraie restauration.

**Conflits.** Même règle qu'aujourd'hui : la version la plus récente gagne (`updatedAt`, puis `deviceId`), et les suppressions laissent une marque. Une modification faite par HA (case cochée dans une liste) suit la même règle.

**Commandes WebSocket.**

| Commande | Rôle |
|---|---|
| `valise_tracker/info` | Versions de l'intégration et du protocole, heure du serveur |
| `valise_tracker/fetch` | Lignes changées depuis un numéro de révision |
| `valise_tracker/push` | Écrire un lot, tout ou rien ; renvoie les lignes refusées car plus anciennes |
| `valise_tracker/subscribe` | Être prévenu à chaque changement |

Le serveur valide chaque ligne (champs, longueurs, quantités). La création d'espace, l'invitation et le retrait d'un membre n'ont plus de sens dans HA : `SyncTransport` devra être séparé en deux, « lignes et images » d'un côté, « espace et membres » de l'autre.

**Connexion.** Le panneau, servi par HA, reçoit la connexion déjà ouverte et la prête à l'iframe de même origine. La page ne voit ni mot de passe ni jeton durable. Tout utilisateur connecté à HA voit et modifie les valises ; une option pourra réserver le panneau aux administrateurs.

**Cache.** HA demande au navigateur de garder les fichiers statiques un mois. L'adresse de la page contiendra donc la version, sinon les mises à jour resteraient invisibles. Les fichiers seront aussi livrés compressés.

**Masqué dans HA.** Code PIN, partage par QR code, vérification en arrière-plan et notifications Android : HA s'en charge. Ces modules ne doivent pas être démarrés par `main_ha.dart`.

## Étapes

Chaque étape donne quelque chose d'utilisable et se valide avant la suivante.

### 1. Essai réel : « est-ce agréable dans Compagnon ? »

- Intégration minimale : ajout depuis l'interface, menu, stockage, commandes WebSocket.
- `main_ha.dart`, base SQLite dans la page, `HaTransport` pour les valises, affaires, personnes et rangement.
- **Validé si**, sur deux téléphones avec Compagnon : une case cochée sur l'un apparaît sur l'autre en moins de 2 secondes ; le clavier, le retour Android et le défilement se comportent bien ; la page s'ouvre en moins de 5 secondes après la première fois ; un changement fait juste avant de fermer la page n'est pas perdu.
- **Sinon** : réécrire la page en web classique. Le côté Python reste valable.

### 2. Usage complet des listes

- Catalogue, recherche, import de liste collée, langues, thème clair et sombre.
- Coupure de réseau : la page le signale et envoie les changements au retour.
- Tests, validation HACS et `hassfest`, installation documentée.

### 3. Coffre

- Dessin, numéros, coffre de toit, photo depuis l'appareil ou la galerie.

### 4. Reprise des listes existantes

- Export dans l'app Android (un fichier avec les lignes et les photos), import dans HA avec aperçu.
- Importer deux fois le même fichier ne crée pas de doublon : les identifiants sont conservés.

### 5. Les plus de HA

- **Liste de tâches** « À ranger » ; cocher une ligne range les pièces restantes dans la valise prévue. Sans valise prévue, l'action est refusée avec une explication.
- **Capteurs** : pièces restantes, progression, date du départ.
- **Rappels** envoyés par Compagnon, avec « Fait » et « Dans 15 min », qui agissent sans ouvrir la page.
- **Actions** pour les automatisations, avec un exemple : « départ demain, il reste 4 affaires ».

### 6. Hors réseau, si besoin

- L'app Android se connecte à HA à la place de Firebase, et reste utilisable sans réseau.

## Risques

| Risque | Réponse |
|---|---|
| Lenteur ou défaut d'affichage dans Compagnon | Étape 1 dédiée, repli prévu |
| HA inaccessible hors de la maison | Accès à distance nécessaire, ou étape 6 |
| Page fermée avant l'envoi d'un changement | File d'envoi gardée dans le navigateur, indicateur « non envoyé » |
| HA retire un panneau resté longtemps en arrière-plan | La page doit se rouvrir au même endroit sans perte |
| Page et intégration de versions différentes | Numéro de protocole contrôlé à l'ouverture |
| Mise à jour de HA qui casse l'intégration | Tests automatiques sur la version actuelle et la bêta |

## À régler avant l'étape 1

1. **Pousser le travail local de valise-tracker.** L'« essai 7 » (affaires sans valise, effacement) et ce qui le précède ne sont pas sur GitHub, où `dev` s'arrête à la version 1.1.0. Le format des lignes doit partir de la dernière version.
2. **Accepter que la page compilée soit publique**, ou rendre ce dépôt privé et installer par copie.
3. **Vérifier l'accès à HA en 4G** avec Compagnon. Cela ne bloque pas l'essai, mais décide de l'intérêt de l'étape 6.

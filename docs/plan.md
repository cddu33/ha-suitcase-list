# Plan : intégration « Suitcase List » pour Home Assistant

- **Statut** : validé ; étape 1 validée sur téléphone le 24/12/2026 ; étapes 4 et 5 écrites, sauf la liste de tâches ; photo de l'étape 3 écrite dans la version 0.4.0 ; page réécrite pour Home Assistant dans la version 0.5.0
- **Date** : 24/12/2026
- **Vérifié avec** : Home Assistant 2026.12.3, Flutter 3.50.4, valise-tracker 1.3.0 (branche `dev`)

## Depuis la version 0.5.0

La page n'est plus l'application Flutter dans une iframe. Elle est réécrite en TypeScript et Lit, avec les composants de Home Assistant, dans `frontend/` de ce dépôt : son code est donc public. Les données, les commandes et le format des fichiers n'ont pas changé.

| | 0.4.0 | 0.5.0 |
|---|---|---|
| Fichiers installés | 31 Mo | 0,6 Mo |
| Téléchargé à l'ouverture | 13,5 Mo | 0,4 Mo |

Les composants de Home Assistant ne sont pas une interface garantie : si l'un d'eux disparaît, une version simple le remplace. Dans la page, les changements en attente sont gardés par le navigateur, sans base SQLite.

La suite décrit le projet d'origine, avec Flutter. Le côté Python reste valable.

## But

Ouvrir « Valises » depuis le menu de Home Assistant (HA), dans un navigateur ou dans l'app Compagnon, avec les écrans de l'application valise-tracker. Les données restent sur le serveur HA, sans Firebase et sans compte de plus.

## Décision

Une **intégration** (`custom_components/suitcase_list`), pas une application HA (add-on) : la connexion, les rappels et les automatisations sont alors directs.

**On garde les écrans Flutter et leur base locale. HA remplace Firebase** comme lieu de partage.

```
 App Compagnon ou navigateur                  Home Assistant
┌───────────────────────────────┐        ┌──────────────────────────────┐
│ Panneau « Valises »           │        │ custom_components/           │
│  └ iframe : app Flutter web   │        │   suitcase_list              │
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

Ces points ont ensuite été repris avec le vrai code, voir l'étape 1.

## Dépôts

| Dépôt | Contenu |
|---|---|
| `valise-tracker` (privé) | Écrans, `lib/main_ha.dart`, `HaTransport`, compilation web |
| `ha-suitcase-list` (public) | Intégration Python, page compilée, tests, documentation |

**À savoir** : ce dépôt est public. La page compilée y sera téléchargeable par tous, même si son code source reste privé. HACS exige un dépôt public ; une copie manuelle du dossier fonctionne aussi avec un dépôt privé.

```
custom_components/suitcase_list/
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

**Photos.** Dans la bibliothèque de Home Assistant (`image_upload`, visible dans Médias). Celle-ci est ouverte à tous les utilisateurs, et ses images se lisent sans connexion avec leur adresse : la photo d'une liste à accès limité reste donc dans un dossier privé, `suitcase_list/`. L'intégration refuse les fichiers trop lourds et retire aussi les métadonnées, dont la position GPS.

**Sauvegarde.** Les deux emplacements font partie de la configuration, et les exclusions de la sauvegarde de HA ne les concernent pas. À confirmer par une vraie restauration.

**Conflits.** Même règle qu'aujourd'hui : la version la plus récente gagne (`updatedAt`, puis `deviceId`), et les suppressions laissent une marque. Une modification faite par HA (case cochée dans une liste) suit la même règle.

**Commandes WebSocket.**

| Commande | Rôle |
|---|---|
| `suitcase_list/info` | Versions de l'intégration et du protocole, identité des données, heure du serveur, compteurs de changements |
| `suitcase_list/fetch` | Lignes reçues depuis une date du serveur, toujours croissante |
| `suitcase_list/push` | Écrire un lot, tout ou rien ; renvoie la version gardée quand elle est plus récente |
| `suitcase_list/subscribe` | Être prévenu à chaque changement |

Le serveur valide chaque ligne (champs, longueurs, quantités). La création d'espace, l'invitation et le retrait d'un membre n'ont plus de sens dans HA : `HaTransport` les refuse.

**Copie dans la page.** La base du navigateur est une copie, propre à chaque utilisateur, où les changements attendent leur envoi. Elle est relue en entier à chaque ouverture et à chaque démarrage de HA, qui a pu être restauré.

**Connexion.** Le panneau, servi par HA, reçoit la connexion déjà ouverte et la prête à l'iframe de même origine. La page ne voit ni mot de passe ni jeton durable. Tout utilisateur connecté à HA voit et modifie les valises ; une option gère les droits par utilisateur : modifier, seulement lire, ou aucun accès.

**Cache.** HA demande au navigateur de garder les fichiers statiques un mois. L'adresse de la page contiendra donc la version, sinon les mises à jour resteraient invisibles. Les fichiers seront aussi livrés compressés.

**Masqué dans HA.** Code PIN, partage par QR code, vérification en arrière-plan et notifications Android : HA s'en charge. Ces modules ne doivent pas être démarrés par `main_ha.dart`.

## Étapes

Chaque étape donne quelque chose d'utilisable et se valide avant la suivante.

### 1. Essai réel : « est-ce agréable dans Compagnon ? »

- Intégration minimale : ajout depuis l'interface, menu, stockage, commandes WebSocket.
- `main_ha.dart`, base SQLite dans la page, `HaTransport` pour les valises, affaires, personnes et rangement.
- **Validé si**, sur deux téléphones avec Compagnon : une case cochée sur l'un apparaît sur l'autre en moins de 2 secondes ; le clavier, le retour Android et le défilement se comportent bien ; la page s'ouvre en moins de 5 secondes après la première fois ; un changement fait juste avant de fermer la page n'est pas perdu.
- **Sinon** : réécrire la page en web classique. Le côté Python reste valable.

**Résultats du 24/12/2026**, avec un vrai HA 2026.12.3 et deux navigateurs Chromium au format téléphone, sur la même machine :

| Critère | Résultat |
|---|---|
| Une case cochée apparaît sur l'autre | En 0,8 à 1,4 s |
| Ouverture de la page | 2,5 à 5 s |
| Changement, puis page fermée | Gardé si elle se ferme 60 ms après l'appui ou plus tard ; perdu si c'est au même instant |
| HA arrêté pendant un changement | Signalé, puis envoyé au retour |
| Bouton retour, saisie de texte, menu de HA | Fonctionnent |
| Accès en `http://`, navigateur sans `SharedWorker` | Fonctionnent |

**Validée ensuite dans Compagnon**, sur un vrai téléphone en 4G. Une correction a été nécessaire : les marges des barres du téléphone étaient comptées deux fois.

### 2. Usage complet des listes

- Catalogue, recherche, import de liste collée, langues, thème clair et sombre.
- Coupure de réseau : la page le signale et envoie les changements au retour.
- Tests, validation HACS et `hassfest`, installation documentée.

### 3. Coffre

- Dessin, numéros, coffre de toit, photo depuis l'appareil ou la galerie.

### 4. Reprise des listes existantes

- **Écrit** : la page lit le fichier de l'app Android 1.4.0 après un aperçu, et HA exporte dans le même format. Les photos suivent dans la version 0.4.0. Le réglage ne parle plus du téléphone.
- Importer deux fois le même fichier ne crée pas de doublon : les identifiants sont conservés.

### 5. Les plus de HA

- **Liste de tâches** « À ranger » ; cocher une ligne range les pièces restantes dans la valise prévue. Sans valise prévue, l'action est refusée avec une explication.
- **Écrit** : options (téléphones à prévenir, nom dans le menu, droits par utilisateur).
- **Capteurs** (écrits) : pièces restantes, progression, date du départ.
- **Rappel « s'il reste des affaires à ranger »** (écrit) : HA vérifie la liste à l'heure dite. Un par liste dès le début, 30 minutes avant le départ. Il se reconnaît à son identifiant, un UUID de version 8 : aucun champ nouveau, donc rien à changer dans l'app Android.
- **Rappels** (validés sur un vrai téléphone) envoyés par Compagnon, avec « Fait » et « Dans 15 min », qui agissent sans ouvrir la page.
- Exemple d'automatisation avec les capteurs, dans le README.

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

## Réglé avant l'étape 1

- L'« essai 7 » de valise-tracker est sur GitHub : le format des lignes part de la version 1.3.0.
- La page compilée peut être publique.
- Compagnon accède à HA en 4G : l'étape 6 n'est pas urgente.

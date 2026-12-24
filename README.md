<img src="https://raw.githubusercontent.com/cddu33/ha-valise-tracker/main/custom_components/valise_tracker/brand/icon.png" width="128" alt="Logo de Valise Tracker : un coffre de voiture rempli de valises">

# Valises pour Home Assistant

**Qu'est-ce qui est dans quelle valise, et que reste-t-il à ranger ?** Préparez vos bagages à plusieurs, depuis le menu de Home Assistant. Tout le monde voit les mêmes listes, et elles restent sur votre serveur.

<p>
<img src="https://raw.githubusercontent.com/cddu33/ha-valise-tracker/main/docs/images/valises.png" width="200" alt="Les valises, avec ce qu'il reste à ranger">
<img src="https://raw.githubusercontent.com/cddu33/ha-valise-tracker/main/docs/images/affaires.png" width="200" alt="Les affaires, avec leur valise">
<img src="https://raw.githubusercontent.com/cddu33/ha-valise-tracker/main/docs/images/rappels.png" width="200" alt="Les rappels et la date du départ">
<img src="https://raw.githubusercontent.com/cddu33/ha-valise-tracker/main/docs/images/coffre.png" width="200" alt="Les valises numérotées dans le coffre">
</p>

## Ce que vous pouvez faire

- 🧳 **Ranger** : chaque objet a sa quantité, sa valise et sa personne. La page montre ce qui manque encore.
- 🔎 **Retrouver** : cherchez « Doudou », vous savez dans quel sac il est.
- 🚗 **Charger la voiture** : placez vos valises, numérotées, sur le dessin du coffre, de la voiture ou du coffre de toit.
- 🔔 **Être prévenu** : les rappels arrivent sur vos téléphones, par exemple « Remplir la glacière », 15 minutes avant le départ.
- 📋 **Coller une liste** déjà écrite ailleurs, au lieu de tout saisir.
- 👨‍👩‍👧 **Préparer à plusieurs** : un changement apparaît aussitôt sur les autres téléphones.
- 📶 **Continuer sans réseau** : la page déjà ouverte garde vos changements et les envoie au retour de la connexion.

La page s'utilise dans l'application Home Assistant du téléphone ou dans un navigateur. Aucun compte ni service extérieur.

> **Version d'essai (0.2.0).** La photo du coffre et la liste de tâches arriveront ensuite : voir [le plan](https://github.com/cddu33/ha-valise-tracker/blob/main/docs/plan.md).

<!-- ha-marketplace:exclude-start -->
## Installer

Il faut Home Assistant **2026.10** ou plus récent. Faites d'abord une sauvegarde.

1. Ajoutez ce dépôt dans le Marketplace de Home Assistant (dans HACS avant la version 2026.11), puis installez « Valises » :

   [![Ouvrir dans le Marketplace ou dans HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=cddu33&repository=ha-valise-tracker&category=integration)

2. Avec HACS, redémarrez Home Assistant. Avec le Marketplace, seulement s'il le demande.
3. Ajoutez l'intégration :

   [![Ajouter l'intégration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=valise_tracker)

« Valises » apparaît alors dans le menu. Les réglages sont facultatifs. Après chaque mise à jour, redémarrez Home Assistant.

<details>
<summary>Si les boutons ne marchent pas, ou sans le Marketplace</summary>

- **Dans le Marketplace** (Home Assistant 2026.11 ou plus récent) : **Paramètres → Marketplace**, puis ajoutez le dépôt `https://github.com/cddu33/ha-valise-tracker`, type **Intégration**. Home Assistant demande d'abord de connecter un compte GitHub.
- **Dans HACS** (Home Assistant 2026.10) : menu ⋮ → **Dépôts personnalisés**, dépôt `https://github.com/cddu33/ha-valise-tracker`, type **Intégration**. Ouvrez ensuite « Valises », puis **Télécharger**.
- **Sans l'un ni l'autre** : copiez le dossier `custom_components/valise_tracker` de ce dépôt dans le dossier `custom_components` de votre configuration (à créer s'il n'existe pas).
- **Pour ajouter l'intégration** : **Paramètres → Appareils et services → Ajouter une intégration → Valises**.

</details>
<!-- ha-marketplace:exclude-end -->

## Rappels et notifications

Dans la page : **Réglages → Rappels**. Indiquez la date du départ, puis ajoutez des rappels à une heure précise ou avant le départ.

Home Assistant les envoie aux téléphones qui ont son application, même si la page est fermée. Deux boutons agissent sans l'ouvrir :

- **Fait** : le rappel est terminé pour tout le monde.
- **Dans 15 min** : il sonnera de nouveau, sur tous les téléphones.

L'heure est celle de Home Assistant. Si Home Assistant était arrêté à ce moment-là, le rappel part à son retour, jusqu'à une heure plus tard.

## Options

**Paramètres → Appareils et services → Valises**, puis la roue dentée :

| Option | Effet |
|---|---|
| Téléphones à prévenir | Ceux qui reçoivent les rappels. Vide : tous |
| Nom dans le menu | « Valises » par défaut |
| Gérer les droits par utilisateur | Désactivé : tout le monde voit et modifie les listes |
| Peuvent modifier | Avec les droits activés : ces personnes voient et modifient les listes |
| Peuvent seulement lire | Avec les droits activés : ces personnes voient les listes et reçoivent les rappels, sans rien changer |

## Plusieurs listes

Vous pouvez avoir plusieurs listes, par exemple « Ski » et « Été ». Chacune a ses valises, ses affaires, ses personnes, son coffre et ses rappels. Touchez le nom de la liste, en haut de la page, pour en changer, en créer une, la renommer ou la supprimer.

Une liste est ouverte à tous ceux qui ont accès à « Valises », ou seulement aux personnes que vous choisissez avec « Qui peut l'ouvrir » : lecture ou modification.

- Toute personne qui peut modifier peut créer une liste. Celle qui l'a créée et les administrateurs choisissent qui l'ouvre, et peuvent la supprimer.
- Les administrateurs voient toutes les listes.
- Une liste ne donne jamais plus de droits que les options de l'intégration.
- Les autres utilisateurs ne voient pas qu'une liste limitée existe, et leurs téléphones ne reçoivent pas ses rappels.

## Capteurs

| Capteur | Valeur |
|---|---|
| Reste à ranger | Nombre de pièces |
| Progression | En % |
| Départ | Date et heure |

Chaque liste a ses capteurs, sauf celles dont l'accès est limité : tous les utilisateurs de Home Assistant voient les capteurs. Si vous limitez une liste, l'historique déjà enregistré reste visible jusqu'à ce que Home Assistant l'efface.

Exemple d'automatisation : la veille à 20 h, dire ce qu'il reste. Vérifiez les noms des capteurs et du téléphone chez vous.

```yaml
triggers:
  - trigger: time
    at: "20:00:00"
conditions:
  - condition: template
    value_template: >
      {% set depart = states('sensor.valises_departure') | as_datetime(none) %}
      {{ depart is not none
         and (depart | as_local).date() == (now() + timedelta(days=1)).date()
         and states('sensor.valises_remaining_to_pack') | int(0) > 0 }}
actions:
  - action: notify.mobile_app_mon_telephone
    data:
      title: Départ demain
      message: >
        Il reste {{ states('sensor.valises_remaining_to_pack') }} pièces à ranger.
```

## Importer et exporter

**Depuis l'application Android Valise Tracker** (version 1.4.0 ou plus récente)

1. Dans l'application : **Réglages → Exporter toutes les données**. Choisissez où enregistrer le fichier.
2. Dans la page de Home Assistant, sur le même téléphone : **Réglages → Reprendre les listes du téléphone**, puis choisissez ce fichier. Un aperçu s'affiche avant toute écriture.

Tout est repris, sauf la photo du coffre et les rappels personnels. Vos listes actuelles restent, et recommencer ne crée pas de doublon. Si vous reprenez plus tard un nouvel export, il remplace ce que vous aviez changé dans Home Assistant avant sa création.

**Depuis Home Assistant** : **Réglages → Exporter toutes les données**. Ce fichier se reprend de la même façon, ici ou dans un autre Home Assistant, mais pas dans l'application Android.

Les deux agissent sur la liste ouverte, une à la fois.

Ces fichiers contiennent des prénoms et ne sont pas chiffrés : ne les partagez pas.

## Bon à savoir

- **Qui a accès ?** Tous les utilisateurs de ce Home Assistant voient et modifient les mêmes listes, sauf si vous activez les droits par utilisateur. Dans ce cas, les administrateurs peuvent tout faire, et une personne que vous n'avez pas choisie n'a pas accès : ni listes, ni export, ni rappels. « Valises » peut rester dans son menu, et les capteurs restent visibles par tous.
- **Où sont les données ?** Dans le dossier `.storage` de votre configuration, donc dans les sauvegardes de Home Assistant. Retirer l'intégration les garde.
- **Sans connexion**, une page déjà ouverte marche encore, mais elle ne peut pas s'ouvrir.
- **Deux changements sur la même ligne** : le plus récent gagne.
- **Un problème ?** [Signalez-le ici](https://github.com/cddu33/ha-valise-tracker/issues).

## Développement

```sh
scripts/setup_tests
python -m pytest
ruff check . && ruff format .
```

La page (`custom_components/valise_tracker/frontend/app`) est compilée depuis le dépôt de l'application, avec son script `tool/build_ha.sh`. Ne la modifiez pas à la main. `panel.js` et cette page se parlent directement : changez-les ensemble, et augmentez `PROTOCOL` des deux côtés si les commandes changent.

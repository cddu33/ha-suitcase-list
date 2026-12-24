# Valises pour Home Assistant

**Qu'est-ce qui est dans quelle valise, et que reste-t-il à ranger ?** Préparez vos bagages à plusieurs, depuis le menu de Home Assistant. Tout le monde voit les mêmes listes, et elles restent sur votre serveur.

<p>
<img src="https://raw.githubusercontent.com/cddu33/ha-valise-tracker/main/docs/images/valises.png" width="200" alt="Les valises, avec ce qu'il reste à ranger">
<img src="https://raw.githubusercontent.com/cddu33/ha-valise-tracker/main/docs/images/affaires.png" width="200" alt="Les affaires, avec leur valise">
<img src="https://raw.githubusercontent.com/cddu33/ha-valise-tracker/main/docs/images/personnes.png" width="200" alt="Ce qu'il reste à ranger pour chaque personne">
<img src="https://raw.githubusercontent.com/cddu33/ha-valise-tracker/main/docs/images/coffre.png" width="200" alt="Les valises numérotées dans le coffre">
</p>

## Ce que vous pouvez faire

- 🧳 **Ranger** : chaque objet a sa quantité, sa valise et sa personne. La page montre ce qui manque encore.
- 🔎 **Retrouver** : cherchez « Doudou », vous savez dans quel sac il est.
- 🚗 **Charger la voiture** : placez vos valises, numérotées, sur le dessin du coffre, de la voiture ou du coffre de toit.
- 📋 **Coller une liste** déjà écrite ailleurs, au lieu de tout saisir.
- 👨‍👩‍👧 **Préparer à plusieurs** : un changement apparaît aussitôt sur les autres téléphones.
- 📶 **Continuer sans réseau** : la page déjà ouverte garde vos changements et les envoie au retour de la connexion.

La page s'utilise dans l'application Home Assistant du téléphone ou dans un navigateur. Aucun compte ni service extérieur.

> **Version d'essai (0.2.0).** La photo du coffre, les rappels, la liste de tâches et les capteurs arriveront ensuite : voir [le plan](https://github.com/cddu33/ha-valise-tracker/blob/main/docs/plan.md).

## Installer

Il faut Home Assistant **2026.10** ou plus récent. Faites d'abord une sauvegarde.

1. Ajoutez ce dépôt dans HACS, puis **Télécharger** :

   [![Ouvrir dans HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=cddu33&repository=ha-valise-tracker&category=integration)

2. Redémarrez Home Assistant.
3. Ajoutez l'intégration :

   [![Ajouter l'intégration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=valise_tracker)

« Valises » apparaît alors dans le menu. Il n'y a rien à régler. Après chaque mise à jour, redémarrez Home Assistant.

<details>
<summary>Si les boutons ne marchent pas, ou sans HACS</summary>

- **Dans HACS** : menu ⋮ → **Dépôts personnalisés**, dépôt `https://github.com/cddu33/ha-valise-tracker`, type **Intégration**. Ouvrez ensuite « Valises », puis **Télécharger**.
- **Sans HACS** : copiez le dossier `custom_components/valise_tracker` de ce dépôt dans le dossier `custom_components` de votre configuration (à créer s'il n'existe pas).
- **Pour ajouter l'intégration** : **Paramètres → Appareils et services → Ajouter une intégration → Valises**.

</details>

## Reprendre les listes de l'application Android

1. Dans l'application (version 1.4.0 ou plus récente) : **Réglages → Exporter toutes les données**. Choisissez où enregistrer le fichier.
2. Dans la page « Valises » de Home Assistant, sur le même téléphone : **Réglages → Reprendre les listes du téléphone**, puis choisissez ce fichier. Un aperçu s'affiche avant toute écriture.

Valises, affaires, personnes, rangement et numéros sont repris ; pas encore les photos, le départ et les rappels. Vos listes actuelles restent, et recommencer ne crée pas de doublon. Si vous reprenez plus tard un nouvel export, il remplace ce que vous aviez changé dans Home Assistant avant sa création. L'inverse, de Home Assistant vers l'application, n'existe pas.

## Bon à savoir

- **Qui a accès ?** Tous les utilisateurs de ce Home Assistant voient et modifient les mêmes listes.
- **Où sont les données ?** Dans `.storage/valise_tracker`, donc dans les sauvegardes de Home Assistant. Retirer l'intégration les garde.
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

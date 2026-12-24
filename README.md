# Valises pour Home Assistant

Une entrée « Valises » dans le menu de Home Assistant : quel objet est dans quelle valise, et ce qu'il reste à ranger. Tous les utilisateurs de Home Assistant voient et modifient les mêmes listes. Les données restent sur votre serveur.

**Version d'essai (0.2.0).** Elle comprend les valises, les affaires, les personnes, le rangement, l'import d'une liste et le dessin du coffre. La photo du coffre, les rappels, la liste de tâches et les capteurs ne sont pas encore là : voir [le plan](docs/plan.md).

## Installer

Il faut Home Assistant **2026.10** ou plus récent. Faites d'abord une sauvegarde de Home Assistant.

**Avec HACS**

1. HACS → menu ⋮ → **Dépôts personnalisés**.
2. Dépôt : `https://github.com/cddu33/ha-valise-tracker`, type : **Intégration**.
3. Ouvrez « Valises », puis **Télécharger**.

**Sans HACS** : copiez le dossier `custom_components/valise_tracker` de ce dépôt dans le dossier `custom_components` de votre configuration (à créer s'il n'existe pas).

**Ensuite**

1. Redémarrez Home Assistant.
2. **Paramètres → Appareils et services → Ajouter une intégration → Valises**.
3. « Valises » apparaît dans le menu.

Après une mise à jour, redémarrez Home Assistant.

## Reprendre les listes de l'application Android

1. Dans l'application (version 1.4.0 ou plus récente) : **Réglages → Exporter toutes les données**. Choisissez où enregistrer le fichier.
2. Dans la page « Valises » de Home Assistant, sur le même téléphone : **Réglages → Reprendre les listes du téléphone**, puis choisissez ce fichier. Un aperçu s'affiche avant toute écriture.

Valises, affaires, personnes, rangement et numéros sont repris ; pas encore les photos, le départ et les rappels. Vos listes actuelles restent, et recommencer ne crée pas de doublon. Si vous reprenez plus tard un nouvel export, il remplace ce que vous aviez changé dans Home Assistant avant sa création. L'inverse, de Home Assistant vers l'application, n'existe pas.

## Bon à savoir

- **Sans connexion à Home Assistant**, la page déjà ouverte reste utilisable : elle le signale, et envoie vos changements au retour. Elle ne peut pas s'ouvrir sans connexion.
- **Deux changements sur la même ligne** : le plus récent gagne.
- **Vos données** sont dans `.storage/valise_tracker`, donc dans les sauvegardes de Home Assistant. Retirer l'intégration les garde.

## Développement

```sh
scripts/setup_tests
python -m pytest
ruff check . && ruff format .
```

La page (`custom_components/valise_tracker/frontend/app`) est compilée depuis le dépôt de l'application, avec son script `tool/build_ha.sh`. Ne la modifiez pas à la main. `panel.js` et cette page se parlent directement : changez-les ensemble, et augmentez `PROTOCOL` des deux côtés si les commandes changent.

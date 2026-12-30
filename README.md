<img src="https://raw.githubusercontent.com/cddu33/ha-suitcase-list/main/custom_components/suitcase_list/brand/icon.png" width="128" alt="Logo de Suitcase List : un coffre de voiture rempli de valises">

# Suitcase List pour Home Assistant

[English](https://github.com/cddu33/ha-suitcase-list/blob/main/README.en.md) · **Français**

**Qu'est-ce qui est dans quelle valise, et que reste-t-il à ranger ?** Préparez vos bagages à plusieurs, depuis le menu de Home Assistant. Tout le monde voit les mêmes listes, et elles restent sur votre serveur.

<p>
<img src="https://raw.githubusercontent.com/cddu33/ha-suitcase-list/main/docs/images/valises.png?v=0.5.0" width="200" alt="Les valises, avec ce qu'il reste à ranger">
<img src="https://raw.githubusercontent.com/cddu33/ha-suitcase-list/main/docs/images/affaires.png?v=0.5.0" width="200" alt="Les affaires, avec leur valise">
<img src="https://raw.githubusercontent.com/cddu33/ha-suitcase-list/main/docs/images/rappels.png?v=0.5.0" width="200" alt="Les rappels et la date du départ">
<img src="https://raw.githubusercontent.com/cddu33/ha-suitcase-list/main/docs/images/coffre.png?v=0.5.0" width="200" alt="Les valises numérotées dans le coffre">
</p>

## Ce que vous pouvez faire

- 🧳 **Ranger** : chaque objet a sa quantité, sa valise et sa personne. La page montre ce qui manque encore.
- 🔎 **Retrouver** : cherchez « Doudou », vous savez dans quel sac il est.
- 🚗 **Charger la voiture** : placez vos valises, numérotées, sur le dessin du coffre, de la voiture ou du coffre de toit, ou sur une photo de votre coffre.
- 🔔 **Être prévenu** : les rappels arrivent sur vos téléphones, par exemple « Remplir la glacière », 15 minutes avant le départ. Un autre ne sonne que s'il reste des affaires à ranger.
- 📋 **Importer une liste** déjà écrite : collez son texte (depuis Google Keep, par exemple) ou ouvrez un fichier `.txt` ou `.csv`.
- 👨‍👩‍👧 **Préparer à plusieurs** : un changement apparaît aussitôt sur les autres téléphones. Ajoutez d'un geste les personnes déjà créées dans Home Assistant, avec leur photo.
- 📶 **Continuer sans réseau** : la page déjà ouverte garde vos changements et les envoie au retour de la connexion.

La page s'utilise dans l'application Home Assistant du téléphone ou dans un navigateur. Aucun compte ni service extérieur.

> **À venir :** la liste de tâches. Le détail est dans [la page technique](https://github.com/cddu33/ha-suitcase-list/blob/main/docs/plan.md).

<!-- ha-marketplace:exclude-start -->
## Installer

Il faut Home Assistant **2026.10** ou plus récent. Faites d'abord une sauvegarde.

1. Ajoutez ce dépôt dans le Marketplace de Home Assistant (dans HACS avant la version 2026.11), puis installez « Suitcase List » :

   [![Ouvrir dans le Marketplace ou dans HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=cddu33&repository=ha-suitcase-list&category=integration)

2. Avec HACS, redémarrez Home Assistant. Avec le Marketplace, seulement s'il le demande.
3. Ajoutez l'intégration :

   [![Ajouter l'intégration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=suitcase_list)

« Valises » apparaît alors dans le menu (« Suitcase List » si Home Assistant n'est pas en français). Les réglages sont facultatifs. Après chaque mise à jour, redémarrez Home Assistant.

> **Vous aviez la version 0.1 ?** L'intégration s'appelait alors « Valises » (`valise_tracker`). Supprimez-la, puis ajoutez « Suitcase List » : ce qui était saisi n'est pas repris.

<details>
<summary>Si les boutons ne marchent pas, ou sans le Marketplace</summary>

- **Dans le Marketplace** (Home Assistant 2026.11 ou plus récent) : **Paramètres → Marketplace**, puis ajoutez le dépôt `https://github.com/cddu33/ha-suitcase-list`, type **Intégration**. Home Assistant demande d'abord de connecter un compte GitHub.
- **Dans HACS** (Home Assistant 2026.10) : menu ⋮ → **Dépôts personnalisés**, dépôt `https://github.com/cddu33/ha-suitcase-list`, type **Intégration**. Ouvrez ensuite « Suitcase List », puis **Télécharger**.
- **Sans l'un ni l'autre** : copiez le dossier `custom_components/suitcase_list` de ce dépôt dans le dossier `custom_components` de votre configuration (à créer s'il n'existe pas).
- **Pour ajouter l'intégration** : **Paramètres → Appareils et services → Ajouter une intégration → Suitcase List**.

</details>
<!-- ha-marketplace:exclude-end -->

## Rappels et notifications

Dans la page, onglet **Rappels** : indiquez la date du départ, puis ajoutez des rappels à une heure précise ou avant le départ.

Home Assistant les envoie aux téléphones qui ont son application, même si la page est fermée. Deux boutons agissent sans l'ouvrir :

- **Fait** : le rappel est terminé pour tout le monde.
- **Dans 15 min** : il sonnera de nouveau, sur les mêmes téléphones.

**Qui prévenir** : tout le monde, ou seulement les personnes de Home Assistant que vous choisissez dans le rappel. Une personne est proposée si elle est reliée à un compte (**Paramètres → Personnes**), et son téléphone doit être connecté avec ce compte. Si aucune des personnes choisies n'a de téléphone relié ou accès à la liste, tout le monde est prévenu.

**S'il manque des affaires** : chaque liste a dès le début un rappel qui, 30 minutes avant le départ, vérifie toute la liste. S'il reste des affaires à ranger, il sonne et les nomme ; si tout est rangé, il ne sonne pas. Vous pouvez changer son heure ou le supprimer. Il lui faut une date de départ. Pour en ajouter un autre, activez « Seulement s'il reste des affaires à ranger » dans le rappel.

L'heure est celle de Home Assistant. Si Home Assistant était arrêté à ce moment-là, le rappel part à son retour, jusqu'à une heure plus tard.

## Options

**Paramètres → Appareils et services → Suitcase List**, puis la roue dentée :

| Option | Effet |
|---|---|
| Téléphones à prévenir | Ceux qui reçoivent les rappels. Vide : tous |
| Nom dans le menu | Vide : « Valises » en français, « Suitcase List » dans les autres langues |
| Gérer les droits par utilisateur | Désactivé : tout le monde voit et modifie les listes |
| Peuvent modifier | Avec les droits activés : ces personnes voient et modifient les listes |
| Peuvent seulement lire | Avec les droits activés : ces personnes voient les listes et reçoivent les rappels, sans rien changer |

## Plusieurs listes

Vous pouvez avoir plusieurs listes, par exemple « Ski » et « Été ». Chacune a ses valises, ses affaires, ses personnes, son coffre et ses rappels. Touchez le nom de la liste, en haut de la page, pour en changer, en créer une, la renommer, la réinitialiser ou la supprimer.

Une liste est ouverte à tous ceux qui ont accès à « Valises », ou seulement aux personnes que vous choisissez avec « Qui peut l'ouvrir » : lecture ou modification.

- Toute personne qui peut modifier peut créer une liste. Celle qui l'a créée et les administrateurs choisissent qui l'ouvre, et peuvent la réinitialiser ou la supprimer.
- **Réinitialiser** vide une liste pour tout le monde, comme si elle était neuve ; son nom et ses accès restent. La dernière liste ne peut pas être supprimée, mais elle peut être réinitialisée. C'est définitif : exportez-la d'abord si vous voulez la garder.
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
      {% set depart = states('sensor.suitcase_list_depart') | as_datetime(none) %}
      {{ depart is not none
         and (depart | as_local).date() == (now() + timedelta(days=1)).date()
         and states('sensor.suitcase_list_reste_a_ranger') | int(0) > 0 }}
actions:
  - action: notify.mobile_app_mon_telephone
    data:
      title: Départ demain
      message: >
        Il reste {{ states('sensor.suitcase_list_reste_a_ranger') }} pièces à ranger.
```

## Importer et exporter

Dans la page, menu ⋮ → **Importer et exporter**.

**Exporter toutes les données** crée un fichier avec tout le contenu de la liste ouverte, photo comprise, sauf le choix des personnes à prévenir. **Importer un fichier exporté** le reprend, ici ou dans un autre Home Assistant, après un aperçu.

Vos listes actuelles restent, et recommencer ne crée pas de doublon. Un export plus récent remplace ce que vous aviez changé avant sa création. Si vous avez déjà une photo du coffre, elle est gardée.

Ces fichiers contiennent des prénoms et ne sont pas chiffrés : ne les partagez pas.

## Bon à savoir

- **Qui a accès ?** Tous les utilisateurs de ce Home Assistant voient et modifient les mêmes listes, sauf si vous activez les droits par utilisateur. Dans ce cas, les administrateurs peuvent tout faire, et une personne que vous n'avez pas choisie n'a pas accès : ni listes, ni export, ni rappels. « Valises » peut rester dans son menu, et les capteurs restent visibles par tous.
- **Où sont les données ?** Dans le dossier `.storage` de votre configuration, donc dans les sauvegardes de Home Assistant. Retirer l'intégration les garde.
- **Et la photo du coffre ?** Elle est dans un dossier privé de votre configuration, `suitcase_list`, compris lui aussi dans les sauvegardes. Seules les personnes qui ont accès à la liste la voient. Le lieu où la photo a été prise n'est jamais enregistré.
- **Sans connexion**, une page déjà ouverte marche encore, mais elle ne peut pas s'ouvrir.
- **Deux changements sur la même ligne** : le plus récent gagne.
- **Un problème ?** [Signalez-le ici](https://github.com/cddu33/ha-suitcase-list/issues), avec le fichier de **Paramètres → Appareils et services → Suitcase List → ⋮ → Télécharger les diagnostics**. Suitcase List n'y met que des nombres, aucun nom ni contenu de vos listes ; Home Assistant y ajoute des informations sur votre installation.

## Développement

```sh
scripts/setup_tests
scripts/test
```

La page est écrite en TypeScript avec Lit, dans `frontend/` (Node 22) :

```sh
cd frontend
npm ci
npm run ci
```

La dernière commande vérifie, teste et construit la page. Enregistrez aussi le résultat, dans `custom_components/suitcase_list/frontend` : c'est lui que Home Assistant installe. Augmentez `PROTOCOL` des deux côtés si les commandes changent.

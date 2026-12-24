export const texts = {
  fr: {
    transferClose: "Fermer",
    transferCancel: "Annuler",
    transferBack: "Retour",
    transferReadOnly: "Vous pouvez consulter cette liste, pas la modifier.",
    transferErrorOffline:
      "Home Assistant ne répond pas : rien n'a été repris. Réessayez plus tard.",
    transferErrorRefused:
      "Home Assistant a refusé. Vous n'avez peut-être plus le droit de modifier cette liste.",
    transferErrorTooMany: "Il n'y a plus assez de place dans cette liste.",
    transferErrorUnknown: "Home Assistant n'a pas pu le faire. Réessayez.",

    transferTextTitle: "Importer une liste écrite",
    transferTextIntro:
      "Collez une liste, par exemple une note de Google Keep, ou ouvrez un fichier .txt ou .csv. Vous vérifiez tout avant l'ajout.",
    transferTextLabel: "Votre liste, un objet par ligne",
    transferTextExample:
      "Valise bleue :\n5 t-shirts\n3 paires de chaussettes\n[ ] passeport\n[x] chargeur",
    transferTextFile: "Ouvrir un fichier",
    transferTextCheck: "Vérifier la liste",
    transferTextErrorEmpty: "Aucun objet trouvé. Écrivez un objet par ligne.",
    transferTextErrorTooLarge:
      "Cette liste est trop lourde : 1 Mo au maximum. Coupez-la en plusieurs.",
    transferTextErrorTooManyLines:
      "Cette liste est trop longue : 1 000 lignes au maximum. Coupez-la en plusieurs.",
    transferTextErrorUnreadable:
      "Ce fichier est illisible. Choisissez un fichier .txt ou .csv. Un fichier Excel doit d'abord être enregistré au format CSV.",
    transferTextErrorOpenQuote:
      "Un guillemet n'est jamais fermé dans ce fichier. Corrigez-le, puis réessayez.",
    transferTextCheckTitle: "Vérifier la liste",
    transferTextIgnoredOne: "{count} colonne inconnue n'est pas reprise.",
    transferTextIgnoredOther:
      "{count} colonnes inconnues ne sont pas reprises.",
    transferTextExistingOne:
      "{count} objet existe déjà pour la même personne. Il est décoché.",
    transferTextExistingOther:
      "{count} objets existent déjà pour les mêmes personnes. Ils sont décochés.",
    transferTextTicked: "Reprendre aussi les cases déjà cochées ({count})",
    transferTextTickedHint:
      "Avec une valise, ces objets comptent comme rangés.",
    transferTextCreates: "À créer : {names}.",
    transferTextProblemsOne: "{count} ligne est à corriger.",
    transferTextProblemsOther: "{count} lignes sont à corriger.",
    transferTextSubmitOne: "Importer {count} ligne",
    transferTextSubmitOther: "Importer {count} lignes",
    transferTextDoneOne: "{count} ligne importée.",
    transferTextDoneOther: "{count} lignes importées.",
    transferTextTake: "Importer « {name} »",
    transferTextEdit: "Modifier « {name} »",
    transferTextName: "Nom",
    transferTextQuantity: "Quantité",
    transferTextPerson: "Pour qui ?",
    transferTextNobody: "Tout le monde",
    transferTextSuitcase: "Valise",
    transferTextNoSuitcase: "Aucune valise",
    transferTextNew: "{name} (à créer)",
    transferTextPacked: "Déjà dans la valise",
    transferTextExists: "Existe déjà",
    transferTextTwin: "Comme la ligne {number} : les quantités s'ajoutent",
    transferTextWhenExists: "Cet objet existe déjà",
    transferTextAdd: "Ajouter la quantité",
    transferTextSeparate: "Créer un objet à part",
    transferTextHeading: "Titre « {name} »",
    transferTextIsTitle: "Simple titre",
    transferTextIsPerson: "Une personne",
    transferTextIsSuitcase: "Une valise",
    transferTextIsItem: "Un objet",
    transferTextProblemName: "Il manque le nom.",
    transferTextProblemLong: "Le nom est trop long : 80 caractères au maximum.",
    transferTextProblemTarget:
      "Le nom de la personne ou de la valise est trop long.",
    transferTextProblemQuantity: "La quantité va de 1 à 999.",

    transferExportTitle: "Exporter toutes les données",
    transferExportHint:
      "Un fichier à garder, ou à reprendre ici ou dans un autre Home Assistant. Qui l'obtient peut le lire.",
    transferExportAction: "Exporter",
    transferExportAnyway: "Exporter quand même",
    transferExportPendingOne:
      "{count} changement n'est pas encore envoyé : il manquera dans le fichier.",
    transferExportPendingOther:
      "{count} changements ne sont pas encore envoyés : ils manqueront dans le fichier.",
    transferExportStarted: "Le téléchargement commence.",
    transferExportOffline:
      "Home Assistant ne répond pas : rien n'a été exporté. Réessayez plus tard.",

    transferFileTitle: "Importer un fichier exporté",
    transferFileHint:
      "Un fichier créé avec « Exporter toutes les données », ici ou dans un autre Home Assistant.",
    transferFileChoose: "Choisir le fichier",
    transferFileOther: "Choisir un autre fichier",
    transferFileReading: "Lecture du fichier…",
    transferFileIn: "Dans le fichier",
    transferFileSuitcasesOne: "{count} valise",
    transferFileSuitcasesOther: "{count} valises",
    transferFileItemsOne: "{count} objet",
    transferFileItemsOther: "{count} objets",
    transferFilePersonsOne: "{count} personne",
    transferFilePersonsOther: "{count} personnes",
    transferFileRemindersOne: "{count} rappel",
    transferFileRemindersOther: "{count} rappels",
    transferFileDeparture: "Départ : {date}",
    transferFilePhotosOne: "{count} photo",
    transferFilePhotosOther: "{count} photos",
    transferFilePersonalOne:
      "{count} rappel personnel est laissé de côté : ici, tout le monde le verrait.",
    transferFilePersonalOther:
      "{count} rappels personnels sont laissés de côté : ici, tout le monde les verrait.",
    transferFileBadPhotosOne:
      "{count} photo est illisible et sera laissée de côté.",
    transferFileBadPhotosOther:
      "{count} photos sont illisibles et seront laissées de côté.",
    transferFileKeptPhotos: "La photo du coffre déjà ici est gardée.",
    transferFileResult: "Dans cette liste",
    transferFileNewOne: "{count} élément pas encore ici",
    transferFileNewOther: "{count} éléments pas encore ici",
    transferFileChangedOne:
      "{count} changement, pour redevenir comme dans le fichier",
    transferFileChangedOther:
      "{count} changements, pour redevenir comme dans le fichier",
    transferFileLinked: "Des affaires rangées ou placées comme dans le fichier",
    transferFileNewPhotosOne: "{count} photo ajoutée",
    transferFileNewPhotosOther: "{count} photos ajoutées",
    transferFileKept:
      "Le reste de la liste ne change pas, ni ce qui a été modifié ici après la création du fichier.",
    transferFileNothing: "Tout ce que contient ce fichier est déjà ici.",
    transferFileAction: "Reprendre",
    transferFileDone: "Le contenu du fichier est repris.",
    transferFileDoneWithoutPhoto:
      "Le contenu du fichier est repris, sauf la photo. Réessayez pour la photo.",
    transferFileErrorFormat:
      "Ce n'est pas un fichier créé avec « Exporter toutes les données ».",
    transferFileErrorDamaged:
      "Ce fichier est abîmé ou a été modifié : rien n'a été repris.",
    transferFileErrorRecent:
      "Ce fichier vient d'une version plus récente. Mettez à jour « Suitcase List » dans Home Assistant.",
    transferFileErrorLarge: "Ce fichier est trop lourd pour être un export.",
  },
  en: {
    transferClose: "Close",
    transferCancel: "Cancel",
    transferBack: "Back",
    transferReadOnly: "You can view this list, but not change it.",
    transferErrorOffline:
      "Home Assistant is not responding: nothing was brought in. Try again later.",
    transferErrorRefused:
      "Home Assistant refused. You may no longer have the right to change this list.",
    transferErrorTooMany: "There is not enough room left in this list.",
    transferErrorUnknown: "Home Assistant could not do it. Try again.",

    transferTextTitle: "Import a written list",
    transferTextIntro:
      "Paste a list, for example a Google Keep note, or open a .txt or .csv file. You check everything before it is added.",
    transferTextLabel: "Your list, one item per line",
    transferTextExample:
      "Blue suitcase:\n5 t-shirts\n3 pairs of socks\n[ ] passport\n[x] charger",
    transferTextFile: "Open a file",
    transferTextCheck: "Check the list",
    transferTextErrorEmpty: "No item found. Write one item per line.",
    transferTextErrorTooLarge:
      "This list is too large: 1 MB at most. Split it.",
    transferTextErrorTooManyLines:
      "This list is too long: 1,000 lines at most. Split it.",
    transferTextErrorUnreadable:
      "This file cannot be read. Choose a .txt or .csv file. An Excel file must first be saved as CSV.",
    transferTextErrorOpenQuote:
      "A quotation mark is never closed in this file. Correct it, then try again.",
    transferTextCheckTitle: "Check the list",
    transferTextIgnoredOne: "{count} unknown column is not imported.",
    transferTextIgnoredOther: "{count} unknown columns are not imported.",
    transferTextExistingOne:
      "{count} item already exists for the same person. It is unticked.",
    transferTextExistingOther:
      "{count} items already exist for the same people. They are unticked.",
    transferTextTicked: "Also import the boxes already ticked ({count})",
    transferTextTickedHint: "With a suitcase, these items count as packed.",
    transferTextCreates: "To create: {names}.",
    transferTextProblemsOne: "{count} line needs a correction.",
    transferTextProblemsOther: "{count} lines need a correction.",
    transferTextSubmitOne: "Import {count} line",
    transferTextSubmitOther: "Import {count} lines",
    transferTextDoneOne: "{count} line imported.",
    transferTextDoneOther: "{count} lines imported.",
    transferTextTake: "Import “{name}”",
    transferTextEdit: "Edit “{name}”",
    transferTextName: "Name",
    transferTextQuantity: "Quantity",
    transferTextPerson: "For whom?",
    transferTextNobody: "Everyone",
    transferTextSuitcase: "Suitcase",
    transferTextNoSuitcase: "No suitcase",
    transferTextNew: "{name} (to create)",
    transferTextPacked: "Already in the suitcase",
    transferTextExists: "Already exists",
    transferTextTwin: "Same as line {number}: the quantities add up",
    transferTextWhenExists: "This item already exists",
    transferTextAdd: "Add the quantity",
    transferTextSeparate: "Create a separate item",
    transferTextHeading: "Title “{name}”",
    transferTextIsTitle: "Only a title",
    transferTextIsPerson: "A person",
    transferTextIsSuitcase: "A suitcase",
    transferTextIsItem: "An item",
    transferTextProblemName: "The name is missing.",
    transferTextProblemLong: "The name is too long: 80 characters at most.",
    transferTextProblemTarget:
      "The name of the person or of the suitcase is too long.",
    transferTextProblemQuantity: "The quantity goes from 1 to 999.",

    transferExportTitle: "Export all data",
    transferExportHint:
      "A file to keep, or to bring in here or in another Home Assistant. Anyone who has it can read it.",
    transferExportAction: "Export",
    transferExportAnyway: "Export anyway",
    transferExportPendingOne:
      "{count} change has not been sent yet: it will be missing from the file.",
    transferExportPendingOther:
      "{count} changes have not been sent yet: they will be missing from the file.",
    transferExportStarted: "The download is starting.",
    transferExportOffline:
      "Home Assistant is not responding: nothing was exported. Try again later.",

    transferFileTitle: "Bring in an exported file",
    transferFileHint:
      "A file made with “Export all data”, here or in another Home Assistant.",
    transferFileChoose: "Choose the file",
    transferFileOther: "Choose another file",
    transferFileReading: "Reading the file…",
    transferFileIn: "In the file",
    transferFileSuitcasesOne: "{count} suitcase",
    transferFileSuitcasesOther: "{count} suitcases",
    transferFileItemsOne: "{count} item",
    transferFileItemsOther: "{count} items",
    transferFilePersonsOne: "{count} person",
    transferFilePersonsOther: "{count} people",
    transferFileRemindersOne: "{count} reminder",
    transferFileRemindersOther: "{count} reminders",
    transferFileDeparture: "Departure: {date}",
    transferFilePhotosOne: "{count} photo",
    transferFilePhotosOther: "{count} photos",
    transferFilePersonalOne:
      "{count} personal reminder is left out: everybody would see it here.",
    transferFilePersonalOther:
      "{count} personal reminders are left out: everybody would see them here.",
    transferFileBadPhotosOne:
      "{count} photo cannot be read and will be left out.",
    transferFileBadPhotosOther:
      "{count} photos cannot be read and will be left out.",
    transferFileKeptPhotos: "The photo of the trunk already here is kept.",
    transferFileResult: "In this list",
    transferFileNewOne: "{count} element not here yet",
    transferFileNewOther: "{count} elements not here yet",
    transferFileChangedOne: "{count} change, to become as in the file again",
    transferFileChangedOther: "{count} changes, to become as in the file again",
    transferFileLinked: "Items packed or placed as in the file",
    transferFileNewPhotosOne: "{count} photo added",
    transferFileNewPhotosOther: "{count} photos added",
    transferFileKept:
      "The rest of the list does not change, nor what was changed here after the file was made.",
    transferFileNothing: "Everything in this file is already here.",
    transferFileAction: "Bring in",
    transferFileDone: "The content of the file is here.",
    transferFileDoneWithoutPhoto:
      "The content of the file is here, except the photo. Try again for the photo.",
    transferFileErrorFormat: "This is not a file made with “Export all data”.",
    transferFileErrorDamaged:
      "This file is damaged or was modified: nothing was brought in.",
    transferFileErrorRecent:
      "This file comes from a newer version. Update “Suitcase List” in Home Assistant.",
    transferFileErrorLarge: "This file is too large to be an export.",
  },
};

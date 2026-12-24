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
  de: {
    transferClose: "Schließen",
    transferCancel: "Abbrechen",
    transferBack: "Zurück",
    transferReadOnly: "Du kannst diese Liste ansehen, aber nicht ändern.",
    transferErrorOffline:
      "Home Assistant antwortet nicht: Es wurde nichts übernommen. Versuche es später erneut.",
    transferErrorRefused:
      "Home Assistant hat abgelehnt. Vielleicht darfst du diese Liste nicht mehr ändern.",
    transferErrorTooMany: "In dieser Liste ist nicht mehr genug Platz.",
    transferErrorUnknown:
      "Home Assistant konnte das nicht ausführen. Versuche es noch einmal.",

    transferTextTitle: "Geschriebene Liste importieren",
    transferTextIntro:
      "Füge eine Liste ein, zum Beispiel eine Notiz aus Google Keep, oder öffne eine .txt- oder .csv-Datei. Du prüfst alles, bevor es hinzugefügt wird.",
    transferTextLabel: "Deine Liste, ein Gegenstand pro Zeile",
    transferTextExample:
      "Blauer Koffer:\n5 T-Shirts\n3 Paar Socken\n[ ] Reisepass\n[x] Ladegerät",
    transferTextFile: "Datei öffnen",
    transferTextCheck: "Liste prüfen",
    transferTextErrorEmpty:
      "Kein Gegenstand gefunden. Schreibe einen Gegenstand pro Zeile.",
    transferTextErrorTooLarge:
      "Diese Liste ist zu groß: höchstens 1 MB. Teile sie auf.",
    transferTextErrorTooManyLines:
      "Diese Liste ist zu lang: höchstens 1.000 Zeilen. Teile sie auf.",
    transferTextErrorUnreadable:
      "Diese Datei ist nicht lesbar. Wähle eine .txt- oder .csv-Datei. Eine Excel-Datei muss zuerst als CSV gespeichert werden.",
    transferTextErrorOpenQuote:
      "In dieser Datei wird ein Anführungszeichen nie geschlossen. Korrigiere es und versuche es erneut.",
    transferTextCheckTitle: "Liste prüfen",
    transferTextIgnoredOne: "{count} unbekannte Spalte wird nicht importiert.",
    transferTextIgnoredOther:
      "{count} unbekannte Spalten werden nicht importiert.",
    transferTextExistingOne:
      "{count} Gegenstand gibt es für dieselbe Person schon. Er ist nicht ausgewählt.",
    transferTextExistingOther:
      "{count} Gegenstände gibt es für dieselben Personen schon. Sie sind nicht ausgewählt.",
    transferTextTicked: "Auch schon Abgehaktes importieren ({count})",
    transferTextTickedHint:
      "Mit Koffer gelten diese Gegenstände als eingepackt.",
    transferTextCreates: "Neu: {names}.",
    transferTextProblemsOne: "{count} Zeile muss korrigiert werden.",
    transferTextProblemsOther: "{count} Zeilen müssen korrigiert werden.",
    transferTextSubmitOne: "{count} Zeile importieren",
    transferTextSubmitOther: "{count} Zeilen importieren",
    transferTextDoneOne: "{count} Zeile importiert.",
    transferTextDoneOther: "{count} Zeilen importiert.",
    transferTextTake: "„{name}“ importieren",
    transferTextEdit: "„{name}“ bearbeiten",
    transferTextName: "Name",
    transferTextQuantity: "Menge",
    transferTextPerson: "Für wen?",
    transferTextNobody: "Alle",
    transferTextSuitcase: "Koffer",
    transferTextNoSuitcase: "Kein Koffer",
    transferTextNew: "{name} (neu)",
    transferTextPacked: "Schon im Koffer",
    transferTextExists: "Schon vorhanden",
    transferTextTwin: "Wie Zeile {number}: Die Mengen werden addiert",
    transferTextWhenExists: "Diesen Gegenstand gibt es schon",
    transferTextAdd: "Menge addieren",
    transferTextSeparate: "Getrennt anlegen",
    transferTextHeading: "Überschrift „{name}“",
    transferTextIsTitle: "Einfache Überschrift",
    transferTextIsPerson: "Eine Person",
    transferTextIsSuitcase: "Ein Koffer",
    transferTextIsItem: "Ein Gegenstand",
    transferTextProblemName: "Der Name fehlt.",
    transferTextProblemLong: "Der Name ist zu lang: höchstens 80 Zeichen.",
    transferTextProblemTarget:
      "Der Name der Person oder des Koffers ist zu lang.",
    transferTextProblemQuantity: "Die Menge geht von 1 bis 999.",

    transferExportTitle: "Alle Daten exportieren",
    transferExportHint:
      "Eine Datei zum Aufbewahren oder zum Übernehmen, hier oder in einem anderen Home Assistant. Wer sie hat, kann sie lesen.",
    transferExportAction: "Exportieren",
    transferExportAnyway: "Trotzdem exportieren",
    transferExportPendingOne:
      "{count} Änderung ist noch nicht gesendet: Sie wird in der Datei fehlen.",
    transferExportPendingOther:
      "{count} Änderungen sind noch nicht gesendet: Sie werden in der Datei fehlen.",
    transferExportStarted: "Der Download beginnt.",
    transferExportOffline:
      "Home Assistant antwortet nicht: Es wurde nichts exportiert. Versuche es später erneut.",

    transferFileTitle: "Exportierte Datei übernehmen",
    transferFileHint:
      "Eine Datei aus „Alle Daten exportieren“, von hier oder aus einem anderen Home Assistant.",
    transferFileChoose: "Datei wählen",
    transferFileOther: "Andere Datei wählen",
    transferFileReading: "Datei wird gelesen…",
    transferFileIn: "In der Datei",
    transferFileSuitcasesOne: "{count} Koffer",
    transferFileSuitcasesOther: "{count} Koffer",
    transferFileItemsOne: "{count} Gegenstand",
    transferFileItemsOther: "{count} Gegenstände",
    transferFilePersonsOne: "{count} Person",
    transferFilePersonsOther: "{count} Personen",
    transferFileRemindersOne: "{count} Erinnerung",
    transferFileRemindersOther: "{count} Erinnerungen",
    transferFileDeparture: "Abreise: {date}",
    transferFilePhotosOne: "{count} Foto",
    transferFilePhotosOther: "{count} Fotos",
    transferFilePersonalOne:
      "{count} persönliche Erinnerung wird ausgelassen: Hier würden alle sie sehen.",
    transferFilePersonalOther:
      "{count} persönliche Erinnerungen werden ausgelassen: Hier würden alle sie sehen.",
    transferFileBadPhotosOne:
      "{count} Foto ist nicht lesbar und wird ausgelassen.",
    transferFileBadPhotosOther:
      "{count} Fotos sind nicht lesbar und werden ausgelassen.",
    transferFileKeptPhotos:
      "Das Foto vom Kofferraum, das schon hier ist, bleibt.",
    transferFileResult: "In dieser Liste",
    transferFileNewOne: "{count} Eintrag noch nicht hier",
    transferFileNewOther: "{count} Einträge noch nicht hier",
    transferFileChangedOne:
      "{count} Änderung, damit es wieder wie in der Datei ist",
    transferFileChangedOther:
      "{count} Änderungen, damit es wieder wie in der Datei ist",
    transferFileLinked:
      "Sachen, die wie in der Datei eingepackt oder platziert sind",
    transferFileNewPhotosOne: "{count} neues Foto",
    transferFileNewPhotosOther: "{count} neue Fotos",
    transferFileKept:
      "Der Rest der Liste bleibt unverändert, ebenso was hier nach dem Erstellen der Datei geändert wurde.",
    transferFileNothing: "Alles aus dieser Datei ist schon hier.",
    transferFileAction: "Übernehmen",
    transferFileDone: "Der Inhalt der Datei wurde übernommen.",
    transferFileDoneWithoutPhoto:
      "Der Inhalt der Datei wurde übernommen, außer dem Foto. Versuche es für das Foto noch einmal.",
    transferFileErrorFormat:
      "Das ist keine Datei aus „Alle Daten exportieren“.",
    transferFileErrorDamaged:
      "Diese Datei ist beschädigt oder wurde verändert: Es wurde nichts übernommen.",
    transferFileErrorRecent:
      "Diese Datei stammt aus einer neueren Version. Aktualisiere „Suitcase List“ in Home Assistant.",
    transferFileErrorLarge: "Diese Datei ist zu groß für einen Export.",
  },
  es: {
    transferClose: "Cerrar",
    transferCancel: "Cancelar",
    transferBack: "Volver",
    transferReadOnly: "Puedes ver esta lista, pero no modificarla.",
    transferErrorOffline:
      "Home Assistant no responde: no se ha traído nada. Inténtalo más tarde.",
    transferErrorRefused:
      "Home Assistant lo ha rechazado. Puede que ya no tengas permiso para modificar esta lista.",
    transferErrorTooMany: "No queda espacio suficiente en esta lista.",
    transferErrorUnknown:
      "Home Assistant no ha podido hacerlo. Inténtalo de nuevo.",

    transferTextTitle: "Importar una lista escrita",
    transferTextIntro:
      "Pega una lista, por ejemplo una nota de Google Keep, o abre un archivo .txt o .csv. Lo compruebas todo antes de añadirlo.",
    transferTextLabel: "Tu lista, un objeto por línea",
    transferTextExample:
      "Maleta azul:\n5 camisetas\n3 pares de calcetines\n[ ] pasaporte\n[x] cargador",
    transferTextFile: "Abrir un archivo",
    transferTextCheck: "Comprobar la lista",
    transferTextErrorEmpty:
      "No se ha encontrado ningún objeto. Escribe un objeto por línea.",
    transferTextErrorTooLarge:
      "Esta lista ocupa demasiado: 1 MB como máximo. Divídela.",
    transferTextErrorTooManyLines:
      "Esta lista es demasiado larga: 1000 líneas como máximo. Divídela.",
    transferTextErrorUnreadable:
      "No se puede leer este archivo. Elige un archivo .txt o .csv. Un archivo de Excel debe guardarse antes en formato CSV.",
    transferTextErrorOpenQuote:
      "En este archivo hay unas comillas sin cerrar. Corrígelo y vuelve a intentarlo.",
    transferTextCheckTitle: "Comprobar la lista",
    transferTextIgnoredOne: "{count} columna desconocida no se importará.",
    transferTextIgnoredOther: "{count} columnas desconocidas no se importarán.",
    transferTextExistingOne:
      "{count} objeto ya existe para la misma persona. Está desmarcado.",
    transferTextExistingOther:
      "{count} objetos ya existen para las mismas personas. Están desmarcados.",
    transferTextTicked: "Importar también las casillas ya marcadas ({count})",
    transferTextTickedHint:
      "Si tienen maleta, estos objetos cuentan como metidos.",
    transferTextCreates: "Se crearán: {names}.",
    transferTextProblemsOne: "Hay {count} línea por corregir.",
    transferTextProblemsOther: "Hay {count} líneas por corregir.",
    transferTextSubmitOne: "Importar {count} línea",
    transferTextSubmitOther: "Importar {count} líneas",
    transferTextDoneOne: "{count} línea importada.",
    transferTextDoneOther: "{count} líneas importadas.",
    transferTextTake: "Importar «{name}»",
    transferTextEdit: "Modificar «{name}»",
    transferTextName: "Nombre",
    transferTextQuantity: "Cantidad",
    transferTextPerson: "¿Para quién?",
    transferTextNobody: "Todos",
    transferTextSuitcase: "Maleta",
    transferTextNoSuitcase: "Ninguna maleta",
    transferTextNew: "{name} (por crear)",
    transferTextPacked: "Ya en la maleta",
    transferTextExists: "Ya existe",
    transferTextTwin: "Igual que la línea {number}: las cantidades se suman",
    transferTextWhenExists: "Este objeto ya existe",
    transferTextAdd: "Sumar la cantidad",
    transferTextSeparate: "Crear aparte",
    transferTextHeading: "Título «{name}»",
    transferTextIsTitle: "Simple título",
    transferTextIsPerson: "Una persona",
    transferTextIsSuitcase: "Una maleta",
    transferTextIsItem: "Un objeto",
    transferTextProblemName: "Falta el nombre.",
    transferTextProblemLong:
      "El nombre es demasiado largo: 80 caracteres como máximo.",
    transferTextProblemTarget:
      "El nombre de la persona o de la maleta es demasiado largo.",
    transferTextProblemQuantity: "La cantidad va de 1 a 999.",

    transferExportTitle: "Exportar todos los datos",
    transferExportHint:
      "Un archivo para guardar, o para traer aquí o a otro Home Assistant. Quien lo tenga puede leerlo.",
    transferExportAction: "Exportar",
    transferExportAnyway: "Exportar de todos modos",
    transferExportPendingOne:
      "{count} cambio todavía no se ha enviado: faltará en el archivo.",
    transferExportPendingOther:
      "{count} cambios todavía no se han enviado: faltarán en el archivo.",
    transferExportStarted: "Comienza la descarga.",
    transferExportOffline:
      "Home Assistant no responde: no se exportó nada. Inténtalo más tarde.",

    transferFileTitle: "Importar un archivo exportado",
    transferFileHint:
      "Un archivo creado con «Exportar todos los datos», aquí o en otro Home Assistant.",
    transferFileChoose: "Elegir el archivo",
    transferFileOther: "Elegir otro archivo",
    transferFileReading: "Leyendo el archivo…",
    transferFileIn: "En el archivo",
    transferFileSuitcasesOne: "{count} maleta",
    transferFileSuitcasesOther: "{count} maletas",
    transferFileItemsOne: "{count} objeto",
    transferFileItemsOther: "{count} objetos",
    transferFilePersonsOne: "{count} persona",
    transferFilePersonsOther: "{count} personas",
    transferFileRemindersOne: "{count} recordatorio",
    transferFileRemindersOther: "{count} recordatorios",
    transferFileDeparture: "Salida: {date}",
    transferFilePhotosOne: "{count} foto",
    transferFilePhotosOther: "{count} fotos",
    transferFilePersonalOne:
      "{count} recordatorio personal se deja fuera: aquí todos lo verían.",
    transferFilePersonalOther:
      "{count} recordatorios personales se dejan fuera: aquí todos los verían.",
    transferFileBadPhotosOne:
      "{count} foto no se puede leer y se dejará fuera.",
    transferFileBadPhotosOther:
      "{count} fotos no se pueden leer y se dejarán fuera.",
    transferFileKeptPhotos:
      "La foto del maletero que ya está aquí se conserva.",
    transferFileResult: "En esta lista",
    transferFileNewOne: "{count} elemento que aún no está aquí",
    transferFileNewOther: "{count} elementos que aún no están aquí",
    transferFileChangedOne: "{count} cambio, para quedar como en el archivo",
    transferFileChangedOther: "{count} cambios, para quedar como en el archivo",
    transferFileLinked: "Cosas metidas o colocadas como en el archivo",
    transferFileNewPhotosOne: "{count} foto añadida",
    transferFileNewPhotosOther: "{count} fotos añadidas",
    transferFileKept:
      "El resto de la lista no cambia, ni lo que se modificó aquí después de crear el archivo.",
    transferFileNothing: "Todo lo que contiene este archivo ya está aquí.",
    transferFileAction: "Traer",
    transferFileDone: "El contenido del archivo ya está aquí.",
    transferFileDoneWithoutPhoto:
      "El contenido del archivo ya está aquí, salvo la foto. Inténtalo de nuevo para la foto.",
    transferFileErrorFormat:
      "No es un archivo creado con «Exportar todos los datos».",
    transferFileErrorDamaged:
      "Este archivo está dañado o se ha modificado: no se ha traído nada.",
    transferFileErrorRecent:
      "Este archivo procede de una versión más reciente. Actualiza «Suitcase List» en Home Assistant.",
    transferFileErrorLarge:
      "Este archivo es demasiado grande para ser una exportación.",
  },
  it: {
    transferClose: "Chiudi",
    transferCancel: "Annulla",
    transferBack: "Indietro",
    transferReadOnly: "Puoi consultare questa lista, ma non modificarla.",
    transferErrorOffline:
      "Home Assistant non risponde: non è stato ripreso nulla. Riprova più tardi.",
    transferErrorRefused:
      "Home Assistant ha rifiutato. Forse non hai più il diritto di modificare questa lista.",
    transferErrorTooMany: "In questa lista non c'è più abbastanza spazio.",
    transferErrorUnknown: "Home Assistant non è riuscito a farlo. Riprova.",

    transferTextTitle: "Importa una lista scritta",
    transferTextIntro:
      "Incolla una lista, per esempio una nota di Google Keep, oppure apri un file .txt o .csv. Controlli tutto prima di aggiungere.",
    transferTextLabel: "La tua lista, un oggetto per riga",
    transferTextExample:
      "Valigia blu:\n5 T-shirt\n3 paia di calzini\n[ ] passaporto\n[x] caricabatterie",
    transferTextFile: "Apri un file",
    transferTextCheck: "Controlla la lista",
    transferTextErrorEmpty:
      "Nessun oggetto trovato. Scrivi un oggetto per riga.",
    transferTextErrorTooLarge:
      "Questa lista è troppo pesante: massimo 1 MB. Dividila.",
    transferTextErrorTooManyLines:
      "Questa lista è troppo lunga: massimo 1000 righe. Dividila.",
    transferTextErrorUnreadable:
      "Impossibile leggere questo file. Scegli un file .txt o .csv. Un file Excel va prima salvato in formato CSV.",
    transferTextErrorOpenQuote:
      "In questo file una virgoletta non è mai chiusa. Correggila, poi riprova.",
    transferTextCheckTitle: "Controlla la lista",
    transferTextIgnoredOne: "{count} colonna sconosciuta non verrà importata.",
    transferTextIgnoredOther:
      "{count} colonne sconosciute non verranno importate.",
    transferTextExistingOne:
      "{count} oggetto esiste già per la stessa persona. Non è selezionato.",
    transferTextExistingOther:
      "{count} oggetti esistono già per le stesse persone. Non sono selezionati.",
    transferTextTicked: "Importa anche le caselle già spuntate ({count})",
    transferTextTickedHint:
      "Se hanno una valigia, questi oggetti contano come già dentro.",
    transferTextCreates: "Da creare: {names}.",
    transferTextProblemsOne: "{count} riga è da correggere.",
    transferTextProblemsOther: "{count} righe sono da correggere.",
    transferTextSubmitOne: "Importa {count} riga",
    transferTextSubmitOther: "Importa {count} righe",
    transferTextDoneOne: "{count} riga importata.",
    transferTextDoneOther: "{count} righe importate.",
    transferTextTake: "Importa «{name}»",
    transferTextEdit: "Modifica «{name}»",
    transferTextName: "Nome",
    transferTextQuantity: "Quantità",
    transferTextPerson: "Per chi?",
    transferTextNobody: "Tutti",
    transferTextSuitcase: "Valigia",
    transferTextNoSuitcase: "Nessuna valigia",
    transferTextNew: "{name} (da creare)",
    transferTextPacked: "Già nella valigia",
    transferTextExists: "Esiste già",
    transferTextTwin: "Come la riga {number}: le quantità si sommano",
    transferTextWhenExists: "Questo oggetto esiste già",
    transferTextAdd: "Somma la quantità",
    transferTextSeparate: "Crea a parte",
    transferTextHeading: "Titolo «{name}»",
    transferTextIsTitle: "Semplice titolo",
    transferTextIsPerson: "Una persona",
    transferTextIsSuitcase: "Una valigia",
    transferTextIsItem: "Un oggetto",
    transferTextProblemName: "Manca il nome.",
    transferTextProblemLong: "Il nome è troppo lungo: massimo 80 caratteri.",
    transferTextProblemTarget:
      "Il nome della persona o della valigia è troppo lungo.",
    transferTextProblemQuantity: "La quantità va da 1 a 999.",

    transferExportTitle: "Esporta tutti i dati",
    transferExportHint:
      "Un file da conservare, o da riprendere qui o in un altro Home Assistant. Chi lo ha può leggerlo.",
    transferExportAction: "Esporta",
    transferExportAnyway: "Esporta comunque",
    transferExportPendingOne:
      "{count} modifica non è ancora stata inviata: mancherà nel file.",
    transferExportPendingOther:
      "{count} modifiche non sono ancora state inviate: mancheranno nel file.",
    transferExportStarted: "Il download sta iniziando.",
    transferExportOffline:
      "Home Assistant non risponde: non è stato esportato nulla. Riprova più tardi.",

    transferFileTitle: "Importa un file esportato",
    transferFileHint:
      "Un file creato con «Esporta tutti i dati», qui o in un altro Home Assistant.",
    transferFileChoose: "Scegli il file",
    transferFileOther: "Scegli un altro file",
    transferFileReading: "Lettura del file…",
    transferFileIn: "Nel file",
    transferFileSuitcasesOne: "{count} valigia",
    transferFileSuitcasesOther: "{count} valigie",
    transferFileItemsOne: "{count} oggetto",
    transferFileItemsOther: "{count} oggetti",
    transferFilePersonsOne: "{count} persona",
    transferFilePersonsOther: "{count} persone",
    transferFileRemindersOne: "{count} promemoria",
    transferFileRemindersOther: "{count} promemoria",
    transferFileDeparture: "Partenza: {date}",
    transferFilePhotosOne: "{count} foto",
    transferFilePhotosOther: "{count} foto",
    transferFilePersonalOne:
      "{count} promemoria personale viene escluso: qui lo vedrebbero tutti.",
    transferFilePersonalOther:
      "{count} promemoria personali vengono esclusi: qui li vedrebbero tutti.",
    transferFileBadPhotosOne: "{count} foto è illeggibile e verrà esclusa.",
    transferFileBadPhotosOther:
      "{count} foto sono illeggibili e verranno escluse.",
    transferFileKeptPhotos: "La foto del bagagliaio già presente qui resta.",
    transferFileResult: "In questa lista",
    transferFileNewOne: "{count} elemento non ancora qui",
    transferFileNewOther: "{count} elementi non ancora qui",
    transferFileChangedOne: "{count} modifica, per tornare come nel file",
    transferFileChangedOther: "{count} modifiche, per tornare come nel file",
    transferFileLinked: "Cose messe in valigia o posizionate come nel file",
    transferFileNewPhotosOne: "{count} foto aggiunta",
    transferFileNewPhotosOther: "{count} foto aggiunte",
    transferFileKept:
      "Il resto della lista non cambia, né ciò che è stato modificato qui dopo la creazione del file.",
    transferFileNothing: "Tutto ciò che contiene questo file è già qui.",
    transferFileAction: "Riprendi",
    transferFileDone: "Il contenuto del file è stato ripreso.",
    transferFileDoneWithoutPhoto:
      "Il contenuto del file è stato ripreso, tranne la foto. Riprova per la foto.",
    transferFileErrorFormat: "Non è un file creato con «Esporta tutti i dati».",
    transferFileErrorDamaged:
      "Questo file è danneggiato o è stato modificato: non è stato ripreso nulla.",
    transferFileErrorRecent:
      "Questo file proviene da una versione più recente. Aggiorna «Suitcase List» in Home Assistant.",
    transferFileErrorLarge:
      "Questo file è troppo grande per essere un'esportazione.",
  },
  nl: {
    transferClose: "Sluiten",
    transferCancel: "Annuleren",
    transferBack: "Terug",
    transferReadOnly: "Je kunt deze lijst bekijken, maar niet wijzigen.",
    transferErrorOffline:
      "Home Assistant reageert niet: er is niets overgenomen. Probeer het later opnieuw.",
    transferErrorRefused:
      "Home Assistant heeft geweigerd. Misschien mag je deze lijst niet meer wijzigen.",
    transferErrorTooMany: "Er is niet genoeg ruimte meer in deze lijst.",
    transferErrorUnknown:
      "Home Assistant kon dit niet doen. Probeer het opnieuw.",

    transferTextTitle: "Geschreven lijst importeren",
    transferTextIntro:
      "Plak een lijst, bijvoorbeeld een notitie uit Google Keep, of open een .txt- of .csv-bestand. Je controleert alles voordat het wordt toegevoegd.",
    transferTextLabel: "Je lijst, één item per regel",
    transferTextExample:
      "Blauwe koffer:\n5 T-shirts\n3 paar sokken\n[ ] paspoort\n[x] oplader",
    transferTextFile: "Bestand openen",
    transferTextCheck: "Lijst controleren",
    transferTextErrorEmpty: "Geen item gevonden. Zet één item op elke regel.",
    transferTextErrorTooLarge:
      "Deze lijst is te groot: maximaal 1 MB. Splits hem op.",
    transferTextErrorTooManyLines:
      "Deze lijst is te lang: maximaal 1.000 regels. Splits hem op.",
    transferTextErrorUnreadable:
      "Dit bestand kan niet worden gelezen. Kies een .txt- of .csv-bestand. Een Excel-bestand moet eerst als CSV worden opgeslagen.",
    transferTextErrorOpenQuote:
      "In dit bestand ontbreekt een sluitend aanhalingsteken. Verbeter het en probeer het opnieuw.",
    transferTextCheckTitle: "Lijst controleren",
    transferTextIgnoredOne: "{count} onbekende kolom wordt niet geïmporteerd.",
    transferTextIgnoredOther:
      "{count} onbekende kolommen worden niet geïmporteerd.",
    transferTextExistingOne:
      "{count} item bestaat al voor dezelfde persoon. Het is niet aangevinkt.",
    transferTextExistingOther:
      "{count} items bestaan al voor dezelfde personen. Ze zijn niet aangevinkt.",
    transferTextTicked: "Ook al aangevinkte vakjes importeren ({count})",
    transferTextTickedHint: "Met een koffer tellen deze items als ingepakt.",
    transferTextCreates: "Nieuw: {names}.",
    transferTextProblemsOne: "{count} regel moet worden verbeterd.",
    transferTextProblemsOther: "{count} regels moeten worden verbeterd.",
    transferTextSubmitOne: "{count} regel importeren",
    transferTextSubmitOther: "{count} regels importeren",
    transferTextDoneOne: "{count} regel geïmporteerd.",
    transferTextDoneOther: "{count} regels geïmporteerd.",
    transferTextTake: "“{name}” importeren",
    transferTextEdit: "“{name}” wijzigen",
    transferTextName: "Naam",
    transferTextQuantity: "Aantal",
    transferTextPerson: "Voor wie?",
    transferTextNobody: "Iedereen",
    transferTextSuitcase: "Koffer",
    transferTextNoSuitcase: "Geen koffer",
    transferTextNew: "{name} (nieuw)",
    transferTextPacked: "Al in de koffer",
    transferTextExists: "Bestaat al",
    transferTextTwin:
      "Hetzelfde als regel {number}: de aantallen worden opgeteld",
    transferTextWhenExists: "Dit item bestaat al",
    transferTextAdd: "Aantal optellen",
    transferTextSeparate: "Apart aanmaken",
    transferTextHeading: "Titel “{name}”",
    transferTextIsTitle: "Gewone titel",
    transferTextIsPerson: "Een persoon",
    transferTextIsSuitcase: "Een koffer",
    transferTextIsItem: "Een item",
    transferTextProblemName: "De naam ontbreekt.",
    transferTextProblemLong: "De naam is te lang: maximaal 80 tekens.",
    transferTextProblemTarget:
      "De naam van de persoon of van de koffer is te lang.",
    transferTextProblemQuantity: "Het aantal gaat van 1 tot 999.",

    transferExportTitle: "Alle gegevens exporteren",
    transferExportHint:
      "Een bestand om te bewaren, of om hier of in een andere Home Assistant over te nemen. Wie het heeft, kan het lezen.",
    transferExportAction: "Exporteren",
    transferExportAnyway: "Toch exporteren",
    transferExportPendingOne:
      "{count} wijziging is nog niet verzonden: die ontbreekt in het bestand.",
    transferExportPendingOther:
      "{count} wijzigingen zijn nog niet verzonden: die ontbreken in het bestand.",
    transferExportStarted: "De download begint.",
    transferExportOffline:
      "Home Assistant reageert niet: er is niets geëxporteerd. Probeer het later opnieuw.",

    transferFileTitle: "Geëxporteerd bestand overnemen",
    transferFileHint:
      "Een bestand gemaakt met “Alle gegevens exporteren”, hier of in een andere Home Assistant.",
    transferFileChoose: "Bestand kiezen",
    transferFileOther: "Ander bestand kiezen",
    transferFileReading: "Bestand wordt gelezen…",
    transferFileIn: "In het bestand",
    transferFileSuitcasesOne: "{count} koffer",
    transferFileSuitcasesOther: "{count} koffers",
    transferFileItemsOne: "{count} item",
    transferFileItemsOther: "{count} items",
    transferFilePersonsOne: "{count} persoon",
    transferFilePersonsOther: "{count} personen",
    transferFileRemindersOne: "{count} herinnering",
    transferFileRemindersOther: "{count} herinneringen",
    transferFileDeparture: "Vertrek: {date}",
    transferFilePhotosOne: "{count} foto",
    transferFilePhotosOther: "{count} foto's",
    transferFilePersonalOne:
      "{count} persoonlijke herinnering wordt overgeslagen: hier zou iedereen die zien.",
    transferFilePersonalOther:
      "{count} persoonlijke herinneringen worden overgeslagen: hier zou iedereen ze zien.",
    transferFileBadPhotosOne:
      "{count} foto kan niet worden gelezen en wordt overgeslagen.",
    transferFileBadPhotosOther:
      "{count} foto's kunnen niet worden gelezen en worden overgeslagen.",
    transferFileKeptPhotos: "De foto van de kofferbak die hier al is, blijft.",
    transferFileResult: "In deze lijst",
    transferFileNewOne: "{count} element nog niet hier",
    transferFileNewOther: "{count} elementen nog niet hier",
    transferFileChangedOne:
      "{count} wijziging, zodat het weer is zoals in het bestand",
    transferFileChangedOther:
      "{count} wijzigingen, zodat het weer is zoals in het bestand",
    transferFileLinked: "Spullen ingepakt of geplaatst zoals in het bestand",
    transferFileNewPhotosOne: "{count} foto toegevoegd",
    transferFileNewPhotosOther: "{count} foto's toegevoegd",
    transferFileKept:
      "De rest van de lijst verandert niet, net als wat hier is gewijzigd nadat het bestand is gemaakt.",
    transferFileNothing: "Alles uit dit bestand is al hier.",
    transferFileAction: "Overnemen",
    transferFileDone: "De inhoud van het bestand is overgenomen.",
    transferFileDoneWithoutPhoto:
      "De inhoud van het bestand is overgenomen, behalve de foto. Probeer het opnieuw voor de foto.",
    transferFileErrorFormat:
      "Dit is geen bestand gemaakt met “Alle gegevens exporteren”.",
    transferFileErrorDamaged:
      "Dit bestand is beschadigd of gewijzigd: er is niets overgenomen.",
    transferFileErrorRecent:
      "Dit bestand komt van een nieuwere versie. Werk “Suitcase List” bij in Home Assistant.",
    transferFileErrorLarge: "Dit bestand is te groot om een export te zijn.",
  },
  pl: {
    transferClose: "Zamknij",
    transferCancel: "Anuluj",
    transferBack: "Wstecz",
    transferReadOnly:
      "Możesz przeglądać tę listę, ale nie możesz jej zmieniać.",
    transferErrorOffline:
      "Home Assistant nie odpowiada: nic nie przeniesiono. Spróbuj później.",
    transferErrorRefused:
      "Home Assistant odmówił. Być może nie masz już prawa zmieniać tej listy.",
    transferErrorTooMany: "Na tej liście nie ma już dość miejsca.",
    transferErrorUnknown:
      "Home Assistant nie mógł tego zrobić. Spróbuj ponownie.",

    transferTextTitle: "Importuj zapisaną listę",
    transferTextIntro:
      "Wklej listę, na przykład notatkę z Google Keep, albo otwórz plik .txt lub .csv. Sprawdzasz wszystko, zanim zostanie dodane.",
    transferTextLabel: "Twoja lista, jedna rzecz w wierszu",
    transferTextExample:
      "Niebieska walizka:\n5 T-shirtów\n3 pary skarpet\n[ ] paszport\n[x] ładowarka",
    transferTextFile: "Otwórz plik",
    transferTextCheck: "Sprawdź listę",
    transferTextErrorEmpty:
      "Nie znaleziono rzeczy. Wpisz jedną rzecz w każdym wierszu.",
    transferTextErrorTooLarge:
      "Ta lista jest za duża: maksymalnie 1 MB. Podziel ją.",
    transferTextErrorTooManyLines:
      "Ta lista jest za długa: maksymalnie 1000 wierszy. Podziel ją.",
    transferTextErrorUnreadable:
      "Nie można odczytać tego pliku. Wybierz plik .txt lub .csv. Plik Excela trzeba najpierw zapisać jako CSV.",
    transferTextErrorOpenQuote:
      "W tym pliku brakuje zamykającego cudzysłowu. Popraw plik i spróbuj ponownie.",
    transferTextCheckTitle: "Sprawdź listę",
    transferTextIgnoredOne:
      "{count} nieznana kolumna nie zostanie zaimportowana.",
    transferTextIgnoredFew:
      "{count} nieznane kolumny nie zostaną zaimportowane.",
    transferTextIgnoredMany:
      "{count} nieznanych kolumn nie zostanie zaimportowanych.",
    transferTextIgnoredOther:
      "{count} nieznanej kolumny nie zostanie zaimportowane.",
    transferTextExistingOne:
      "{count} rzecz już istnieje dla tej samej osoby. Nie jest zaznaczona.",
    transferTextExistingFew:
      "{count} rzeczy już istnieją dla tych samych osób. Nie są zaznaczone.",
    transferTextExistingMany:
      "{count} rzeczy już istnieje dla tych samych osób. Nie są zaznaczone.",
    transferTextExistingOther:
      "{count} rzeczy już istnieje dla tych samych osób. Nie są zaznaczone.",
    transferTextTicked: "Importuj też już zaznaczone pola ({count})",
    transferTextTickedHint:
      "Jeśli mają walizkę, te rzeczy liczą się jako spakowane.",
    transferTextCreates: "Do utworzenia: {names}.",
    transferTextProblemsOne: "{count} wiersz wymaga poprawy.",
    transferTextProblemsFew: "{count} wiersze wymagają poprawy.",
    transferTextProblemsMany: "{count} wierszy wymaga poprawy.",
    transferTextProblemsOther: "{count} wiersza wymaga poprawy.",
    transferTextSubmitOne: "Importuj {count} wiersz",
    transferTextSubmitFew: "Importuj {count} wiersze",
    transferTextSubmitMany: "Importuj {count} wierszy",
    transferTextSubmitOther: "Importuj {count} wiersza",
    transferTextDoneOne: "Zaimportowano {count} wiersz.",
    transferTextDoneFew: "Zaimportowano {count} wiersze.",
    transferTextDoneMany: "Zaimportowano {count} wierszy.",
    transferTextDoneOther: "Zaimportowano {count} wiersza.",
    transferTextTake: "Importuj „{name}”",
    transferTextEdit: "Zmień „{name}”",
    transferTextName: "Nazwa",
    transferTextQuantity: "Ilość",
    transferTextPerson: "Dla kogo?",
    transferTextNobody: "Wszyscy",
    transferTextSuitcase: "Walizka",
    transferTextNoSuitcase: "Bez walizki",
    transferTextNew: "{name} (do utworzenia)",
    transferTextPacked: "Już w walizce",
    transferTextExists: "Już istnieje",
    transferTextTwin: "Tak samo jak wiersz {number}: ilości się sumują",
    transferTextWhenExists: "Ta rzecz już istnieje",
    transferTextAdd: "Dodaj ilość",
    transferTextSeparate: "Utwórz osobno",
    transferTextHeading: "Tytuł „{name}”",
    transferTextIsTitle: "Zwykły tytuł",
    transferTextIsPerson: "Osoba",
    transferTextIsSuitcase: "Walizka",
    transferTextIsItem: "Rzecz",
    transferTextProblemName: "Brakuje nazwy.",
    transferTextProblemLong: "Nazwa jest za długa: maksymalnie 80 znaków.",
    transferTextProblemTarget: "Nazwa osoby lub walizki jest za długa.",
    transferTextProblemQuantity: "Ilość wynosi od 1 do 999.",

    transferExportTitle: "Eksportuj wszystkie dane",
    transferExportHint:
      "Plik do zachowania albo do przeniesienia tutaj lub do innego Home Assistant. Każdy, kto go ma, może go przeczytać.",
    transferExportAction: "Eksportuj",
    transferExportAnyway: "Eksportuj mimo to",
    transferExportPendingOne:
      "{count} zmiana nie została jeszcze wysłana: zabraknie jej w pliku.",
    transferExportPendingFew:
      "{count} zmiany nie zostały jeszcze wysłane: zabraknie ich w pliku.",
    transferExportPendingMany:
      "{count} zmian nie zostało jeszcze wysłanych: zabraknie ich w pliku.",
    transferExportPendingOther:
      "{count} zmiany nie zostało jeszcze wysłane: zabraknie ich w pliku.",
    transferExportStarted: "Pobieranie się rozpoczyna.",
    transferExportOffline:
      "Home Assistant nie odpowiada: nic nie wyeksportowano. Spróbuj później.",

    transferFileTitle: "Wczytaj wyeksportowany plik",
    transferFileHint:
      "Plik utworzony przez „Eksportuj wszystkie dane”, tutaj lub w innym Home Assistant.",
    transferFileChoose: "Wybierz plik",
    transferFileOther: "Wybierz inny plik",
    transferFileReading: "Odczytywanie pliku…",
    transferFileIn: "W pliku",
    transferFileSuitcasesOne: "{count} walizka",
    transferFileSuitcasesFew: "{count} walizki",
    transferFileSuitcasesMany: "{count} walizek",
    transferFileSuitcasesOther: "{count} walizki",
    transferFileItemsOne: "{count} rzecz",
    transferFileItemsFew: "{count} rzeczy",
    transferFileItemsMany: "{count} rzeczy",
    transferFileItemsOther: "{count} rzeczy",
    transferFilePersonsOne: "{count} osoba",
    transferFilePersonsFew: "{count} osoby",
    transferFilePersonsMany: "{count} osób",
    transferFilePersonsOther: "{count} osoby",
    transferFileRemindersOne: "{count} przypomnienie",
    transferFileRemindersFew: "{count} przypomnienia",
    transferFileRemindersMany: "{count} przypomnień",
    transferFileRemindersOther: "{count} przypomnienia",
    transferFileDeparture: "Wyjazd: {date}",
    transferFilePhotosOne: "{count} zdjęcie",
    transferFilePhotosFew: "{count} zdjęcia",
    transferFilePhotosMany: "{count} zdjęć",
    transferFilePhotosOther: "{count} zdjęcia",
    transferFilePersonalOne:
      "{count} osobiste przypomnienie zostanie pominięte: tutaj wszyscy by je widzieli.",
    transferFilePersonalFew:
      "{count} osobiste przypomnienia zostaną pominięte: tutaj wszyscy by je widzieli.",
    transferFilePersonalMany:
      "{count} osobistych przypomnień zostanie pominiętych: tutaj wszyscy by je widzieli.",
    transferFilePersonalOther:
      "{count} osobistego przypomnienia zostanie pominięte: tutaj wszyscy by je widzieli.",
    transferFileBadPhotosOne:
      "{count} zdjęcia nie można odczytać i zostanie pominięte.",
    transferFileBadPhotosFew:
      "{count} zdjęć nie można odczytać i zostaną pominięte.",
    transferFileBadPhotosMany:
      "{count} zdjęć nie można odczytać i zostaną pominięte.",
    transferFileBadPhotosOther:
      "{count} zdjęcia nie można odczytać i zostanie pominięte.",
    transferFileKeptPhotos: "Zdjęcie bagażnika, które już tu jest, pozostaje.",
    transferFileResult: "Na tej liście",
    transferFileNewOne: "{count} element, którego jeszcze tu nie ma",
    transferFileNewFew: "{count} elementy, których jeszcze tu nie ma",
    transferFileNewMany: "{count} elementów, których jeszcze tu nie ma",
    transferFileNewOther: "{count} elementu, którego jeszcze tu nie ma",
    transferFileChangedOne: "{count} zmiana, aby było znowu jak w pliku",
    transferFileChangedFew: "{count} zmiany, aby było znowu jak w pliku",
    transferFileChangedMany: "{count} zmian, aby było znowu jak w pliku",
    transferFileChangedOther: "{count} zmiany, aby było znowu jak w pliku",
    transferFileLinked: "Rzeczy spakowane lub umieszczone jak w pliku",
    transferFileNewPhotosOne: "{count} dodane zdjęcie",
    transferFileNewPhotosFew: "{count} dodane zdjęcia",
    transferFileNewPhotosMany: "{count} dodanych zdjęć",
    transferFileNewPhotosOther: "{count} dodanego zdjęcia",
    transferFileKept:
      "Reszta listy się nie zmienia, podobnie jak to, co zmieniono tutaj po utworzeniu pliku.",
    transferFileNothing: "Wszystko z tego pliku już tu jest.",
    transferFileAction: "Przenieś",
    transferFileDone: "Zawartość pliku została przeniesiona.",
    transferFileDoneWithoutPhoto:
      "Zawartość pliku została przeniesiona, oprócz zdjęcia. Spróbuj ponownie dla zdjęcia.",
    transferFileErrorFormat:
      "To nie jest plik utworzony przez „Eksportuj wszystkie dane”.",
    transferFileErrorDamaged:
      "Ten plik jest uszkodzony lub został zmieniony: nic nie przeniesiono.",
    transferFileErrorRecent:
      "Ten plik pochodzi z nowszej wersji. Zaktualizuj „Suitcase List” w Home Assistant.",
    transferFileErrorLarge: "Ten plik jest za duży jak na eksport.",
  },
  pt: {
    transferClose: "Fechar",
    transferCancel: "Cancelar",
    transferBack: "Voltar",
    transferReadOnly: "Pode consultar esta lista, mas não alterá-la.",
    transferErrorOffline:
      "O Home Assistant não responde: nada foi trazido. Tente mais tarde.",
    transferErrorRefused:
      "O Home Assistant recusou. Talvez já não tenha o direito de alterar esta lista.",
    transferErrorTooMany: "Já não há espaço suficiente nesta lista.",
    transferErrorUnknown:
      "O Home Assistant não conseguiu fazê-lo. Tente novamente.",

    transferTextTitle: "Importar uma lista escrita",
    transferTextIntro:
      "Cole uma lista, por exemplo uma nota do Google Keep, ou abra um ficheiro .txt ou .csv. Verifica tudo antes de adicionar.",
    transferTextLabel: "A sua lista, um objeto por linha",
    transferTextExample:
      "Mala azul:\n5 T-shirts\n3 pares de meias\n[ ] passaporte\n[x] carregador",
    transferTextFile: "Abrir um ficheiro",
    transferTextCheck: "Verificar a lista",
    transferTextErrorEmpty:
      "Nenhum objeto encontrado. Escreva um objeto por linha.",
    transferTextErrorTooLarge:
      "Esta lista é demasiado pesada: máximo 1 MB. Divida-a.",
    transferTextErrorTooManyLines:
      "Esta lista é demasiado longa: máximo 1000 linhas. Divida-a.",
    transferTextErrorUnreadable:
      "Não é possível ler este ficheiro. Escolha um ficheiro .txt ou .csv. Um ficheiro Excel tem de ser guardado primeiro em formato CSV.",
    transferTextErrorOpenQuote:
      "Neste ficheiro há umas aspas que nunca fecham. Corrija-as e tente novamente.",
    transferTextCheckTitle: "Verificar a lista",
    transferTextIgnoredOne: "{count} coluna desconhecida não será importada.",
    transferTextIgnoredOther:
      "{count} colunas desconhecidas não serão importadas.",
    transferTextExistingOne:
      "{count} objeto já existe para a mesma pessoa. Está desmarcado.",
    transferTextExistingOther:
      "{count} objetos já existem para as mesmas pessoas. Estão desmarcados.",
    transferTextTicked: "Importar também as caixas já marcadas ({count})",
    transferTextTickedHint:
      "Se tiverem mala, estes objetos contam como arrumados.",
    transferTextCreates: "A criar: {names}.",
    transferTextProblemsOne: "{count} linha precisa de correção.",
    transferTextProblemsOther: "{count} linhas precisam de correção.",
    transferTextSubmitOne: "Importar {count} linha",
    transferTextSubmitOther: "Importar {count} linhas",
    transferTextDoneOne: "{count} linha importada.",
    transferTextDoneOther: "{count} linhas importadas.",
    transferTextTake: "Importar «{name}»",
    transferTextEdit: "Alterar «{name}»",
    transferTextName: "Nome",
    transferTextQuantity: "Quantidade",
    transferTextPerson: "Para quem?",
    transferTextNobody: "Todos",
    transferTextSuitcase: "Mala",
    transferTextNoSuitcase: "Nenhuma mala",
    transferTextNew: "{name} (a criar)",
    transferTextPacked: "Já na mala",
    transferTextExists: "Já existe",
    transferTextTwin: "Igual à linha {number}: as quantidades somam-se",
    transferTextWhenExists: "Este objeto já existe",
    transferTextAdd: "Somar a quantidade",
    transferTextSeparate: "Criar à parte",
    transferTextHeading: "Título «{name}»",
    transferTextIsTitle: "Simples título",
    transferTextIsPerson: "Uma pessoa",
    transferTextIsSuitcase: "Uma mala",
    transferTextIsItem: "Um objeto",
    transferTextProblemName: "Falta o nome.",
    transferTextProblemLong: "O nome é demasiado longo: máximo 80 caracteres.",
    transferTextProblemTarget: "O nome da pessoa ou da mala é demasiado longo.",
    transferTextProblemQuantity: "A quantidade vai de 1 a 999.",

    transferExportTitle: "Exportar todos os dados",
    transferExportHint:
      "Um ficheiro para guardar, ou para trazer para aqui ou para outro Home Assistant. Quem o tiver pode lê-lo.",
    transferExportAction: "Exportar",
    transferExportAnyway: "Exportar mesmo assim",
    transferExportPendingOne:
      "{count} alteração ainda não foi enviada: faltará no ficheiro.",
    transferExportPendingOther:
      "{count} alterações ainda não foram enviadas: faltarão no ficheiro.",
    transferExportStarted: "A transferência vai começar.",
    transferExportOffline:
      "O Home Assistant não responde: nada foi exportado. Tente mais tarde.",

    transferFileTitle: "Trazer um ficheiro exportado",
    transferFileHint:
      "Um ficheiro criado com «Exportar todos os dados», aqui ou noutro Home Assistant.",
    transferFileChoose: "Escolher o ficheiro",
    transferFileOther: "Escolher outro ficheiro",
    transferFileReading: "A ler o ficheiro…",
    transferFileIn: "No ficheiro",
    transferFileSuitcasesOne: "{count} mala",
    transferFileSuitcasesOther: "{count} malas",
    transferFileItemsOne: "{count} objeto",
    transferFileItemsOther: "{count} objetos",
    transferFilePersonsOne: "{count} pessoa",
    transferFilePersonsOther: "{count} pessoas",
    transferFileRemindersOne: "{count} lembrete",
    transferFileRemindersOther: "{count} lembretes",
    transferFileDeparture: "Partida: {date}",
    transferFilePhotosOne: "{count} foto",
    transferFilePhotosOther: "{count} fotos",
    transferFilePersonalOne:
      "{count} lembrete pessoal fica de fora: aqui todos o veriam.",
    transferFilePersonalOther:
      "{count} lembretes pessoais ficam de fora: aqui todos os veriam.",
    transferFileBadPhotosOne:
      "{count} foto não pode ser lida e ficará de fora.",
    transferFileBadPhotosOther:
      "{count} fotos não podem ser lidas e ficarão de fora.",
    transferFileKeptPhotos: "A foto da bagageira que já está aqui mantém-se.",
    transferFileResult: "Nesta lista",
    transferFileNewOne: "{count} elemento que ainda não está aqui",
    transferFileNewOther: "{count} elementos que ainda não estão aqui",
    transferFileChangedOne:
      "{count} alteração, para voltar a ficar como no ficheiro",
    transferFileChangedOther:
      "{count} alterações, para voltar a ficar como no ficheiro",
    transferFileLinked: "Coisas arrumadas ou colocadas como no ficheiro",
    transferFileNewPhotosOne: "{count} foto adicionada",
    transferFileNewPhotosOther: "{count} fotos adicionadas",
    transferFileKept:
      "O resto da lista não muda, nem o que foi alterado aqui depois de criar o ficheiro.",
    transferFileNothing: "Tudo o que este ficheiro contém já está aqui.",
    transferFileAction: "Trazer",
    transferFileDone: "O conteúdo do ficheiro foi trazido.",
    transferFileDoneWithoutPhoto:
      "O conteúdo do ficheiro foi trazido, exceto a foto. Tente novamente para a foto.",
    transferFileErrorFormat:
      "Não é um ficheiro criado com «Exportar todos os dados».",
    transferFileErrorDamaged:
      "Este ficheiro está danificado ou foi alterado: nada foi trazido.",
    transferFileErrorRecent:
      "Este ficheiro vem de uma versão mais recente. Atualize «Suitcase List» no Home Assistant.",
    transferFileErrorLarge:
      "Este ficheiro é demasiado grande para ser uma exportação.",
  },
};

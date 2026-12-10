import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.65.0:2',
  releaseNotes: {
    en_US: `Navidrome can read music from a StartOS shared volume. Give Navidrome access to a volume in StartOS, then choose it and a folder on it in Select Music Sources; the folder appears in Navidrome's library, and renaming the volume keeps your play counts, ratings and playlists. Requires StartOS 0.4.3 or later.`,
    es_ES: `Navidrome puede leer música de un volumen compartido de StartOS. Dale acceso a Navidrome a un volumen en StartOS y después elígelo, junto con una carpeta, en Seleccionar Fuentes de Música; la carpeta aparece en la biblioteca de Navidrome, y cambiar el nombre del volumen conserva tus reproducciones, valoraciones y listas. Requiere StartOS 0.4.3 o posterior.`,
    de_DE: `Navidrome kann Musik von einem geteilten StartOS-Volume lesen. Gib Navidrome in StartOS Zugriff auf ein Volume und wähle es dann samt Ordner unter Musikquellen auswählen; der Ordner erscheint in der Bibliothek von Navidrome, und ein Umbenennen des Volumes behält deine Wiedergabezähler, Bewertungen und Playlists. Erfordert StartOS 0.4.3 oder neuer.`,
    pl_PL: `Navidrome może odczytywać muzykę z woluminu współdzielonego StartOS. Przyznaj Navidrome dostęp do woluminu w StartOS, a następnie wybierz go wraz z folderem w Wybierz źródła muzyki; folder pojawi się w bibliotece Navidrome, a zmiana nazwy woluminu zachowuje liczniki odtworzeń, oceny i playlisty. Wymaga StartOS 0.4.3 lub nowszego.`,
    fr_FR: `Navidrome peut lire la musique d’un volume partagé StartOS. Donnez à Navidrome l’accès à un volume dans StartOS, puis choisissez-le avec un dossier dans Sélectionner les sources de musique ; le dossier apparaît dans la bibliothèque de Navidrome, et renommer le volume conserve vos compteurs d’écoute, notes et playlists. Nécessite StartOS 0.4.3 ou ultérieur.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})

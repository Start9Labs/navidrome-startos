import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.65.0:0',
  releaseNotes: {
    en_US: `Updated Navidrome to 0.65.0.

**Security**

- Fixes ten reported vulnerabilities, including stored XSS through artwork files in the music library, an SQL injection reachable by admins, and memory exhaustion through oversized playlist uploads

**Features**

- Clients can sign in with a revocable per-player API key instead of your password
- Per-library album grouping settings, three new themes, a Date Format setting, and internet radio in the Jellyfin API

**Changes you may notice**

- Recently Added now orders albums by when Navidrome first found them. Turn on **Sort "Recently Added" by File Modification Time** in **Configure Navidrome** to order them by file date instead
- Last.fm is no longer used for artist and album information; Deezer and ListenBrainz still are
- Movement numbers appear only after a full scan

[Full release notes](https://github.com/navidrome/navidrome/releases/tag/v0.65.0)`,
    es_ES: `Navidrome actualizado a 0.65.0.

**Seguridad**

- Corrige diez vulnerabilidades reportadas, entre ellas XSS almacenado mediante archivos de carátula en la biblioteca musical, una inyección SQL accesible para administradores y el agotamiento de memoria mediante subidas de listas de reproducción demasiado grandes

**Novedades**

- Los clientes pueden iniciar sesión con una clave de API revocable por reproductor en lugar de tu contraseña
- Ajustes de agrupación de álbumes por biblioteca, tres temas nuevos, un ajuste de formato de fecha y radio por internet en la API de Jellyfin

**Cambios que puedes notar**

- Añadidos recientemente ahora ordena los álbumes según cuándo Navidrome los encontró por primera vez. Activa **Ordenar "Añadidos recientemente" por fecha de modificación del archivo** en **Configurar Navidrome** para ordenarlos por la fecha de los archivos
- Last.fm ya no se usa para la información de artistas y álbumes; Deezer y ListenBrainz sí
- Los números de movimiento solo aparecen tras un escaneo completo

[Notas completas de la versión](https://github.com/navidrome/navidrome/releases/tag/v0.65.0)`,
    de_DE: `Navidrome auf 0.65.0 aktualisiert.

**Sicherheit**

- Behebt zehn gemeldete Schwachstellen, darunter gespeichertes XSS über Cover-Dateien in der Musikbibliothek, eine für Admins erreichbare SQL-Injection und Speichererschöpfung durch übergroße Playlist-Uploads

**Neuerungen**

- Clients können sich mit einem widerrufbaren API-Schlüssel pro Player statt mit deinem Passwort anmelden
- Album-Gruppierung pro Bibliothek, drei neue Themes, eine Einstellung für das Datumsformat und Internetradio in der Jellyfin-API

**Änderungen, die dir auffallen könnten**

- "Kürzlich hinzugefügt" sortiert Alben jetzt danach, wann Navidrome sie zuerst gefunden hat. Aktiviere **"Kürzlich hinzugefügt" nach Änderungsdatum der Datei sortieren** unter **Navidrome konfigurieren**, um stattdessen nach Dateidatum zu sortieren
- Last.fm wird nicht mehr für Künstler- und Albuminformationen genutzt; Deezer und ListenBrainz weiterhin
- Satznummern erscheinen erst nach einem vollständigen Scan

[Vollständige Versionshinweise](https://github.com/navidrome/navidrome/releases/tag/v0.65.0)`,
    pl_PL: `Zaktualizowano Navidrome do 0.65.0.

**Bezpieczeństwo**

- Naprawia dziesięć zgłoszonych podatności, w tym trwały XSS przez pliki okładek w bibliotece muzycznej, wstrzyknięcie SQL dostępne dla administratorów oraz wyczerpanie pamięci przez zbyt duże przesłane playlisty

**Nowości**

- Klienci mogą logować się odwoływalnym kluczem API dla każdego odtwarzacza zamiast hasłem
- Ustawienia grupowania albumów dla każdej biblioteki, trzy nowe motywy, ustawienie formatu daty oraz radio internetowe w API Jellyfin

**Zmiany, które możesz zauważyć**

- Ostatnio dodane porządkuje teraz albumy według momentu, w którym Navidrome je po raz pierwszy znalazł. Włącz **Sortuj "Ostatnio dodane" według czasu modyfikacji pliku** w **Skonfiguruj Navidrome**, aby porządkować je według daty plików
- Last.fm nie jest już używany do informacji o wykonawcach i albumach; Deezer i ListenBrainz nadal tak
- Numery części utworu pojawiają się dopiero po pełnym skanowaniu

[Pełne informacje o wydaniu](https://github.com/navidrome/navidrome/releases/tag/v0.65.0)`,
    fr_FR: `Navidrome mis à jour vers 0.65.0.

**Sécurité**

- Corrige dix vulnérabilités signalées, dont un XSS stocké via des fichiers de pochette de la bibliothèque musicale, une injection SQL accessible aux administrateurs et un épuisement de la mémoire via des envois de listes de lecture trop volumineux

**Nouveautés**

- Les clients peuvent se connecter avec une clé d’API révocable par lecteur au lieu de votre mot de passe
- Réglages de regroupement des albums par bibliothèque, trois nouveaux thèmes, un réglage de format de date et la radio internet dans l’API Jellyfin

**Changements que vous pourriez remarquer**

- Ajoutés récemment classe désormais les albums selon le moment où Navidrome les a trouvés pour la première fois. Activez **Trier "Ajoutés récemment" par date de modification du fichier** dans **Configurer Navidrome** pour les classer par date des fichiers
- Last.fm n’est plus utilisé pour les informations sur les artistes et les albums ; Deezer et ListenBrainz le sont toujours
- Les numéros de mouvement n’apparaissent qu’après une analyse complète

[Notes de version complètes](https://github.com/navidrome/navidrome/releases/tag/v0.65.0)`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})

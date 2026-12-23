import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.66.0:0',
  releaseNotes: {
    en_US: `Updated Navidrome to 0.66.0.

**Before you update**

- Back up Navidrome first. The first start converts the database, and older versions cannot read it afterwards. This can take a little longer than usual on a large library.

**Security**

- Fixes nine vulnerabilities, two of them rated High: anyone who could reach the server could make it run out of memory without logging in.

**New**

- Plugins can add single sign-on buttons to the login page
- Album covers from Deezer
- Sample rate and bit depth shown for lossless tracks

**Fixes**

- Date filters and sorting are no longer off by the server's time zone
- Much faster playlist imports on large libraries

**After you update**

- Run a full scan from the activity menu in Navidrome to get every fix. Artists whose names showed a "�" are corrected, but may lose their stars and ratings.
- Smart playlists may change order.

[Full release notes](https://github.com/navidrome/navidrome/releases/tag/v0.66.0)`,
    es_ES: `Navidrome actualizado a la versión 0.66.0.

**Antes de actualizar**

- Haga primero una copia de seguridad de Navidrome. El primer inicio convierte la base de datos y las versiones anteriores ya no podrán leerla. Con una biblioteca grande puede tardar algo más de lo habitual.

**Seguridad**

- Corrige nueve vulnerabilidades, dos de ellas de gravedad alta: cualquiera con acceso al servidor podía agotar su memoria sin iniciar sesión.

**Novedades**

- Los complementos pueden añadir botones de inicio de sesión único a la página de acceso
- Portadas de álbumes de Deezer
- Frecuencia de muestreo y profundidad de bits en las pistas sin pérdida

**Correcciones**

- Los filtros y la ordenación por fecha ya no se desvían según la zona horaria del servidor
- Importación de listas de reproducción mucho más rápida en bibliotecas grandes

**Después de actualizar**

- Ejecute un escaneo completo desde el menú de actividad de Navidrome para obtener todas las correcciones. Los artistas cuyo nombre mostraba «�» se corrigen, pero pueden perder sus favoritos y valoraciones.
- Las listas inteligentes pueden cambiar de orden.

[Notas de la versión completas](https://github.com/navidrome/navidrome/releases/tag/v0.66.0)`,
    de_DE: `Navidrome auf 0.66.0 aktualisiert.

**Vor dem Update**

- Sichern Sie Navidrome zuerst. Der erste Start konvertiert die Datenbank, danach können ältere Versionen sie nicht mehr lesen. Bei einer großen Bibliothek kann das etwas länger dauern als gewohnt.

**Sicherheit**

- Behebt neun Schwachstellen, zwei davon mit hohem Schweregrad: Wer den Server erreichen konnte, konnte ohne Anmeldung dessen Arbeitsspeicher erschöpfen.

**Neu**

- Plugins können der Anmeldeseite Schaltflächen für Single Sign-on hinzufügen
- Albumcover von Deezer
- Abtastrate und Bittiefe bei verlustfreien Titeln

**Fehlerbehebungen**

- Datumsfilter und -sortierung sind nicht mehr um die Zeitzone des Servers verschoben
- Deutlich schnellerer Import von Wiedergabelisten bei großen Bibliotheken

**Nach dem Update**

- Starten Sie im Aktivitätsmenü von Navidrome einen vollständigen Scan, um alle Korrekturen zu erhalten. Künstler, deren Name ein „�“ enthielt, werden korrigiert, können aber ihre Favoriten und Bewertungen verlieren.
- Die Reihenfolge intelligenter Wiedergabelisten kann sich ändern.

[Vollständige Versionshinweise](https://github.com/navidrome/navidrome/releases/tag/v0.66.0)`,
    pl_PL: `Zaktualizowano Navidrome do wersji 0.66.0.

**Przed aktualizacją**

- Najpierw wykonaj kopię zapasową Navidrome. Pierwsze uruchomienie konwertuje bazę danych, a starsze wersje nie będą już mogły jej odczytać. Przy dużej bibliotece może to potrwać nieco dłużej niż zwykle.

**Bezpieczeństwo**

- Naprawia dziewięć luk, w tym dwie o wysokim poziomie zagrożenia: każdy, kto miał dostęp do serwera, mógł bez logowania wyczerpać jego pamięć.

**Nowości**

- Wtyczki mogą dodawać przyciski logowania jednokrotnego na stronie logowania
- Okładki albumów z Deezera
- Częstotliwość próbkowania i głębia bitowa przy utworach bezstratnych

**Poprawki**

- Filtry i sortowanie według daty nie są już przesunięte o strefę czasową serwera
- Znacznie szybszy import playlist w dużych bibliotekach

**Po aktualizacji**

- Uruchom pełne skanowanie z menu aktywności w Navidrome, aby uzyskać wszystkie poprawki. Wykonawcy, których nazwy zawierały „�”, zostaną poprawieni, ale mogą stracić polubienia i oceny.
- Kolejność utworów w inteligentnych playlistach może się zmienić.

[Pełne informacje o wydaniu](https://github.com/navidrome/navidrome/releases/tag/v0.66.0)`,
    fr_FR: `Navidrome mis à jour vers la version 0.66.0.

**Avant la mise à jour**

- Sauvegardez d’abord Navidrome. Le premier démarrage convertit la base de données, que les versions antérieures ne pourront plus lire. Cela peut prendre un peu plus de temps que d’habitude avec une grande bibliothèque.

**Sécurité**

- Corrige neuf vulnérabilités, dont deux de gravité élevée : toute personne ayant accès au serveur pouvait épuiser sa mémoire sans se connecter.

**Nouveautés**

- Les extensions peuvent ajouter des boutons d’authentification unique à la page de connexion
- Pochettes d’albums provenant de Deezer
- Fréquence d’échantillonnage et profondeur de bits des pistes sans perte

**Corrections**

- Les filtres et tris par date ne sont plus décalés selon le fuseau horaire du serveur
- Importation des listes de lecture bien plus rapide avec les grandes bibliothèques

**Après la mise à jour**

- Lancez une analyse complète depuis le menu d’activité de Navidrome pour bénéficier de toutes les corrections. Les artistes dont le nom affichait « � » sont corrigés, mais peuvent perdre leurs favoris et leurs notes.
- L’ordre des listes de lecture intelligentes peut changer.

[Notes de version complètes](https://github.com/navidrome/navidrome/releases/tag/v0.66.0)`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})

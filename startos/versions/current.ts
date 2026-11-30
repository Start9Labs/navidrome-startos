import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.65.0:1',
  releaseNotes: {
    en_US: `Runs the upstream Navidrome image unmodified again. The extra CA-store layer added for the eMudhra certificate-authority compromise is no longer needed: Navidrome 0.65.0's image already leaves out the compromised roots. Nothing changes for you.`,
    es_ES: `Vuelve a usar la imagen oficial de Navidrome sin modificar. La capa adicional del almacén de certificados añadida por el compromiso de la autoridad de certificación eMudhra ya no es necesaria: la imagen de Navidrome 0.65.0 ya excluye las raíces comprometidas. No cambia nada para ti.`,
    de_DE: `Nutzt wieder das unveränderte offizielle Navidrome-Image. Die zusätzliche Zertifikatsspeicher-Schicht, die wegen der Kompromittierung der Zertifizierungsstelle eMudhra hinzugefügt wurde, wird nicht mehr gebraucht: Das Image von Navidrome 0.65.0 enthält die kompromittierten Wurzelzertifikate bereits nicht mehr. Für dich ändert sich nichts.`,
    pl_PL: `Ponownie używa niezmodyfikowanego oficjalnego obrazu Navidrome. Dodatkowa warstwa magazynu certyfikatów, dodana z powodu przejęcia urzędu certyfikacji eMudhra, nie jest już potrzebna: obraz Navidrome 0.65.0 nie zawiera już przejętych certyfikatów głównych. Dla ciebie nic się nie zmienia.`,
    fr_FR: `Utilise de nouveau l’image officielle de Navidrome sans modification. La couche supplémentaire du magasin de certificats, ajoutée suite à la compromission de l’autorité de certification eMudhra, n’est plus nécessaire : l’image de Navidrome 0.65.0 exclut déjà les racines compromises. Rien ne change pour vous.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})

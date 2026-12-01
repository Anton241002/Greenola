# Anleitung: greenola.ch

## Aufbau

| Datei / Ordner | Inhalt |
| --- | --- |
| `index.html` | Alle Texte und der Aufbau der Seite: Startseite, Shop, Biertreber, Impressum, Datenschutz, AGB |
| `styles.css` | Aussehen: Farben, Schriften, Abstände, Animationen |
| `app.js` | Verhalten: Scroll-Animation Granola → Bier, Seitenwechsel, Shop, Vormerken, Spiel |
| `images/` | Bilder (`logo.png` und `vorschau.jpg` braucht Google bzw. die Vorschau beim Teilen) |
| `fonts/` | Schriften (lokal, damit keine Verbindung zu Google entsteht) |
| `favicon.ico`, `favicon.png` | Symbol im Browser-Tab |
| `google-sheet/Code.gs` | Kopie des Google-Skripts, das die Vormerkungen speichert |
| `robots.txt`, `sitemap.xml` | Hinweise für Suchmaschinen |
| `CNAME` | Verbindet GitHub Pages mit greenola.ch. Nicht löschen. |

Die Seite hat keinen eigenen Server. GitHub Pages liefert die Dateien aus, die Vormerkungen landen über
Google Apps Script in einer privaten Google-Tabelle.

## Etwas ändern

- **Text:** in `index.html` suchen (Ctrl+F) und ändern.
- **Aussehen:** in `styles.css`. Die Farben stehen oben bei `:root`.
- **Verhalten:** in `app.js`.
- **Wichtig:** Nach einer Änderung an `styles.css` oder `app.js` in `index.html` die Zahl bei
  `styles.css?v=` bzw. `app.js?v=` um eins erhöhen. Sonst zeigen Browser noch die alte Datei.
- **Bild ersetzen:** neue Datei mit demselben Namen in `images/` legen.

## Vormerkungen

1. Besucherinnen und Besucher tragen im Shop unter «Vormerken» ihre E-Mail-Adresse ein.
2. `app.js` schickt E-Mail und Menge an die Web-App (`VORMERKEN_URL` oben in `app.js`).
3. Das Google-Skript schreibt eine Zeile in die Tabelle «Vorbestellungen Greenola» und schickt eine Mail
   an greenolaksz@gmail.com.

Die Tabelle sieht nur, wer Zugriff auf das Google-Konto hat. «Zugriff: Jeder» bei der Web-App heisst nur,
dass die Website Einträge senden darf.

**Skript ändern:** Tabelle öffnen → Erweiterungen → Apps Script → ändern → speichern →
Bereitstellen → Bereitstellungen verwalten → Stift → Version «Neue Version» → Bereitstellen.
Nicht «Neue Bereitstellung» wählen, sonst ändert sich die URL und `app.js` müsste angepasst werden.

**Es kommt nichts an?** In Apps Script links auf «Ausführungen» schauen. Kein Eintrag `doPost` heisst,
die Anfrage kommt nicht an: Prüfen, ob bei der Bereitstellung «Zugriff: Jeder» eingestellt ist.

## Lokal ansehen

Am zuverlässigsten mit einem kleinen lokalen Server, zum Beispiel in VS Code mit der Erweiterung
«Live Server» oder im Ordner `python -m http.server 8000` und dann http://localhost:8000 öffnen.

## Hochladen

1. Vor dem Ändern immer zuerst die neueste Version holen (GitHub Desktop: «Fetch origin», dann «Pull origin»).
2. Ändern, committen, «Push origin».
3. Nach ein bis zehn Minuten ist die Seite online. Mit Ctrl+F5 neu laden.

## Bewegungen

Seitenwechsel, Einblenden und die schrumpfende Kopfzeile sind in `styles.css` unter
«Flüssigere Bewegungen» und in `app.js` beschrieben. Wer im Betriebssystem «Bewegung reduzieren»
eingestellt hat, sieht die Seite ohne diese Animationen.

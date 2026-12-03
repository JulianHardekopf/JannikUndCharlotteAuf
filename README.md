# Jannik & Charlotte

Eine öffentliche Webseite mit zwei Reitern:

- **Kochbuch** – Janniks Rezepte mit Titelbild, Zutaten, Schritten, Tags, Suche und Portionsrechner.
- **Werkstatt** – Charlottes Keramik-Ausstellung: „Räume“ (Serien) mit eigenem Hintergrund und eigener Farbstimmung, darin Werke mit mehreren Fotos und einer Vollbild-Lightbox.

Alle können alles ansehen. Jannik und Charlotte melden sich an (Link „Anmelden“ ganz unten auf der Seite) und sehen dann direkt auf den Seiten Buttons wie **„Neues Rezept“**, **„Bearbeiten“** oder **„Hintergrund ändern“**. Ein separates Admin-Panel gibt es nicht. Jeder darf nur seinen eigenen Reiter bearbeiten. Optional gibt es einen Admin-Account (Julian), der beide Reiter bearbeiten darf.

## Aufbau

```
.
├── backend/             Spring Boot 3.5 (Java 21, Maven): REST-API, Auth, Bilder, Flyway
├── frontend/            React 18 + Vite + TypeScript (mobile-first)
├── Dockerfile           Multi-Stage: baut Frontend + Backend zu einem JAR, schlanke JRE-Runtime
├── docker-compose.yml   Postgres für die lokale Entwicklung (+ optional die ganze App)
└── railway.json         Build- und Healthcheck-Einstellungen für Railway
```

Im Betrieb läuft **eine einzige** Spring-Boot-App. Sie stellt die API unter `/api/**` bereit und liefert das gebaute Frontend als statische Dateien aus. Dazu kommen eine Postgres-Datenbank und ein Volume für die Bilder.

| Bereich | Technik |
|---|---|
| Login | Feste Accounts aus Umgebungsvariablen, BCrypt-Hashes, Session-Cookie (`JCSESSION`, in Postgres gespeichert, überlebt Redeploys), CSRF-Schutz über `XSRF-TOKEN`-Cookie + `X-XSRF-TOKEN`-Header |
| Rechte | `GET /api/**` öffentlich. Schreiben: Kochbuch nur mit Bereich `COOKBOOK`, Werkstatt nur mit `EXHIBITION`, Admin darf beides |
| Bilder | Upload `POST /api/images` (JPEG/PNG/WebP/GIF, max. 15 MB), wird nach EXIF gedreht und auf 2000 px (groß) und 640 px (Vorschau) verkleinert. Auslieferung über `GET /api/images/{id}` bzw. `?variant=thumb`, lange gecacht |
| Ablage | Interface `ImageStorage`, heute `LocalImageStorage` (Volume). Für S3 genügt eine zweite Implementierung, die über `APP_STORAGE_TYPE` aktiviert wird |
| Datenbank | Postgres, Schema über Flyway (`backend/src/main/resources/db/migration`) |

### API-Überblick

| Methode & Pfad | Zweck |
|---|---|
| `GET /api/auth/me`, `POST /api/auth/login`, `POST /api/auth/logout` | Login-Status, Anmelden, Abmelden |
| `GET/PUT /api/sections/{cookbook\|exhibition}` | Überschrift, Einleitung, Hintergrund eines Reiters |
| `GET /api/recipes?q=&tag=`, `GET /api/recipes/tags`, `GET/POST/PUT/DELETE /api/recipes[/{id}]` | Rezepte |
| `GET/POST/PUT/DELETE /api/rooms[/{id}]` | Räume der Ausstellung |
| `POST /api/rooms/{id}/works`, `GET/PUT/DELETE /api/works/{id}` | Werke |
| `POST /api/images`, `GET /api/images/{id}` | Bilder |
| `GET /actuator/health` | Healthcheck für Railway |

## Lokal starten

Voraussetzungen: **Java 21**, **Node 18+** (besser 20), **Docker** (für Postgres). Maven musst du nicht installieren, das Projekt bringt den Maven-Wrapper (`mvnw`) mit.

1. Postgres starten (läuft auf Port **5433**, damit es nicht mit anderen lokalen Postgres-Instanzen kollidiert):

   ```powershell
   docker compose up -d db
   ```

2. Backend mit dem Dev-Profil starten. Das Dev-Profil legt die Accounts `jannik`, `charlotte` und `julian` an, alle mit dem Passwort `dev`.

   ```powershell
   cd backend
   .\mvnw spring-boot:run "-Dspring-boot.run.profiles=dev"
   ```

   Das Backend läuft dann auf http://localhost:8080. Hochgeladene Bilder landen in `backend/data/uploads`.

3. Frontend im Dev-Modus starten (in einem zweiten Terminal). Vite leitet `/api` an das Backend weiter:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

   Danach http://localhost:5173 öffnen.

**Alles wie in Produktion testen:** `docker compose --profile full up --build` baut das Docker-Image und startet App und Datenbank zusammen. Die App ist dann unter http://localhost:8080 erreichbar (mit Dev-Accounts, Passwort `dev`).

**Tests und Builds:**

```powershell
cd backend; .\mvnw verify
```

```powershell
cd frontend; npm run build
```

Die Backend-Tests laufen mit einer H2-Datenbank im Postgres-Modus und brauchen kein Docker.

## Umgebungsvariablen

| Variable | Pflicht | Bedeutung | Default |
|---|---|---|---|
| `PORT` | – | HTTP-Port (setzt Railway automatisch) | `8080` |
| `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` | ja | Postgres-Verbindung | `localhost`, `5433`, `jcauf`, `jcauf`, `jcauf` |
| `DATABASE_JDBC_URL` | – | Alternativ eine komplette JDBC-URL, überschreibt `PGHOST`/`PGPORT`/`PGDATABASE` | – |
| `APP_ACCOUNTS_<n>_USERNAME` | ja | Benutzername des n-ten Accounts (n = 0, 1, 2 …) | – |
| `APP_ACCOUNTS_<n>_PASSWORD_HASH` | ja | BCrypt-Hash des Passworts (siehe unten) | – |
| `APP_ACCOUNTS_<n>_SECTIONS` | ja* | Bereiche, die der Account bearbeiten darf: `COOKBOOK`, `EXHIBITION` oder beides mit Komma | – |
| `APP_ACCOUNTS_<n>_ADMIN` | – | `true` = darf alles bearbeiten (*dann sind keine Bereiche nötig) | `false` |
| `APP_ACCOUNTS_<n>_DISPLAY_NAME` | – | Anzeigename („Angemeldet als …“) | Benutzername |
| `APP_UPLOAD_DIR` | – | Verzeichnis für Bilder, auf Railway der Mount-Pfad des Volumes | `/data/uploads` im Docker-Image |
| `APP_STORAGE_MAX_FILE_SIZE` | – | Maximale Upload-Größe | `15MB` |
| `APP_STORAGE_TYPE` | – | Bildablage, aktuell nur `local` | `local` |
| `COOKIE_SECURE` | – | Cookies nur über HTTPS senden | `true` im Docker-Image |
| `SESSION_TIMEOUT` | – | Wie lange ein Login gültig bleibt | `30d` |
| `DB_POOL_SIZE` | – | Größe des Datenbank-Verbindungspools | `5` |
| `SPRING_PROFILES_ACTIVE` | – | **Auf Railway nicht auf `dev` setzen!** Sonst gelten die Dev-Accounts mit Passwort `dev` | – |

Eine Vorlage mit allen Variablen liegt in [.env.example](.env.example).

### Passwort-Hash erzeugen

```powershell
cd backend
.\mvnw -q compile exec:java "-Dexec.mainClass=de.jannikundcharlotte.tools.HashPassword"
```

Ohne Argument fragt das Tool das Passwort verdeckt ab (im IntelliJ-Terminal klappt das nicht immer, dann das Passwort mit `"-Dexec.args=meinPasswort"` übergeben). Heraus kommt ein Hash wie `$2a$12$...`, den du als `APP_ACCOUNTS_<n>_PASSWORD_HASH` einträgst. Ein `{bcrypt}`-Präfix ist optional.

## Auf Railway bringen

Im leeren Railway-Projekt brauchst du drei Dinge: den **App-Service** aus dem GitHub-Repo, eine **Postgres-Datenbank** und ein **Volume** für die Bilder.

### 1. GitHub-Repo anlegen und verbinden

1. Lege auf GitHub ein (gerne privates) Repository an und pushe dieses Projekt:

   ```powershell
   git remote add origin https://github.com/<dein-name>/<repo>.git
   ```

   ```powershell
   git push -u origin main
   ```

2. Klicke im Railway-Projekt auf **„+ Create“ → „GitHub Repo“** und wähle das Repository aus. Beim ersten Mal musst du der Railway-GitHub-App Zugriff auf das Repo geben.
3. Railway erkennt das `Dockerfile` und die `railway.json` im Wurzelverzeichnis und baut das Image. Ab jetzt löst jeder Push auf `main` ein neues Deployment aus.

### 2. Postgres hinzufügen

1. **„+ Create“ → „Database“ → „PostgreSQL“**.
2. Öffne den App-Service, dann **„Variables“**, und lege die Datenbank-Variablen als Referenzen an. Das geht am schnellsten über den **Raw Editor**:

   ```
   PGHOST=${{Postgres.PGHOST}}
   PGPORT=${{Postgres.PGPORT}}
   PGDATABASE=${{Postgres.PGDATABASE}}
   PGUSER=${{Postgres.PGUSER}}
   PGPASSWORD=${{Postgres.PGPASSWORD}}
   ```

   Heißt dein Datenbank-Service anders als `Postgres`, passe den Namen in `${{…}}` an. `PGHOST` zeigt auf die interne Adresse (`*.railway.internal`), die Verbindung läuft also über das private Netzwerk.

### 3. Accounts eintragen

Erzeuge für jeden Account einen Passwort-Hash (siehe oben) und trage ihn im App-Service unter **Variables** ein:

```
APP_ACCOUNTS_0_USERNAME=jannik
APP_ACCOUNTS_0_DISPLAY_NAME=Jannik
APP_ACCOUNTS_0_PASSWORD_HASH=$2a$12$...
APP_ACCOUNTS_0_SECTIONS=COOKBOOK
APP_ACCOUNTS_1_USERNAME=charlotte
APP_ACCOUNTS_1_DISPLAY_NAME=Charlotte
APP_ACCOUNTS_1_PASSWORD_HASH=$2a$12$...
APP_ACCOUNTS_1_SECTIONS=EXHIBITION
APP_ACCOUNTS_2_USERNAME=julian
APP_ACCOUNTS_2_PASSWORD_HASH=$2a$12$...
APP_ACCOUNTS_2_ADMIN=true
```

Die `$`-Zeichen im Hash kannst du so eintragen, Railway ersetzt nur `${{…}}`.

### 4. Volume für die Bilder

1. Rechtsklick auf den App-Service (oder **⌘K / Strg+K**) → **„Attach Volume“** bzw. **„+ Create“ → „Volume“** und den App-Service als Ziel wählen.
2. Als **Mount Path** `/data/uploads` eintragen. Das Docker-Image setzt `APP_UPLOAD_DIR=/data/uploads` bereits, mehr ist nicht nötig.

Hinweis: Mit Volume kann ein Service nur eine Instanz haben. Bei einem Redeploy gibt es deshalb eine kurze Downtime von einigen Sekunden.

### 5. Domain freischalten

Unter App-Service → **„Settings“ → „Networking“** auf **„Generate Domain“** klicken (z. B. `jannik-und-charlotte.up.railway.app`) oder eine eigene Domain verbinden. Railway leitet HTTPS automatisch weiter. Die App wertet die `X-Forwarded-*`-Header aus, Cookies werden nur über HTTPS gesendet.

### 6. Prüfen

- `https://<deine-domain>/actuator/health` liefert `{"status":"UP"}`.
- Unten auf der Seite **„Anmelden“** klicken, mit einem der Accounts einloggen. Danach erscheinen die Bearbeiten-Buttons.
- Beim ersten Start legt Flyway das Datenbankschema automatisch an.

## Später auf S3 umstellen

1. Eine Klasse `S3ImageStorage implements ImageStorage` schreiben, z. B. mit dem AWS SDK oder für Cloudflare R2 bzw. Railway Buckets. Die Klasse wird mit `@ConditionalOnProperty(prefix = "app.storage", name = "type", havingValue = "s3")` aktiviert.
2. `APP_STORAGE_TYPE=s3` sowie die Zugangsdaten als Variablen setzen.
3. Vorhandene Dateien aus dem Volume in den Bucket kopieren. Die Schlüssel (`<uuid>/full.jpg`, `<uuid>/thumb.jpg`) bleiben gleich.

Der Rest der App greift nur über das Interface auf Bilder zu und muss nicht geändert werden.

## Gut zu wissen

- **Schriften** werden lokal ausgeliefert (`@fontsource`), es gibt keine Anfragen an Google Fonts. Das ist für eine öffentliche Seite in Deutschland datenschutzfreundlicher.
- **Impressum und Datenschutz:** Für eine rein private, nicht geschäftsmäßige Seite ist ein Impressum meist nicht nötig. Prüft das trotzdem, bevor ihr die Seite breit teilt.
- **Nicht mehr benutzte Bilder** (z. B. nach dem Ersetzen eines Titelbilds) bleiben vorerst im Speicher. Ein Aufräum-Job lässt sich später ergänzen.

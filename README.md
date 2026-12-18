# SKIF România

Site de prezentare bilingv pentru Shotokan Karate-Do International Federation România. Proiectul generează HTML static cu Node.js, CSS și module JavaScript native. Conținutul este gestionat în JSON, iar selectorul de limbă păstrează traseul între paginile românești și cele englezești.

## Pornire locală

Ai nevoie de Node.js 22 sau mai recent. Proiectul rulează fără instalarea unor dependențe npm.

```sh
npm run dev
```

Deschide [http://127.0.0.1:4173/](http://127.0.0.1:4173/). Versiunea EN este la [http://127.0.0.1:4173/en/](http://127.0.0.1:4173/en/). Serverul de dezvoltare reconstruiește site-ul la pornire. Repornește-l după modificarea fișierelor. Modul de dezvoltare include un profil demonstrativ marcat, separat în `data/development.json`.

```sh
npm run build
npm run preview
```

Ambele servere locale folosesc portul 4173 implicit. Poți alege alt port cu `npm run preview -- --port 4180`. Directorul publicabil este `dist/`.

## Organizarea proiectului

| Director | Conținut |
| --- | --- |
| `src/` | Citirea datelor, șabloanele comune și paginile generate. |
| `public/` | CSS, modulele pentru interacțiuni și resursele locale. |
| `data/` | Colecții, texte editoriale, surse și geometria hărții. |
| `locales/` | Textele interfeței în română și engleză. |
| `scripts/` | Generarea și servirea locală a site-ului static. |
| `docs/` | Cercetare, materialele de completat, verificări și capturi. |

Citirea colecțiilor este centralizată în `src/data.mjs`. Un import viitor din GameStats sau Spring Boot poate furniza aceleași structuri JSON către build. Pentru integrarea GameStats, păstrează identificatorii externi în datele sursă și mapează-i la ID-urile stabile ale paginilor. Calendarul, înscrierile și rezultatele folosesc în prezent sursele publice trecute în date.

## Actualizarea conținutului

Salvează fișierele în UTF-8. Dacă generarea detectează diacritice corupte, verifică fragmentul indicat și corectează datele sau șablonul sursă. Fișierele din `dist/` și `.dev/` sunt regenerate automat.

Folosește ID-uri stabile, unice, cu litere mici, cifre și cratime. Pentru valorile traduse, furnizează ambele câmpuri `{"ro":"…","en":"…"}`. Construiește și verifică previzualizarea după editare.

### Evenimente

Adaugă o înregistrare în `data/events.json`, cu `id`, `start`, `type`, `scope`, `city`, `title`, `summary` și `source`. Folosește date ISO cu formatul `AAAA-LL-ZZ`. `end` este ultima zi inclusă. Tipurile sunt `competition`, `training`, `seminar` și `exam`, iar anvergura poate fi `national` sau `international`.

Pentru locație, adaugă `venue` și `address`. Linkul Google Maps folosește `mapsUrl` dacă ai URL-ul exact al sălii, apoi `coordinates` (latitudine, longitudine) sau căutarea după sală, adresă și oraș.

Poți adăuga `registration`, `registrationDeadline` și `documents` cu ID-uri din bibliotecă. Calendarul interpretează data curentă în fusul Europe/Bucharest. Build-ul generează fișiere ICS pentru evenimente de o zi și de mai multe zile.

### Cluburi și instructori

Adaugă un club confirmat în `data/clubs.json`. Câmpurile de bază sunt `id`, `name`, `city` și `county`, unde județul folosește un ID din `data/counties.json`. Profilul acceptă `description`, `address`, `coordinates` ca pereche latitudine și longitudine, `schedule`, `phone`, `email`, `website`, `social`, `logo`, `gallery` cu ID-uri de imagini și `instructors` cu obiecte care conțin `name` și `rank`. Directorul național al instructorilor folosește `data/instructors.json` și câmpurile `name`, `rank` și `bio`.

### Știri, imagini și rezultate

Adaugă o știre în `data/news.json` cu `id`, `date`, `category`, `title`, `summary`, `body` și `source`. Opțional, `image` este ID-ul din `data/gallery.json`. Pune imaginile WebP în `public/assets/images/` și actualizează dimensiunile, textele alternative, autorul, sursa și licența. Rezultatele se păstrează în `data/results.json`, iar materialele video în `data/videos.json`.

### Documente și traduceri

Copiază PDF-urile aprobate în `public/assets/documents/` și adaugă metadatele în `data/documents.json`. Fiecare document are `id`, `category`, `title` și `source`. Pentru PDF local folosește `file` și `size` în octeți. Pentru o resursă externă folosește `url`. Include `updated` și `language` când le cunoști. Categoriile sunt `rules`, `grading`, `forms`, `official` și `coaches`.

Actualizează cheile de interfață în ambele fișiere `locales/ro.json` și `locales/en.json`. Textele editoriale se află în `data/editorial.json`, iar colecțiile au propriile câmpuri RO și EN.

## Publicare

### Render

În [Render Dashboard](https://dashboard.render.com/), alege **New → Blueprint**, conectează repository-ul `SVladut/skif.ro` și selectează ramura `main`. Verifică serviciul `skif-romania` din `render.yaml` și confirmă crearea lui. La fiecare push pe `main`, Render reconstruiește imaginea din `Dockerfile.yml` și publică noua versiune. Node.js generează site-ul cu `npm run build`, iar Nginx servește doar conținutul din `dist/` pe portul indicat de `PORT` (implicit `10000`).

Pentru a testa aceeași imagine local, rulează comenzile de mai jos și deschide [http://localhost:10000/](http://localhost:10000/).

```sh
docker build -f Dockerfile.yml -t skif-romania .
docker run --rm -p 127.0.0.1:10000:10000 skif-romania
```

### Găzduire statică și domeniu

După validarea conținutului și aprobarea publicării, urcă fișierele din `dist/` în rădăcina serviciului de hosting static. Configurează înregistrările DNS și HTTPS pentru domeniul aprobat. Canonical, sitemap și datele structurate folosesc domeniul din `src/layout.mjs`. Dacă adresa aleasă diferă, actualizează valoarea `site` și reconstruiește înainte de publicare. Configurează serviciul să servească `index.html` din fiecare director și `404.html` pentru rute necunoscute. Traseele EN pornesc de la `/en/`.

- [Starea proiectului și pașii următori](PROGRESS.md)
- [Cercetare și decizii](docs/research.md)
- [Materiale de confirmat înainte de publicare](docs/content-needed.md)
- [Captură desktop](docs/capturi/homepage-desktop.png) și [captură mobil](docs/capturi/homepage-mobil.png)

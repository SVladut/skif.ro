# Progres SKIF România

Actualizat la 18 decembrie 2026.

## Etapa 1 · Cercetare și arhitectură

- [x] Inventarierea repository-ului și a resurselor.
- [x] Analiza site-urilor SKIF disponibile și a directorului de afilieri.
- [x] Alegerea identității vizuale, navigației și arhitecturii statice.
- [x] Inventarierea informațiilor oficiale lipsă.

## Etapa 2 · Homepage

- [x] Design system, header, meniu mobil și footer.
- [x] Hero, prezentare, discipline și moștenire.
- [x] Următorul eveniment cu numărătoare inversă, calendar filtrabil, știri și galerie.
- [x] Hartă, căutare de cluburi și afilieri.
- [x] Verificare și finisare desktop și mobil înaintea implementării paginilor secundare.

## Etapa 3 · Pagini editoriale

- [x] Despre, conducere, comisii, instructori, Shotokan, SKIF internațional și contact.
- [x] Traducerea interfeței și a conținutului disponibil în RO și EN.

## Etapa 4 · Funcționalități și colecții

- [x] Calendar lunar și listă, arhivă automată, pagini de eveniment și fișiere ICS.
- [x] Director, hartă pentru cele 42 de unități județene și profiluri de club.
- [x] Articole, rezultate, galerie foto cu tastatură și gesturi, galerie video.
- [x] Bibliotecă PDF cu categorii, filtre, căutare, previzualizare și descărcare.

## Etapa 5 · Calitate

- [x] Metadate individuale, canonical, hreflang, Open Graph, date structurate, sitemap și robots.txt.
- [x] Imagini WebP, fonturi locale, focus vizibil și mișcare redusă.
- [x] Verificări responsive, navigație și interacțiuni în Edge cu Playwright.
- [x] Audit Lighthouse și corectarea numelui accesibil pentru selectorul de limbă.

## Etapa 6 · Predare și pregătire pentru publicare

- [x] Capturi finale pentru [desktop](docs/capturi/homepage-desktop.png) și [mobil](docs/capturi/homepage-mobil.png).
- [x] [Instrucțiuni](README.md) pentru pornire, actualizare, build și hosting static.
- [ ] Introducerea materialelor și datelor naționale validate.
- [ ] Confirmarea domeniului, a găzduirii, a detaliilor de confidențialitate și a acordului pentru publicare.

## Etapa 7 · Revizuire vizuală și navigație

- [x] Homepage fără butonul „Mai jos”. Doar fotografia de deschidere de pe homepage are cercul roșu simplu, fără emblemă suprapusă. Aceeași decizie se aplică versiunii EN.
- [x] Sigla PNG furnizată de beneficiar apare în antet, subsol, pictograma filei și antetul paginilor de evenimente. Pe mobil antetul evenimentelor nu dublează sigla din navigație. Imaginea originală se păstrează în `public/assets/images/skif-romania.png`, încadrată cu CSS.
- [x] Categoriile de evenimente sunt competiții, stagii, seminare și examene. Evenimentele internaționale intră în aceleași categorii. Filtrele de perioadă, an și lună se sincronizează cu navigarea calendarului și pot fi resetate. Tipul și anvergura rămân date ale evenimentului.
- [x] Paginile de detalii includ pictograme pentru dată, locație, tip și termen de înscriere. Pe homepage, în listă și în detalii, Google Maps folosește adresa disponibilă sau localitatea. Vezi câmpurile în [README](README.md).
- [x] Directorul cluburilor reunește căutarea, harta și lista. Navigația secțiunii conține doar „Cluburi” și „Afilierea unui club”. Linkul extern către organizațiile afiliate a fost eliminat din site.
- [x] Am reparat 22 de denumiri de județe afectate de codificarea dublă și literele pierdute în evenimente, invitație și galerie. `src/data.mjs` verifică datele UTF-8. `scripts/build.mjs` aplică verificarea și paginilor HTML înainte de scriere.

## Etapa 8 · Revenire la compoziția inițială a homepage-ului

- [x] Am testat încadrarea ambilor sportivi în cerc. La cererea beneficiarului am revenit la prima variantă, cu fotografia pe fundal și cercul roșu simplu poziționat independent, fără siglă suprapusă.
- [x] În `src/home.mjs` și `public/css/site.css`, `.hero-circle` are pe desktop poziția inițială la 18% de sus și 9% din dreapta. Pe mobil are 14% de sus și 5% din dreapta. Am restaurat și decupajul fotografiei, gradientele, dimensiunea titlului și poziția butoanelor.

## Decizii și context de reluare

- Republicarea folosește un build static Node.js, cu HTML generat, CSS, JavaScript nativ și date JSON. Interfața EN are URL-uri proprii sub `/en/`. `src/data.mjs` este punctul de trecere spre un API ulterior.
- Paleta folosește alb cald, negru și roșu închis cu accente în culorile emblemei. Tipografia combină Barlow Condensed și Inter. Hero-ul ilustrează Shotokan cu o fotografie documentară JKA, iar pagina de credite indică autorii și licențele.
- [Cercetarea](docs/research.md) păstrează sursele, concluziile și deciziile vizuale. [Inventarul de conținut](docs/content-needed.md) păstrează informațiile de cerut. Graful local Graphify a fost actualizat după implementare.
- Verificările DNS pentru site-ul românesc actual au eșuat. Build-ul de producție folosește emblema furnizată și stări editoriale pentru datele în așteptare. Modul de dezvoltare adaugă un profil demonstrativ marcat în fiecare limbă.

## Verificări finale

- Producția conține 108 pagini HTML, inclusiv două pagini de eroare. Testul a verificat 106 rute din sitemap și 135 de destinații locale în total. Dezvoltarea include și cele două versiuni ale profilului demonstrativ.
- În Edge am verificat 13 tipuri de pagini la 15 lățimi între 320 și 2560 px, calendarul lunar, arhiva, filtrele, fișierele ICS și PDF, schimbarea limbii, selecția de județ și galeria. Capturile de la etapa 6 sunt actualizate după revizuire.
- Am verificat codificarea și textul în browser pentru toate cele 110 pagini locale de dezvoltare și cele 108 de producție, inclusiv etichetele hărții. Inter și Barlow Condensed au redat direct toate cele zece caractere „ĂÂÎȘȚăâîșț”. Linkurile către Tokyo includ adresa sălii în toate cele trei locuri.
- Rezultatele Lighthouse 13.9.0 de mai jos provin din auditul inițial al homepage-ului, înainte de etapa 7.

| Profil | Performanță | Accesibilitate | Bune practici | SEO |
| --- | ---: | ---: | ---: | ---: |
| Mobil | 93 | 100 | 100 | 100 |
| Desktop | 100 | 100 | 100 | 100 |

## Următorii pași

1. Confirmă drepturile pentru fotografiile și materialele naționale. Completează registrul cluburilor, conducerea, instructorii, statisticile, rezultatele și datele de contact.
2. Actualizează datele din `data/`, verifică paginile rezultate și aprobă textul de confidențialitate împreună cu detaliile de găzduire.
3. Verifică DNS și HTTPS și publică directorul `dist/` după acord. Pentru GameStats, stabilește modelul de date și sincronizarea după primirea documentației API.

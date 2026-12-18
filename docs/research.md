# Cercetare și direcție vizuală

Repository-ul conținea doar configurația Git. Site-ul indicat de SKIF World pentru România a fost încercat prin HTTP și HTTPS, cu și fără www. Conținutul lui nu a fost disponibil în sesiunea de cercetare. Lista oficială a afilierilor SKIF World confirmă identificarea filialei românești.

| Sursă | Observații și aplicare |
| --- | --- |
| [SKIF World](https://www.skifworld.com/) | Calendarul viitor are poziție vizibilă. Profilul fondatorului, documentele și istoricul competițiilor sunt separate de noutățile sediului central. Punem următorul eveniment după hero. |
| [Italia](https://www.ski-i.it/) | Cele trei componente ale practicii apar pe homepage. Meniul grupează structura, sălile, secretariatul și evenimentele. Folosim un triptic fotografic cu pagini proprii. |
| [SUA](https://skifusa.org/) | Directorul dojo-urilor și resursele tehnice sunt ușor de găsit. Pagina explică rapid relația cu Japonia. Păstrăm acces permanent către cluburi și documente filtrabile. |
| [Franța](https://karate-skif.fr/) | Structură pentru acreditare, conducere, instructori, dojo-uri și program tehnic. Mărturia fondatorului oferă context editorial pentru pagina de moștenire. |
| [Belgia](https://www.skifb.be/) | Are trasee separate pentru înscriere individuală și afilierea unui dojo, cu pagini pentru conducere și arbitraj. Păstrăm traseele distincte. |
| [Elveția](https://www.skisf.ch/) | Calendarul, materialele, dojo-urile și rezultatele au acces direct. Grupăm informațiile pe sarcini. |
| [Scoția](https://skkif.org.uk/) | Accesibil la reverificarea directă. Separă biografiile instructorilor, directorul dojo-urilor și evenimentele. Politicile și statutul se află într-un grup de resurse. |
| [Japonia](https://www.skif.jp/) | Sediul central separă profilurile instructorilor, activitățile tehnice, examenele, rezultatele și cererile. Folosim biografiile oficiale pentru pagina internațională. |
| [Germania](https://www.skid.de/) | Actualizările au format editorial, cu dată, titlu, rezumat și acces la articol. Folosim o grilă de revistă. |
| [Cehia](https://www.skif.cz/) | Versiunile disponibile publică noutăți și informații despre stagii. [Arhiva în engleză](https://karate-skif.cz/en/) include reportaje și buletine de competiție. |
| [Australia](https://www.shotokankarate.com.au/) | La reverificarea directă, site-ul are director de cluburi, calendar, știri și rezultate distincte pe niveluri. Pagina principală trimite la afilieri. |
| [Grecia](https://www.skifhellas-greece.gr/) și [Spania](https://www.skifespana.com/) | Domeniul grec nu a putut fi rezolvat prin DNS. Site-ul spaniol a returnat HTTP 401. |
| [SKIF Europe](https://www.skifeu.com/) | La reverificarea directă sunt vizibile calendarul, conducerea, țările membre, regulile de gradare și legăturile către comisia de arbitraj. |

Analiza externă a folosit meniurile, conținutul, imaginile indexate și structura paginilor accesibile. Comportamentul vizual mobil nu a putut fi inspectat uniform. Proiectul propriu folosește navigație cu tastatură și touch, filtre care se repliază și o hartă cu selector echivalent.

## Decizii

- Alb cald, aproape negru și roșu închis. Emblema furnizată de beneficiar identifică site-ul. Cercul roșu translucid rămâne exclusiv pe fotografia de deschidere a homepage-ului. Titluri Barlow Condensed, text Inter și fotografie documentară Shotokan cu licență deschisă.
- Evenimentele folosesc rânduri cu dată, cluburile folosesc lista și harta în paralel, iar știrile folosesc o grilă editorială. Meniul grupează paginile pe sarcini.
- HTML static generat la build, cu rute RO și EN, date JSON și JavaScript modular pentru interacțiuni. Hostingul public are nevoie doar de conținutul directorului de build.
- Biografia [SKIF Japonia](https://www.skif.jp/hirokazu-kanazawa-soke/) datează fondarea în 1978, în acord cu pagina principală SKIF World. FAQ-ul internațional menționează 1977, astfel că textul precizează sursa cronologiei.
- Calendarul și documentele pornesc de la [SKIF World](https://www.skifworld.com/2027-SKIF-International-Seminar.php), [Federația Română de Karate](https://frkarate.ro/wp-content/uploads/2026/09/FRK-CALENDAR-COMP_2026-ACTUALIZAT-05.09.2026.pdf) și [platforma publică de competiții](https://www.karateprograms.com/competitii/135). O înscriere la o competiție nu confirmă afilierea unui club.


Fotografiile au autori, pagini de origine și licențe pe ruta de credite. Imaginea principală este de la un turneu JKA și ilustrează practica Shotokan. Caracterele 空手道 din secțiunea despre Kanazawa reprezintă termenul Karate-Do, explicat în [resursele sediului central SKIF](https://www.skifworld.com/FAQ.php).

Pentru programul european din septembrie 2027, calendarul folosește datele distincte confirmate în sistemul organizatorului SKI-I. [Cursul de arbitraj](https://www.artimotorie.it/eventodettaglio.php?cCodSaw=IT_000_NAZ_SKI_ITALIA&cFlaTco=C&cNusTaw=00242212&global_platform=SKII) are loc în 15–16 septembrie. [Stagiul tehnic](https://www.skieventi.it/eventodettaglio.php?cCodSaw=IT_000_NAZ_SKI_ITALIA&cFlaTco=C&cNusTaw=00242213) urmează în 17–19 septembrie.

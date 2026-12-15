# Samba — Costa Azul

[Spela direkt](https://ottoesamba-sudo.github.io/Grandtheftsamba/spela/) · [Startmeny](https://ottoesamba-sudo.github.io/Grandtheftsamba/)

Ett fristående 3D-spel på en fiktiv kustö. Spela i liggande läge på iPad eller på dator. Du börjar i en bil på Strandvägen och väljer själv när du vill börja med uppdrag.

## Styrning

| Funktion | Pekskärm | Tangentbord |
| --- | --- | --- |
| Kör eller gå | Vänster styrspak och höger gaspedal | WASD |
| Bromsa och backa | Håll in den breda pedalen | S |
| Handbroms eller hopp | Knappen ovanför bromsen | Mellanslag |
| Spring eller simma snabbt | För styrspaken till kanten | Håll Skift |
| Kliv i eller ur ett fordon | Dörr- eller bilknappen när du står still | E |
| Prata, handla eller öppna en plats | Tryck på namnet som visas | F |
| Titta runt | Dra över spelvärlden | Vänsterpil, högerpil eller dra med musen |
| Mobil eller karta | Telefonen eller minikartan | P eller M |
| Radio | Välj Radio i telefonen | R |
| Vital i närheten | Tryck på Butik vid ett grönt plus | B |
| Använd medkit | Väskan uppe till höger | H |

## Platser och fordon

Öppna **Resor** i mobilen för att komma direkt till en plats. Din bil står kvar där du lämnade den. I **Garage** kan du hämta ditt eget fordon igen. Det går också att välja en plats på **Karta** och följa den gröna rutten. En egen GPS-markering avbryter ett aktivt uppdrag.

- **Sportbilar** tar dig till Vela S och Falcão XR. Vid **Motorcykel** står en Moto R. Det finns fem bilmodeller och en motorcykel att köpa och lackera i Garage.
- **Flygplats** tar dig till Aero 7. Håll gasen intryckt för att lyfta. Farten styr höjden. Bromsa över land för att gå ner.
- **Båthamn** tar dig till bryggan intill motorbåten Maré. Segelbåtarna ute på havet är fasta. Gå ner i vattnet för att simma.
- Gå in genom den öppna entrén i någon av de tolv lokalerna. Tryck på namnet för att använda banken, handla, besöka ett hus eller dansa på Bossa. Klubben och juicebarerna har alkoholfri servering.
- På **Oficina 77** kan du köpa sportmotor, sportdäck och racingrand till din egen bil. Tryck på fordonets skick för reparation. Ett skadat fordon blir långsammare och kan förstöras. Enbart bilar kan välta palmer och lyktstolpar.
- Du kan ta över ett fordon i trafiken när det stannar nära dig. Föraren kliver ur. Polisen kan inleda en jakt vid bilövertagande, kollisioner och kupper. Om polisen hinner i kapp och håller dig stilla får du böter.

## Spelvaluta och uppdrag

I **Uppdrag** finns åtta valfria uppdrag. Välj **Kupper** för tre tidslopp med symbolpussel. Tryck på **Tacka ja** och kör genom första porten. I banker, villor och butiker kan du också acceptera en minikupp på plats. Allt sker med fiktiva symboler och spelvalutan S.

Kör 850 meter på väg utan att skada bilen för 45 S. Tolv solmärken ger 90 S styck. **Plånbok** visar kontanter, bankkonto, smycken och historik. Banken tar emot insättningar och uttag i steg om 50 S.

Fem Vital-butiker har gröna plus på kartan. Ett medkit kostar 25 S och återställer upp till 50 HP. Du kan bära fem. Vid noll HP eller förstört fordon visas WASTED. Du kommer tillbaka vid närmaste Vital och förlorar 50 S, eller de kontanter du har om de är färre. Bankkontot påverkas inte.

I **Klocka** kan du följa speltiden, se enhetens klocka och välja Auto, Dag eller Natt. **Radio** har två stationer med egen musik som genereras i webbläsaren.

## Spela tillsammans

1. Öppna **Vänner** i mobilen och välj **Skapa rum**. Dela koden privat med en vän.
2. Vännen öppnar **Vänner**, skriver in koden och väljer **Anslut**.
3. Öppna **Vänner** i mobilen för att hitta varandra. Värden kan bjuda in till **Strandduellen**. Vännen accepterar i samma app. Starten avbryter era aktiva uppdrag.
4. Använd **Kamera** för att ta en bild i spelet. Skriv ett inlägg i **Onda**. Nya inlägg och gillningar i rummet delas med den andra spelaren och försvinner ur spelet när ni kopplar från.

Det är en tidig version för två vänner. Den som har koden kan ansluta till ett ledigt rum. Dela inga personuppgifter. Direktanslutning med WebRTC kan visa deltagarnas IP-adresser för varandra. Ingen kamera, mikrofon eller inloggning behövs. När du väljer att ansluta hämtas [PeerJS 1.5.4](https://github.com/peers/peerjs) via jsDelivr och [PeerServer Cloud](https://peerjs.com/server/cloud) hjälper spelarna att få kontakt. Båda behöver en fungerande internetanslutning. Vissa nätverk blockerar direktanslutning. Det finns ingen egen reläserver.

Alternativet **Samma wifi** använder en direkt WebRTC-anslutning utan rumstjänst. Värden kopierar en tillfällig inbjudan och gästen kopierar tillbaka en svarstext. Skicka endast texterna privat till varandra. Värden klistrar in svaret och ansluter. Vissa wifi-nät hindrar enheter från att kontakta varandra.

**Två fönster på en enhet** fungerar i samma webbläsarprofil. Ange koden som börjar på L- i det andra fönstret. Låt båda fönstren vara synliga. Bara värdens framsteg sparas. Ladda om gästens fönster efteråt för att spela vidare på egen hand.

Spelarna har varsin vy. Position, fordon, trafiklägen, dygnstid, vänskapslopp och nya inlägg delas. Kollisioner med den andras fordon beräknas lokalt och kan påverkas av fördröjning. Uppdrag, parkerade bilar, polis, plånbok och framsteg är individuella. Spelet fortsätter bakom mobilen i onlineläget. Det finns ingen permanent server eller central kontroll av vinnaren i lopp.

### Sparning och teknik

Uppklarade uppdrag, bästa tider, solmärken, pengar, hälsa, medkits, bilar, inställningar och upp till 14 lokala inlägg lagras i webbläsarens localStorage. Pågående uppdrag, position och rumsinlägg följer inte med efter en omladdning. Tidigare lokala inlägg skickas aldrig till en vän.

Alla modeller byggs av egen geometri i models.js, harbor.js och rides.js. Motorn i engine.js använder WebGL 2 med områdesindelning, återanvända modeller och skuggkartor. Auto anpassar skuggor och upplösning till bildfrekvensen. Långt bort förenklas bilar, byggnader och träd. Vyn bakom mobilen står still i ensamspel. Under **Val** visas den senaste uppmätta bildfrekvensen. Styrkänsligheten påverkar både kameran och bilen. Sparläge minskar ritavståndet, slår av skuggor och begränsar bildfrekvensen till cirka 30 bilder per sekund. Spelfysiken tar steg på 1/120 sekund, oberoende av hur ofta spelet ritar en bild. Utan WebGL 2 ritar en separat arbetstråd om webbläsaren stöder det. Reservläget har enklare material, ljus och hjul utan rotationsanimation. Grafiken är stiliserad. Prestandan beror på enhet och webbläsare.

### Lokal utveckling

Kör `python3 -m http.server 8080` i projektmappen och öppna [localhost](http://localhost:8080). Ingen byggprocess behövs.

Kör `node tests/raster.cjs` för att kontrollera reservgrafiken. Kör `node tests/smoke.cjs` med Node 22 eller senare. Testet använder förenklade DOM- och grafikobjekt. Det kontrollerar bland annat butiker, medkits, kupper, återstart, styrning, flyg, simning, dörrar, detaljnivåer, uppdragssteg, fordonsbyte och meddelanden mellan två simulerade klienter. Det testar inte webbläsarens grafikdrivrutin, internetanslutning eller verklig iPad-prestanda.

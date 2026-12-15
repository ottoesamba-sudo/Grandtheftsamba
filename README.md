# Grandtheftsamba

## Samba — Costa Azul

Ett eget, webbaserat 3D-spel på en fiktiv kustö. Spela i liggande läge på en iPad eller på dator. WebGL 2 rekommenderas. En enklare 3D-renderare används automatiskt om det saknas.

**[Öppna spelet på GitHub Pages](https://ottoesamba-sudo.github.io/Grandtheftsamba/)**

### Kom igång

Välj **Spela**. Följ portarna längs strandvägen, tjäna spelvalutan S och lås upp en terrängbil eller tävlingsbil. Tryck på ett uppdrag för att välja ett annat eller avbryta och utforska ön. De tolv gula solmärkena ger extra S.

| Funktion | Pekskärm | Tangentbord |
| --- | --- | --- |
| Kör eller gå | Vänster styrspak och höger gaspedal | WASD eller piltangenter |
| Bromsa och backa | Håll in den breda pedalen | S |
| Handbroms eller hopp | Knappen ovanför bromsen | Mellanslag |
| Kliv i och ur en bil | Stanna och tryck på dörren | E |
| Titta runt | Dra över spelvärlden | Dra med musen |
| Mobil eller karta | Telefonen eller minikartan | P eller M |
| Butik i närheten | Stanna vid grönt plus och tryck på Butik | B |
| Använd medkit | Väskan uppe till höger | H |
| Stjärnjakt till fots | Blixten | F |
| Paus | Pausknappen | Esc |

På stranden kan du simma. Gå fram till en parkerad bil för att låna den. Hämta din egen bil från **Garage**. Du kan välja mellan åtta lacker. Om du fastnar finns **Tillbaka till vägen** i spelmenyn. I mobilen under **Val** kan du ändra grafik, styrkänslighet, ljud, kameravstånd och tid på dygnet. Välj **Hög** för skarpast bild på en snabb enhet. **Auto** anpassar upplösningen under körning. Styrningen börjar i **Direkt** och kan ändras till **Mjuk** eller **Snabb**. Både ensamspel och onlinespel använder hela spelvyn.

### Hälsa och stjärnjakt

Du börjar med 100 HP. Hårda krockar utanför Strandduellen kostar hälsa. När hälsan når noll återvänder du till närmaste Vital med full hälsa. Pågående tidtagning för ett sololopp startar då om.

Fem Vital-butiker har gröna plus på kartan. Den första ligger till vänster på strandvägen, strax efter starten. Stanna nära disken till fots eller i bil och öppna **Butik**. Ett medkit kostar 25 S, återställer upp till 50 HP och tar en av fem platser i väskan. Med full hälsa eller tom väska öppnar väskknappen butiksinformationen. Välj **Närmaste butik** på kartan för att få en GPS-markering. Då avbryts ditt uppdrag.

Till fots dyker det upp rosa stjärnor längs strandpromenaden och vid butikerna. Blixtknappen skickar ett arkadskott med ljus och ljud. En stjärna i bild inom 28 meter ger 10 S och kommer tillbaka efter 24 sekunder. Effekten gäller bara stjärnorna och visas lokalt.

### Spela tillsammans på olika enheter

1. Välj **Spela med en vän** och **Skapa rum**. Dela koden privat med den du vill spela med.
2. Vännen öppnar spelet, väljer **Spela med en vän**, skriver in koden och väljer **Anslut**.
3. Öppna **Vänner** i mobilen för att hitta varandra. Värden kan bjuda in till **Strandduellen**. Vännen accepterar i samma app. Starten avbryter era aktiva uppdrag.
4. Använd **Kamera** för att ta en bild i spelet. Skriv ett inlägg i **Onda**. Nya inlägg och gillningar i rummet delas med den andra spelaren och försvinner ur spelet när ni kopplar från.

Det är en tidig version för två vänner. Den som har koden kan ansluta till ett ledigt rum. Dela inga personuppgifter. Direktanslutning med WebRTC kan visa deltagarnas IP-adresser för varandra. Ingen kamera, mikrofon eller inloggning behövs. När du väljer att ansluta hämtas [PeerJS 1.5.4](https://github.com/peers/peerjs) via jsDelivr och [PeerServer Cloud](https://peerjs.com/server/cloud) hjälper spelarna att få kontakt. Båda behöver en fungerande internetanslutning. Vissa nätverk blockerar direktanslutning. Det finns ingen egen reläserver.

Spelarna delar position, trafiklägen, dygnstid, ett vänskapslopp och nya inlägg. Var och en har egna uppdrag, parkerade bilar och framsteg. Spelarna kan köra genom varandra. Menyn stoppar inte onlinespel. Ingen server kontrollerar vinnaren, så väldigt jämna lopp kan ge olika resultat vid nätverksfördröjning.

### Sparning och teknik

Uppklarade uppdrag, bästa tider, solmärken, pengar, hälsa, medkits, bilar, inställningar och upp till 14 lokala inlägg lagras i webbläsarens localStorage. Pågående uppdrag, position och rumsinlägg följer inte med efter en omladdning. Tidigare lokala inlägg skickas aldrig till en vän.

Alla modeller byggs av egen geometri i models.js. Motorn i engine.js använder WebGL 2 med områdesindelning, återanvända modeller och skuggkartor. Auto anpassar skuggor och upplösning till bildfrekvensen. Långt bort förenklas bilar, byggnader och träd. Vyn bakom mobilen står still i ensamspel. Under **Val** visas den senaste uppmätta bildfrekvensen. Styrkänsligheten påverkar både kameran och bilen. Sparläge minskar ritavståndet, slår av skuggor och begränsar bildfrekvensen till cirka 30 bilder per sekund. Spelfysiken tar steg på 1/120 sekund, oberoende av hur ofta spelet ritar en bild. Utan WebGL 2 ritar en separat arbetstråd om webbläsaren stöder det. Reservläget har enklare material, ljus och hjul utan rotationsanimation. Grafiken är stiliserad. Prestandan beror på enhet och webbläsare.

Det här är ett mindre fristående spel med åtta uppdrag, tre bilmodeller, fri körning och en mobil. Det saknar bland annat byggnadsinteriörer och en permanent delad värld.

### Lokal utveckling

Kör `python3 -m http.server 8080` i projektmappen och öppna [localhost](http://localhost:8080). Ingen byggprocess behövs.

Kör `node tests/raster.cjs` för att kontrollera reservgrafiken. Kör `node tests/smoke.cjs` med Node 22 eller senare. Testet använder förenklade DOM- och grafikobjekt. Det kontrollerar bland annat butiker, medkits, stjärnor, styrning, detaljnivåer, uppdragssteg, fordonsbyte och meddelanden mellan två simulerade klienter. Det testar inte webbläsarens grafikdrivrutin, internetanslutning eller verklig iPad-prestanda.

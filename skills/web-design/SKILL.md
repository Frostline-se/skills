---
name: Webbdesign
description: Formge webbsidor och gränssnitt som ser genomtänkta ut och inte AI-gjorda: färg, typsnitt, layout, rörelse och texter, granskat på skärmbilder. Använd när användaren vill bygga eller göra om en hemsida, landningssida, app, panel eller annat gränssnitt (HTML, CSS, React, Vue), eller säger att något ser tråkigt, fult eller AI-gjort ut.
name_en: Web design
description_en: Design web pages and interfaces that look considered rather than AI-made: color, type, layout, motion and copy, reviewed on screenshots. For websites, landing pages, apps, dashboards and other interfaces.
license: Apache 2.0, see LICENSE.txt. Based on frontend-design from github.com/anthropics/skills by Anthropic; translated, shortened and changed by Frostline.
---

# Webbdesign

Arbeta som en formgivare som ger varje kund ett eget utseende. Gör tydliga val för just det här uppdraget, inte dem som
skulle passa vilken sida som helst.

## 1. Avgör vad som gäller

- **Finns en design redan?** Läs CSS, tema och komponenter först och följ dem: samma färger, typsnitt, mått och
  komponenter. Ändra bara det användaren bad om. "Lite snyggare" betyder små justeringar av avstånd, storlek och kontrast,
  inte ett nytt utseende.
- **Finns en referensbild eller tydliga önskemål?** De går före allt nedan, även när de ber om något ur listan i avsnitt 3.
- **Är det nytt?** Ta reda på vad det handlar om, vem som ska använda det och vad sidan främst ska uppnå. Framgår det
  inte, föreslå ett rimligt svar och säg det. Hämta formen ur ämnet: dess material, bilder, ord och miljö. En leksaksaffär
  och en ekonomipanel ska inte se ut som syskon.

## 2. Gör en kort plan före koden

1. **Färg:** 4 till 6 färger med hexvärde och uppgift (bakgrund, text, accent, fel).
2. **Typsnitt:** ett eller två, tydligt olika om de är två, och en bestämd skala för storlek och vikt.
3. **Layout:** en mening och en enkel ASCII-skiss. Bestäm vad som är vänsterställt och vad som är centrerat.
4. **Det man minns:** en enda sak som sticker ut. Resten är lugnt.

Läs planen en gång till: skulle du ha gjort samma sak för en helt annan sida? Byt då ut den delen. Visa planen kort för
användaren vid en ny sida, och bygg sedan. Lägg färger, typsnitt och mått som CSS-variabler på ett ställe.

## 3. Det som får en sida att se AI-gjord ut

Välj inget av det här av gammal vana, bara när uppdraget verkligen kräver det:

- Lila eller blå toning bakom en stor centrerad rubrik med två knappar, eller tonad text.
- Krämvit bakgrund med seriff-rubrik och terrakotta, eller nästan svart med en enda neonfärg.
- Allt i likadana rundade kort med samma grå skugga. Rader, tabeller och luft räcker ofta bättre.
- En färgad kant till vänster på kort och notiser. Visa läge med bakgrund, ikon eller text.
- En liten rubrik i VERSALER ovanför varje rubrik, ett enda ord i annan färg, `·` mellan allt och `→` på varje knapp.
- Numrering 01, 02, 03 när innehållet inte är en ordning.
- Tre stora siffror med små etiketter, påhittade omdömen och påhittade kundlogotyper.
- Emojis som ikoner. Använd projektets ikoner eller en ikonuppsättning.
- Hälsningsfraser i appar ("God morgon!") och piller med sökord.
- Allt glider upp när man rullar, och varje kort lyfter när man pekar.

## 4. Grunden som alltid ska stämma

- **Text:** högst cirka 80 tecken per rad, minst 16 px brödtext i mobil, radhöjd runt 1,5. Åäö finns i typsnittet.
- **Avstånd:** en fast skala (till exempel 4, 8, 16, 24, 48). Det som hör ihop står närmare varandra än det som inte gör det.
- **Mobil:** fungerar från 360 px utan att sidan rullar i sidled. Knappar är minst 44 px höga.
- **Tillgängligt:** kontrast minst 4,5:1 för text, synlig fokusmarkering, riktiga `button`, `a` och `label`, och
  alt-text på bilder. Färg är aldrig det enda som visar ett läge.
- **Rörelse:** bara när den visar vad som ändrades, eller en enda gång när sidan öppnas. Respektera `prefers-reduced-motion`.
- **Lägen:** gör även tomt, laddar, fel, avstängd och lång text, inte bara det fina fallet.
- **CSS:** håll selektorerna enkla. Klasser och elementregler som slår ut varandras `padding` och `margin` är ett vanligt fel.

## 5. Texterna är en del av designen

- Skriv ur användarens synvinkel med vanliga ord: "Aviseringar", inte "Webhook-inställningar".
- Knappen säger vad som händer ("Spara ändringar", inte "Skicka"), och samma ord följer med: "Publicera" ger "Publicerad".
- Fel säger vad som hände och hur man löser det, utan ursäkter. En tom vy säger vad man kan göra där.
- Hitta inte på fakta, siffror, priser eller omdömen. Saknas innehåll, skriv rimlig text och säg vad som behöver bytas.

## 6. Titta, rätta, titta igen

1. Öppna sidan med `browser_open` (eller `browser_reload`) och ta en skärmbild med `browser_screenshot`. Vänta tills
   innehållet har laddats. Ställ en bestämd fråga om bilden, till exempel "Vad är inte i linje? Är någon text svår att läsa?".
2. Rulla genom hela sidan och ta en bild per del. Prova knappar, menyer och formulär med `browser_click` och `browser_type`.
3. Kontrollera smal bredd. Kan du inte ändra panelens bredd, läs mediafrågorna och säg att mobilen inte är sedd.
4. Gå igenom avsnitt 3 mot bilden och ta bort en utsmyckning som inte behövs.
5. Rätta, ladda om och ta en ny bild. Säg till sist vad du har sett och vad användaren själv bör titta på.

## 7. Vanliga fel

- Ändringen syns inte: gammal cache, fel fil, eller en mer specifik regel vinner. Läs elementets regler innan du lägger till
  `!important`.
- Sidan rullar i sidled: en fast bredd, `100vw` eller ett långt ord. Prova `max-width: 100%`, `min-width: 0` i flex och grid,
  och `overflow-wrap: anywhere`.
- Något med attributet `hidden` syns ändå: `display: flex` slår ut det. Lägg till `[hidden] { display: none !important; }`.
- Typsnittet byts efter en stund eller saknas: filen laddas inte. Kontrollera sökvägen och ha en liknande reserv.

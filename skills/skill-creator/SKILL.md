---
name: Skapa skills
description: Skapa egna skills till Frostline AI och förbättra dem som finns, från idé till provad och installerad skill. Använd när användaren vill göra en skill, spara ett arbetssätt så att det går att återanvända ("gör en skill av det här", "så här vill jag alltid ha det"), ändra en skill, eller undrar varför en skill inte används eller ger fel resultat.
name_en: Skill creator
description_en: Create your own skills for Frostline AI and improve the ones you have, from idea to tested and installed. For turning a way of working into a skill, changing a skill, or finding out why a skill is not used or gives the wrong result.
license: Apache 2.0, see LICENSE.txt. Based on skill-creator from github.com/anthropics/skills, Copyright 2026 Anthropic, PBC; rewritten in Swedish, shortened and changed by Frostline.
---

# Skapa skills

En skill är en instruktion som AI:n läser när en uppgift passar. Den ska ge det AI:n inte redan vet: användarens
arbetssätt, regler, mallar och fällor. Ta reda på var användaren är (idé, utkast eller en skill som krånglar) och börja där.
Använd vanliga ord och förklara begrepp som frontmatter kort om användaren inte verkar van.

## 1. Ta reda på vad skillen ska göra

Säger användaren "gör en skill av det här", hämta svaren ur chatten först: stegen, verktygen, det användaren rättade och hur
resultatet såg ut. Fråga bara om det som saknas, högst tre frågor åt gången:

1. Vad ska AI:n klara med skillen som den gör fel eller olika i dag?
2. Vad skriver användaren när den ska användas? Be om ett par riktiga exempel.
3. Hur ser ett bra resultat ut? Be om en fil eller text som blev rätt.
4. Vad får aldrig hända, och vilka undantag finns?

Läs exempelfilerna och projektet innan du skriver. Behövs ingen skill, säg det: gäller regeln bara ett projekt hör den
hemma i projektets `FROSTLINE.md`, och en enda mening räcker ofta som minne.

## 2. Skriv SKILL.md

Skapa `<id>/SKILL.md` i projektmappen. Ligger det redan en mapp med det namnet, läs den först och skriv inte över den.

```markdown
---
name: veckorapport
description: Skriver veckorapporten ur projektets anteckningar, med rubriker och ton som chefen vill ha. Använd när användaren ber om en veckorapport, en sammanfattning av veckan eller "det vanliga till måndag".
---

# Veckorapport

1. Läs anteckningarna i `anteckningar/` från de senaste sju dagarna.
2. Skriv högst en sida efter mallen nedan. Chefen läser i mobilen, så det viktigaste står först.
3. Saknas uppgifter för en dag, skriv det i rapporten. Hitta inte på.
```

- **name** blir kommandot (`/veckorapport`): små bokstäver, siffror och bindestreck, utan å, ä och ö.
- **description** avgör om skillen används. AI:n ser bara den tills skillen läses, så skriv både vad skillen gör och när den
  ska användas, med ord som användaren faktiskt skriver. Högst 500 tecken på en rad. Undvik kolon följt av mellanslag.
- **Instruktionerna** kommer sist, i den ordning arbetet görs.

## 3. Så blir instruktionerna bra

- Skriv uppmaningar: "Läs", "Kontrollera", "Fråga". Ett steg, en sak.
- **Förklara varför.** "Högst en sida, chefen läser i mobilen" fungerar i fler lägen än "ALDRIG mer än en sida".
- Ta bort det AI:n gör rätt ändå. Allmänna råd som "var noggrann" gör bara texten längre.
- Visa ett exempel på rätt resultat när formen är viktig. Det säger mer än en lång beskrivning.
- Skriv för alla framtida uppgifter, inte bara exemplet i chatten. Byt ut namn och datum mot vad de står för.
- Säg vad som gäller när något saknas eller går fel, och hur resultatet kontrolleras.
- Håll den under cirka 200 rader. Lägg långa listor och mallar i egna filer i samma mapp, och skriv i SKILL.md när var och
  en ska läsas. Bara de första 40 000 tecknen i en fil läses.
- Gör AI:n om samma beräkning eller filbygge varje gång, lägg ett färdigt skript i mappen och säg hur det körs.
- Lägg aldrig in lösenord, nycklar eller andras uppgifter. Skillen får inte göra något som dess beskrivning döljer.

## 4. Prova före installationen

1. Skriv två eller tre uppgifter så som användaren själv skulle skriva dem, minst en som är otydlig eller ovanlig. Visa dem
   och fråga om de stämmer.
2. Bestäm före provet vad som ska vara sant i resultatet, till exempel "högst en sida" och "inget påhittat datum".
3. Gör uppgifterna genom att följa filen ord för ord. Fyll inte i sådant du bara vet från chatten: saknas det i filen är det
   ett fel i skillen. Spara resultaten i en egen provmapp, inte bland användarens filer.
4. Jämför med kraven, rätta och prova igen. Visa resultaten för användaren. Smak och ton avgör användaren, inte du.
5. Pröva beskrivningen: skriv tre meningar som ska starta skillen och tre närliggande som inte ska det. Skulle du välja rätt
   med bara beskrivningen framför dig?

Du skrev skillen själv, så provet är snällt. Säg det, och be användaren göra provet i avsnitt 5.

## 5. Installera

Du kan inte installera skillen åt användaren. Skriv inte direkt i appens egen mapp, då hamnar den utanför listan över tillägg.

1. **Bara SKILL.md:** användaren öppnar Tillägg → Lägg till → Ladda upp fil och väljer filen. Säg hela sökvägen.
2. **Flera filer:** packa mappen först och ladda upp zip-filen. Kör i mappen ovanför:

   ```powershell
   Compress-Archive -Path veckorapport -DestinationPath veckorapport.zip -Force
   ```

3. Det riktiga provet: en **ny chatt**, först med `/veckorapport` och en uppgift, sedan samma uppgift utan kommandot för att
   se om skillen väljs av sig själv.

Föreslå att ta bort provmappen när skillen är installerad, men spara mappen med skillen. Den behövs vid nästa ändring.

## 6. Förbättra en skill som finns

1. Läs den nuvarande texten med `use_skill`, och be om ett exempel där det blev fel.
2. Avgör var felet ligger:
   - **Den används inte:** beskrivningen saknar orden användaren skrev. Ändra den, inte instruktionerna.
   - **Den används för ofta:** beskrivningen är för bred. Skriv vad den inte gäller.
   - **Ett steg hoppas över:** det ligger långt ner, är vagt eller säger emot ett annat steg. Flytta eller förklara det.
   - **Fel resultat:** ett exempel eller en kontroll saknas.
3. Rätta orsaken, inte bara det enda exemplet, och ta bort något som inte behövs. Prova det gamla exemplet och ett nytt.
4. Byt ut den: en skill gjord med Skapa skill ändras med Ändra under Dina tillägg. En uppladdad avinstalleras först och laddas
   sedan upp igen, annars får den nya `-2` efter namnet. Behåll samma `name`.

Skills som är Made by Frostline uppdateras av sig själva. Vill användaren ändra en sådan, gör en egen med ett annat namn.

## 7. Vanliga fel

- **"Hittade ingen SKILL.md":** filen heter `SKILL.md.txt`, eller så är fel mapp packad.
- **Namn och beskrivning saknas:** filen måste börja med `---` på första raden, och huvudet måste sluta med `---`.
- **Kommandot syns inte:** skriv `/` och början på namnet. Kontrollera under Dina tillägg att skillen är installerad.
- **En annan skill används i stället:** beskrivningarna liknar varandra. Skriv i båda vad som skiljer dem åt.
- **Skillen gör ingen skillnad:** samma uppgift blir lika bra utan den. Lägg till det som är eget för användaren, eller ta bort den.

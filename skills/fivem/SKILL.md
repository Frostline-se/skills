---
name: FiveM
description: Skapa och felsöka FiveM-resurser (GTA V-servrar) i Lua, JavaScript eller C#. Använd när användaren bygger ett skript, en NUI-meny, ett jobb, en karta eller en MLO (interiör, även med Blender och Sollumz) för en FiveM-server, konverterar till GTA V Enhanced, arbetar med fxmanifest.lua, server.cfg, ESX, QBCore eller ox_lib, eller felsöker en resurs som inte startar.
name_en: FiveM
description_en: Create and debug FiveM resources (GTA V servers) in Lua, JavaScript or C#: scripts, NUI menus, jobs, maps and MLO interiors, fxmanifest.lua, server.cfg, ESX, QBCore and ox_lib.
---

# FiveM-resurser

En FiveM-server består av resurser: en mapp med en `fxmanifest.lua` och skripten den pekar på. Läs alltid
projektet först (fxmanifest, server.cfg om den finns, vilka ramverk som används) och följ det som redan finns. Blanda
aldrig ihop ramverk: en server med QBCore ska inte få ESX-kod.

## 1. Struktur

```
resources/[egna]/min_resurs/
  fxmanifest.lua
  client/main.lua   server/main.lua   shared/config.lua
  html/index.html      (bara för NUI)
  stream/              (modeller, texturer, kartfiler)
```

```lua
fx_version 'cerulean'
game 'gta5'

shared_scripts { 'shared/config.lua' }
client_scripts { 'client/*.lua' }
server_scripts { 'server/*.lua' }
```

- `fx_version 'cerulean'` och `game 'gta5'` behövs alltid. All Lua körs som 5.4; `lua54 'yes'` i äldre resurser
  gör ingen skada men behövs inte.
- Beroenden: `dependencies { 'oxmysql', 'ox_lib' }`. Bibliotek laddas ofta med `shared_scripts { '@ox_lib/init.lua' }`
  eller `@qb-core/shared/locale.lua`: läs hur resten av servern gör.
- Resursen startas med `ensure min_resurs` i server.cfg. Ordningen spelar roll: beroenden före.

## 2. Klient och server

- Klientkod körs hos varje spelare och kan ändras av fuskare. Allt som rör pengar, föremål, behörighet eller
  andra spelare avgörs på servern.
- Händelser: klienten skickar med `TriggerServerEvent('min_resurs:server:kop', id)`. Servern registrerar med
  `RegisterNetEvent('min_resurs:server:kop', function(id) ... end)` och läser avsändaren ur `source` direkt
  (`local src = source`). Servern svarar med `TriggerClientEvent('namn', src, data)` (`-1` = alla).
- Validera ALLT från klienten på servern (typ, rimliga värden, avstånd, råd, behörighet). Lita aldrig på ett pris,
  ett belopp eller en koordinat som klienten skickar.
- Spara data på spelarens identifierare (license), inte på server-id. I Enhanced får nästa spelare ett ledigt id direkt, så
  städa allt som hör till `source` i `playerDropped`.
- Statebags (`Player(src).state`, `GlobalState`) som andra litar på sätts bara av servern. Exporter:
  `exports('hamta', function(...) end)` och `exports.min_resurs:hamta(...)`. En export får
  inte vänta (`Wait`): starta en `CreateThread` i den och svara direkt.

## 3. Loopar och prestanda

- `Wait(0)` i en loop bara när något måste ritas eller kollas varje bildruta nära en plats; annars `Wait(500)` eller
  mer. `PlayerPedId()` i stället för `GetPlayerPed(-1)`, och spara inte ped-handles länge (de byts vid respawn).
- Mät med `resmon 1` i F8-konsolen. En resurs bör ligga runt 0.00-0.02 ms i vila.

## 4. Kommandon, behörighet, inställningar och databas

- Kommandon med `RegisterCommand`; kolla `IsPlayerAceAllowed(source, 'min_resurs.admin')` när `source > 0`, och ge
  behörigheten i server.cfg: `add_ace group.admin min_resurs.admin allow`.
- Konfiguration i `shared/config.lua` eller convars (`GetConvar('min_resurs_x', 'standard')`). Nycklar, lösenord,
  webhookadresser och anslutningssträngar hör hemma i server.cfg (aldrig `setr`, delade filer eller klientkod) och
  skrivs aldrig ut.
- Databas (oftast oxmysql): alltid parametrar, och ändringar som ska vara atomära i samma fråga:

```lua
MySQL.update.await('UPDATE konton SET pengar = pengar - ? WHERE id = ? AND pengar >= ?', { pris, id, pris })
```

## 5. NUI (menyer i HTML)

- I fxmanifest: `ui_page 'html/index.html'` och `files { 'html/index.html', 'html/*.js', 'html/*.css' }`.
- Lua till sidan: `SendNUIMessage({ action = 'oppna' })`; sidan lyssnar med `window.addEventListener('message', ...)`.
- Sidan till Lua: ``fetch(`https://${GetParentResourceName()}/stang`, { method: 'POST', body: '{}' })`` och i Lua
  `RegisterNUICallback('stang', function(data, cb) SetNuiFocus(false, false) cb('ok') end)`. Glöm inte `cb`.
- `SetNuiFocus(true, true)` när menyn öppnas och `SetNuiFocus(false, false)` när den stängs, även med Esc.
- En sida når bara sin egen resurs callbacks i Enhanced (strict mode är på). Gå via en export för att nå en annan resurs.
- `backdrop-filter` blir svart i NUI: använd en halvgenomskinlig bakgrund.

## 6. Kartor, modeller och MLO

Strömmade filer (`.ydr`, `.ytd`, `.yft`, `.ybn`, `.ymap`, `.ytyp`) laddas automatiskt. Legacy (Gen8) och Enhanced
(Gen9) har olika format: Gen8 i `stream/`, Gen9 i `stream_enhanced/` (finns den mappen läser Enhanced bara den).
Konvertera med ett verktyg (Alchemist, Sollumz); att flytta eller döpa om filen räcker aldrig. En kartresurs har
`this_is_a_map 'yes'`.

```lua
this_is_a_map 'yes'
files { 'stream/min_mlo.ytyp', 'min_timecycle.xml' }
data_file 'DLC_ITYP_REQUEST' 'stream/min_mlo.ytyp'      -- en rad per ytyp; stream_enhanced/ för Gen9
data_file 'TIMECYCLEMOD_FILE' 'min_timecycle.xml'      -- bara om rummen har egna timecycles
```

En MLO (en interiör man kan gå in i) består av flera filer som måste beskriva samma väggar och öppningar:

| Del | Innehåll |
|---|---|
| `.ytyp` | `CMloArchetypeDef`: entiteter, rum, portaler (mellan rum och ut till rum 0 `limbo`), entity sets |
| `.ymap` | `CMloInstanceDef`: var interiören står i världen |
| `.ydr`, `.ytd` | modeller och texturer |
| `.ybn` | kollision, ytmaterial och rummens nummer |

### Arbetsgång

1. Ta reda på plats, funktion, stil, spelversion och senaste levererade version. Är det en lagning: rätta bara de
   filer som berörs, i en ny version, och bygg inte om resten.
2. Bestäm ett koordinatsystem (MLO:ns nollpunkt, världsposition, vridning) och använd samma i karta, kollision och skript.
3. Planera rum, gångvägar, dörrar och siktlinjer före detaljerna. Behåll byggnadens fasad om inget annat sägs, och mät
   fönster och pelare innan rummens mått bestäms.
4. Bygg skal, väggar och skyltar själv, men möblera i första hand med spelets egna props: de passar stilen och kostar
   mindre. Hitta aldrig på propnamn, slå upp dem. Kolla höjd, vändning, fri gångväg och om propen har egen lampa eller
   saknar kollision.
5. Exportera, läs tillbaka de exporterade filerna (Sollumz, CodeWalker) och kontrollera rum, portaler, texturer och
   kollision där. Att exporten gick bra, eller en bild ur Blender, visar inte att det fungerar i spelet.

### Regler som förhindrar vanliga fel

- Portaler: plana fyrhörningar som täcker hela öppningen, med rätt hörnordning och rätt rum på var sida. Flyttas en vägg
  ändras modell, kollision, rum och portal tillsammans. Tas en entitet bort eller byter plats måste indexen i rum och
  portaler räknas om.
- En prop har en ägare: MLO-entitet, inbakad i rummets modell eller skapad av skript, aldrig två samtidigt.
- Kollision: enkla volymer, inte en per list. Lämna dörröppningen fri; dörren har sin egen kollision. Att dölja det gamla
  huset tar inte bort dess kollision: kolla även världens `.ybn`, med prefixen `hi@` och `ma@`, också under utskjutande tak.
- Skicka bara med en ändrad kopia av spelets egna filer när något i den verkligen har ändrats. En omexporterad men
  oförändrad `.ybn` kan göra grannhusen suddiga på nära håll.
- Ljus: vertexfärgen styr ljus i spelet (grönt = artificiellt ljus, blått = månljus), så helt vita ytor kan lysa på
  natten. Kolla den, dubbla lampor och emissive innan exponeringen ändras. Ändra en sak i taget, jämför dag och natt.
- Texturer: samma textur i många modeller läggs i en gemensam `.ytd`, inte inbäddad i varje. `AddReplaceTexture` når bara
  texturer i en `.ytd`, inte inbäddade.
- Skärmar (DUI): egen textur per skärm. Vänta på `IsDuiAvailable`, skapa den körbara texturen en gång (inte varje bildruta)
  och städa med `RemoveReplaceTexture` och `DestroyDui` när resursen stoppas.
- Entity sets: `GetInteriorAtCoords`, `ActivateInteriorEntitySet` eller `DeactivateInteriorEntitySet`, sedan `RefreshInterior`.

## 7. Prova

- Serverkonsolen (eller txAdmin): `refresh` och `ensure min_resurs`; läs felen direkt efter start. Klientens fel syns
  i F8-konsolen. Ändrade ytyp- och kollisionsfiler syns ofta först när klienten ansluter igen.
- Laddar resursen en fil från en annan (`@annan/fil.lua`) och den filen ändras: starta om den andra först.
- Du kan inte starta spelet själv. Säg vad användaren ska prova i spelet och vad hen ska titta efter i konsolerna.

## 8. Vanliga fel

- Händelsen saknar `RegisterNetEvent` (ignoreras), fel sökväg i fxmanifest, en server-native på
  klienten eller tvärtom (natives på docs.fivem.net), `source` läst efter en `Wait`, eller en resurs som startar före
  sitt beroende. "attempt to yield across a C-call boundary": en `Wait` i en export. NUI som inte svarar: `cb` anropas aldrig, eller filen saknas i `files`.
- Egen kamera syns inte: `SetCamActive(cam, true)` saknas före `RenderScriptCams`.
- MLO, rum osynliga eller blinkar: portalerna stämmer inte (fel rumsnummer, fel hörnordning, täcker inte öppningen)
  eller entiteten ligger i fel rum. Interiören syns inte alls: ytypen saknar `DLC_ITYP_REQUEST` eller arketypens
  namn i ymap stämmer inte.
- MLO, man faller igenom eller går genom väggar: kollisionen saknas, har fel namn eller version, eller originalhusets
  kollision ligger kvar där öppningen ska vara.
- Grannhus suddiga eller borta sedan en version: lista vilka filer den versionen lade till och vilka som täcker platsen,
  innan du gissar. Hittas inget, ta bort halva ändringen i taget.
- Krasch när man närmar sig: fel sorts arketyp eller instans (en MLO placerad som vanlig entitet eller tvärtom),
  filer för fel spelversion, eller en modell vars textur saknas.

## 9. Så gör vi i Frostline

Följ projektets egna mönster först. Saknas sådana, skriv så här:

- Egna resurser heter `flrp-<sak>` (gemener, bindestreck) och ligger i `[flrp]`. Egna modeller får prefixet `flrp_`.
- fxmanifest har `name`, `version` (höjs vid varje ändring) och en `description` om vad resursen gör.
- Mappar: `client/`, `server/`, `shared/` (config.lua, konstanter, felkoder), `locales/` (en fil per språk som
  returnerar en tabell), `web/` för NUI (byggd till `web/dist`), `migrations/`, `tests/` för självtester och
  `stream_enhanced/` för Enhanced-filer. Varje resurs har en README.md på svenska: vad den gör, installation,
  startordning, exporter och händelser.
- Inställningar i en global `Config` i config.lua, med kommentarer.
- Händelser heter `resurs:server:handling` eller `resurs:client:handling`, och de som andra resurser använder
  beskrivs överst i filen.
- Servern bestämmer: behörighet kollas där, pengar och föremål ändras i atomära frågor, och resursen skapar och
  uppgraderar sina egna tabeller (prefixade med resursens namn) när den startar.
- Valfria resurser anropas bara när `GetResourceState(namn) == 'started'`, inuti `pcall`, och med en reserv (till
  exempel spelets egen notis) om de saknas. Kommentarer på svenska.

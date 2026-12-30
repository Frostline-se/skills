---
name: CS2-plugin
description: Skriva plugin till Counter-Strike 2-servrar i C# med CounterStrikeSharp (på Metamod), sätta upp en testserver, och bygga kartor med CS2 Workshop Tools och Hammer. Använd när användaren gör ett CS2-plugin, ändrar serverinställningar (cfg), felsöker ett plugin efter en uppdatering, eller arbetar med en egen karta.
name_en: CS2 plugins
description_en: Write plugins for Counter-Strike 2 servers in C# with CounterStrikeSharp, set up a test server, and build maps with the CS2 Workshop Tools and Hammer.
---

# CS2: plugin och kartor

Läs projektet först: .csproj, pluginklassen och configfilerna, eller kartans mapp.

## 1. Servern och CounterStrikeSharp

- En testserver installeras med SteamCMD: `steamcmd +force_install_dir C:\cs2-server +login anonymous +app_update 730 validate +quit`.
- Metamod:Source 2.x läggs i `game/csgo/addons/metamod`, och `game/csgo/gameinfo.gi` får raden
  `Game csgo/addons/metamod` direkt under `Game_LowViolence csgo_lv`. CS2-uppdateringar skriver ofta över filen: lägg in
  raden igen när `meta list` ger "Unknown command".
- CounterStrikeSharp läggs i `game/csgo/addons/counterstrikesharp` (första gången versionen `with-runtime`; Windows
  behöver också Visual C++ Redistributable). Plugin ligger i
  `addons/counterstrikesharp/plugins/<Namn>/<Namn>.dll`, inställningar i `addons/counterstrikesharp/configs/plugins/<Namn>/<Namn>.json`
  och loggar i `addons/counterstrikesharp/logs`.
- Starta lokalt: `cs2.exe -dedicated -insecure +map de_dust2` (i `game/bin/win64`). Kontrollera i konsolen med
  `meta list` och `css_plugins list`.
- Efter en CS2-uppdatering kan signaturer sluta stämma: plugin som använder minnesfunktioner kraschar eller gör
  ingenting tills CounterStrikeSharp (eller pluginets gamedata) har uppdaterats. Kolla loggen först.
- Serverinställningar i `game/csgo/cfg` (till exempel `server.cfg`). Lösenord som `rcon_password` och
  inloggningstoken för servern skrivs aldrig ut och läggs aldrig i delad kod.

## 2. Ett plugin

```
dotnet new classlib -n MittPlugin -f net10.0
dotnet add MittPlugin package CounterStrikeSharp.API
```

```csharp
using CounterStrikeSharp.API;
using CounterStrikeSharp.API.Core;
using CounterStrikeSharp.API.Core.Attributes.Registration;
using CounterStrikeSharp.API.Modules.Commands;
using Microsoft.Extensions.Logging;

public class MittPlugin : BasePlugin
{
    public override string ModuleName => "MittPlugin";
    public override string ModuleVersion => "1.0.0";

    public override void Load(bool hotReload)
    {
        RegisterListener<Listeners.OnMapStart>(map => Logger.LogInformation("Karta: {Map}", map));
    }

    [ConsoleCommand("css_hej", "Säger hej")]
    public void OnHej(CCSPlayerController? player, CommandInfo info)
    {
        info.ReplyToCommand("Hej!");
    }

    [GameEventHandler]
    public HookResult OnPlayerSpawn(EventPlayerSpawn @event, GameEventInfo info)
    {
        var player = @event.Userid;
        if (player is null || !player.IsValid || player.IsBot) return HookResult.Continue;
        player.PrintToChat("Lycka till!");
        return HookResult.Continue;
    }
}
```

- Nya CounterStrikeSharp kräver `net10.0` (felet NU1202 betyder fel ramverk). Kör servern en äldre: `net8.0` och samma
  paketversion som servern. Byggda net8.0-plugin laddas även av nya. Kopiera inte in API-dll:en i pluginmappen.
- Inställningar: en klass som ärver `BasePluginConfig`, och pluginet implementerar `IPluginConfig<MinConfig>` med
  `public MinConfig Config { get; set; } = new();` och `OnConfigParsed`. Filen skapas första gången.
- Behörighet: `[RequiresPermissions("@css/generic")]` på kommandon som bara admins får köra.
- Timers: `AddTimer(1.0f, () => ..., TimerFlags.REPEAT | TimerFlags.STOP_ON_MAPCHANGE)`.

## 3. Vanliga fel och fällor

- Controller och pawn: `CCSPlayerController` är spelaren, `PlayerPawn.Value` är kroppen i världen. Kontrollera
  `IsValid` på båda, och tänk på botar och HLTV (`IsBot`, `IsHLTV`).
- Spelets API får bara användas på huvudtråden. Efter `await` eller arbete på en annan tråd: gå tillbaka med
  `Server.NextFrame(() => ...)` innan du rör spelare eller entiteter.
- Ändrade nätverksvärden når klienterna först med `Utilities.SetStateChanged(entitet, "Klass", "fält")`.
- En tom server står i viloläge (`sv_hibernate_when_empty`) och `AddTimer` står still. Stäng av det på testservern, eller
  mät tiden själv i `Listeners.OnServerPreWorldUpdate`. Byt inte karta på en tom server eller när någon just ansluter.
- Vid hot reload är allt som sparats från händelser borta: läs om det ur spelet när `hotReload` är sant.
- Med `mp_ignore_round_win_conditions` (surf, bhop) kommer aldrig rundslutet: ha en tidsgräns som reserv.
- Gamedata: samma nyckel i två filer skriver tyst över varandra. Ge egna nycklar pluginets namn som prefix.
- `HookResult.Handled` och `Stop` stoppar händelsen även för andra plugin.
- Pluginet laddas inte: mappen och dll:en heter olika, fel .NET-version, eller ett beroende saknas.

## 4. Bygga och prova

```
dotnet build -c Release
```

- Kopiera `bin/Release/net10.0/MittPlugin.dll` (och egna beroenden, inte CounterStrikeSharp.API.dll) till
  `plugins/MittPlugin/`. CounterStrikeSharp laddar om pluginet när filen byts, eller med `css_plugins reload MittPlugin`.
- Läs loggen och konsolen efter laddningen. Säg sedan vad användaren ska prova i spelet och vad som ska synas.

## 5. Kartor

- Counter-Strike 2 Workshop Tools installeras som en DLC till CS2 i Steam. Kartan görs i Hammer.
- Källfilen `.vmap` ligger i `content/csgo_addons/<addon>/maps/`, och den byggda kartan (`.vpk`) i
  `game/csgo_addons/<addon>/maps/`. Kartans namn: små bokstäver, utan mellanslag.
- Det som måste finnas för ett vanligt läge: startpositioner för båda lagen (`info_player_terrorist` och
  `info_player_counterterrorist`, minst lika många som spelarna per lag), köpzoner (`func_buyzone`) och
  bombplatser (`func_bomb_target`) eller gisslan för det läget.
- Ljus: `env_sky`, en `light_environment` för solen och `env_cubemap` eller ljusprober där ljuset ändras. Utan byggt
  ljus ser kartan platt eller svart ut.
- En spelare är ungefär 32 enheter bred och 72 hög (54 hukande).
- Prestanda: ytor som aldrig syns får `nodraw`, och stora öppna ytor behöver skymmande väggar. Gå runt hela kartan med
  `cl_showfps`.
- Bygg utan Hammer (i `game/bin/win64`): `resourcecompiler.exe -game csgo -i <karta.vmap> -world -phys` tar sekunder och
  räcker medan du provar. Lägg till `-vis -nav -bakelighting` för en slutversion; det kan ta över en timme.
- Knappar, logik och egna spellägen i kartan: `point_script` (JavaScript) fungerar bättre än gamla CS:GO-entiteter.
- Workshop-kartor byts med `host_workshop_map <id>`; `changelevel` kan ge en tom, svart nivå.
- Det som bara går i Hammer gör användaren: förklara stegen.

## 6. Så gör vi i Frostline

Följ projektets egna mönster först. Saknas sådana, skriv så här:

- Ett plugin per repo: `src/Frostline<Sak>/` (csproj och kod), `assets/content/` för Workshop-innehåll, `tools/` med
  PowerShell-skript för release och kompilering av assets, `docs/` för bilder, och en README på engelska med krav,
  installation och alla inställningar.
- Projekt, assembly och namnrymd heter `Frostline<Sak>`. Pluginklassen är `sealed`, heter `Frostline<Sak>Plugin` och
  har `ModuleName`, `ModuleVersion` (samma som `<Version>` i csproj), `ModuleAuthor` och en kort `ModuleDescription`.
  `[MinimumApiVersion(n)]` på klassen. `Nullable` och `ImplicitUsings` på.
- Inställningarna i en egen fil, `<Sak>Config : BasePluginConfig`, med standardvärden direkt på egenskaperna.
  `OnConfigParsed` klämmer värdena till rimliga gränser (`Math.Clamp`) innan de används.
- Allt som registreras i `Load` tas bort i `Unload` (lyssnare, händelser, egna entiteter).
- Material och modeller som spelarna ska se läggs i ett Workshop-tillägg (servern kan inte skicka egna filer) under
  `materials/<plugin_namn>/`.
- Release-skriptet bygger i Release, kopierar bara pluginets egna filer till
  `release/.../addons/counterstrikesharp/plugins/Frostline<Sak>/` och vägrar rensa något utanför release-mappen.

```csharp
public void OnConfigParsed(MinConfig config)   // i en klass som implementerar IPluginConfig<MinConfig>
{
    config.MaxAntal = Math.Clamp(config.MaxAntal, 1, 500);
    Config = config;
}
```

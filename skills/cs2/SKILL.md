---
name: CS2-plugin
description: Skriva plugin till Counter-Strike 2-servrar i C# med CounterStrikeSharp (på Metamod), sätta upp en testserver, och bygga kartor med CS2 Workshop Tools och Hammer. Använd när användaren gör ett CS2-plugin, ändrar serverinställningar (cfg), felsöker ett plugin efter en uppdatering, eller arbetar med en egen karta.
name_en: CS2 plugins
description_en: Write plugins for Counter-Strike 2 servers in C# with CounterStrikeSharp, set up a test server, and build maps with the CS2 Workshop Tools and Hammer.
---

# CS2: plugin och kartor

Läs projektet först: .csproj, pluginklassen och eventuella configfiler, eller kartans mapp. Fråga om det är ett
plugin, en serverinställning eller en karta om det inte går att se.

## 1. Servern och CounterStrikeSharp

- En testserver installeras med SteamCMD: `steamcmd +force_install_dir C:\cs2-server +login anonymous +app_update 730 validate +quit`.
- Metamod:Source för CS2 läggs i `game/csgo/addons/metamod`, och `game/csgo/gameinfo.gi` får raden
  `Game csgo/addons/metamod` under SearchPaths. CS2-uppdateringar skriver ofta över gameinfo.gi: lägg in raden igen.
- CounterStrikeSharp läggs i `game/csgo/addons/counterstrikesharp`. Plugin ligger i
  `addons/counterstrikesharp/plugins/<Namn>/<Namn>.dll`, inställningar i `addons/counterstrikesharp/configs/plugins/<Namn>/<Namn>.json`
  och loggar i `addons/counterstrikesharp/logs`.
- Starta lokalt: `cs2.exe -dedicated -insecure +map de_dust2` (i `game/bin/win64`). Kontrollera i konsolen med
  `meta list` och `css_plugins list`.
- Efter en CS2-uppdatering kan signaturer och gamedata sluta stämma: plugin som använder minnesfunktioner kraschar
  eller gör ingenting tills CounterStrikeSharp (eller pluginets gamedata) har uppdaterats. Kolla loggen först.
- Serverinställningar i `game/csgo/cfg` (till exempel `server.cfg`). Lösenord som `rcon_password` och
  inloggningstoken för servern skrivs aldrig ut och läggs aldrig i delad kod.

## 2. Ett plugin

```
dotnet new classlib -n MittPlugin -f net8.0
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

- Paketets version och målramverket (`net8.0` eller nyare) ska stämma med den CounterStrikeSharp som servern kör.
  API-dll:en ska inte kopieras in i pluginmappen; servern har den redan.
- Inställningar: en klass som ärver `BasePluginConfig`, och pluginet implementerar `IPluginConfig<MinConfig>` med
  `public MinConfig Config { get; set; } = new();` och `OnConfigParsed`. Filen skapas första gången.
- Behörighet: `[RequiresPermissions("@css/generic")]` på kommandon som bara admins får köra.
- Timers: `AddTimer(1.0f, () => ..., TimerFlags.REPEAT)`. Lägg till `TimerFlags.STOP_ON_MAPCHANGE` om timern hör
  till en karta.

## 3. Vanliga fel och fällor

- Controller och pawn: `CCSPlayerController` är spelaren, `PlayerPawn.Value` är kroppen i världen. Kontrollera
  `IsValid` på båda, och tänk på botar och HLTV (`IsBot`, `IsHLTV`).
- Spelets API får bara användas på huvudtråden. Efter `await` eller arbete på en annan tråd: gå tillbaka med
  `Server.NextFrame(() => ...)` innan du rör spelare eller entiteter.
- Ändrade nätverksvärden når klienterna först med `Utilities.SetStateChanged(entitet, "Klass", "fält")`.
- När servern är tom står den i viloläge (`sv_hibernate_when_empty`) och tickar inte. Stäng av det på testservern
  om timers eller lyssnare ska köras utan spelare.
- `HookResult.Handled` eller `Stop` stoppar händelsen för andra plugin också; använd `Continue` om du inte vill det.
- Pluginet laddas inte: mappen och dll:en heter inte samma sak, fel .NET-version, eller ett beroende saknas (loggen).

## 4. Bygga och prova ett plugin

```
dotnet build -c Release
```

- Kopiera `bin/Release/net8.0/MittPlugin.dll` (och egna beroenden, inte CounterStrikeSharp.API.dll) till
  `plugins/MittPlugin/`. CounterStrikeSharp laddar om pluginet när filen byts, eller med `css_plugins reload MittPlugin`.
- Läs loggen och serverkonsolen efter laddningen. Undantag står med stackspår där.
- Du kan inte spela själv. Säg vad användaren ska prova i spelet (kommandon, händelser) och vad som ska synas.

## 5. Kartor

- Verktygen: Counter-Strike 2 Workshop Tools installeras som en DLC till CS2 i Steam. Kartan görs i Hammer (Source 2).
- Källfilen `.vmap` ligger i `content/csgo_addons/<addon>/maps/`, och den byggda kartan (`.vpk`) i
  `game/csgo_addons/<addon>/maps/`. Kartans namn: små bokstäver, utan mellanslag.
- Det som måste finnas för ett vanligt läge: startpositioner för båda lagen (`info_player_terrorist` och
  `info_player_counterterrorist`, minst lika många som spelarna per lag), köpzoner (`func_buyzone`) och
  bombplatser (`func_bomb_target`) eller gisslan för det läget.
- Ljus: en `env_sky` och en `light_environment` för solen, `env_cubemap` eller ljusprober där ljuset ändras, och en
  full ljusbyggnad före släpp. En karta utan byggt ljus ser platt eller svart ut.
- Mått: en spelare är ungefär 32 enheter bred och 72 hög (54 hukande). Lämna gott om plats i dörrar och gångar.
- Prestanda: ytor som aldrig syns får materialet `nodraw`, och stora öppna ytor behöver skymmande väggar eller
  terräng. Prova med `cl_showfps` och kör runt hela kartan.
- Hammer och kartfilerna styrs i editorn: du kan förklara steg, skriva entitetsinställningar och cfg-filer och kolla
  filer i mappen, men be användaren göra det som bara går i Hammer och berätta vad hen ser.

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

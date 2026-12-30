---
name: Minecraft-servrar och plugin
description: Sätta upp och sköta en Minecraft Java-server (Paper, Purpur, Spigot, Velocity) och skriva plugin i Java med Paper-API:t och Gradle. Använd när användaren vill starta eller konfigurera en Minecraft-server, uppdatera den, installera plugin, eller bygga och felsöka ett eget plugin.
name_en: Minecraft servers and plugins
description_en: Set up and run a Minecraft Java server (Paper, Purpur, Spigot, Velocity), and write plugins in Java with the Paper API and Gradle.
---

# Minecraft-servrar och plugin

Läs först vad som finns: serverns mapp (server.properties, plugins/, logs/latest.log) eller pluginprojektet
(build.gradle.kts eller pom.xml, plugin.yml). Fråga vilken Minecraft-version servern kör om det inte går att läsa.

## 1. Vilken serverprogramvara

- Paper: standardvalet för plugin. Purpur bygger på Paper och har fler inställningar. Spigot fungerar men är långsammare.
- Velocity (eller BungeeCord): en proxy framför flera servrar. Den har egna plugin, inte samma som Paper.
- Fabric, Forge och NeoForge är för moddar, inte plugin. Ett Paper-plugin fungerar inte där och tvärtom. Blanda inte.
- Folia delar upp världen i trådar och kräver plugin som stöder det (andra schemaläggare). Använd den bara om användaren vill.

## 2. Köra en server

- Java: Minecraft 1.20.5 och senare kräver Java 21; 1.18 till 1.20.4 kräver Java 17. Kontrollera med `java -version`.
- Start (i serverns mapp):

```
java -Xms4G -Xmx4G -jar paper.jar --nogui
```

  Samma värde på `-Xms` och `-Xmx`, och inte mer minne än datorn har ledigt.
- Första starten skapar `eula.txt`. Att sätta `eula=true` betyder att användaren godkänner Minecrafts villkor: fråga
  användaren först och ändra den bara om svaret är ja.
- server.properties: `server-port` (25565 som standard), `motd`, `max-players`, `view-distance` och
  `simulation-distance` (lägre ger bättre prestanda), `white-list`, `online-mode` (ska vara `true` om ingen proxy
  sköter inloggningen; `false` utan proxy låter vem som helst logga in som vem som helst).
- Bakom en proxy: `online-mode=false` på servrarna och vidarebefordran påslagen enligt proxyns instruktioner, och
  servrarna får bara gå att nå via proxyn.
- Andra spelare utanför nätverket når servern först när porten är vidarebefordrad i routern. Det gör användaren själv.
- Ta en säkerhetskopia av världen (`world`, `world_nether`, `world_the_end`) och plugins/ innan en uppdatering eller
  ett versionsbyte. Gå aldrig tillbaka till en äldre Minecraft-version med samma värld.
- Stoppa med `stop` i konsolen, aldrig genom att döda processen (världen sparas då inte).
- RCON-lösenord och liknande hemligheter skrivs aldrig ut och läggs aldrig i kod som delas.

## 3. Installera plugin

- Lägg jar-filen i `plugins/` och starta om servern. Undvik `/reload`: den ger ofta fel och minnesläckor.
- Kontrollera att pluginet stöder serverns version, och läs `logs/latest.log` efter start: ett plugin som inte laddas
  står där med orsaken (fel version, saknat beroende).
- Ladda bara ner plugin från källor som användaren litar på.

## 4. Ett eget plugin med Gradle

```kotlin
plugins { java }

repositories {
    mavenCentral()
    maven("https://repo.papermc.io/repository/maven-public/")
}

dependencies {
    compileOnly("io.papermc.paper:paper-api:1.21.4-R0.1-SNAPSHOT")
}

java { toolchain.languageVersion.set(JavaLanguageVersion.of(21)) }
```

Byt versionen mot serverns. `src/main/resources/plugin.yml`:

```yaml
name: MittPlugin
version: '1.0.0'
main: se.exempel.mittplugin.MittPlugin
api-version: '1.21'
commands:
  hej:
    description: Säger hej
    permission: mittplugin.hej
permissions:
  mittplugin.hej:
    default: true
```

```java
public final class MittPlugin extends JavaPlugin implements Listener {
    @Override
    public void onEnable() {
        saveDefaultConfig();
        getServer().getPluginManager().registerEvents(this, this);
    }

    @EventHandler(ignoreCancelled = true)
    public void onJoin(PlayerJoinEvent event) {
        event.getPlayer().sendMessage(Component.text("Välkommen!", NamedTextColor.AQUA));
    }
}
```

- Kommandon i plugin.yml kopplas med `getCommand("hej").setExecutor(...)`. Nyare Paper har också ett eget
  kommando-API (Brigadier) och `paper-plugin.yml`, som fungerar annorlunda: följ det projektet redan använder.
- Inställningar i `src/main/resources/config.yml`, läses med `getConfig()`.
- Text med Adventure (`Component`, MiniMessage), inte gamla färgkoder med `§` eller `ChatColor`.

## 5. Trådar

- Nästan hela API:t (världar, spelare, block, entiteter) får bara användas på huvudtråden.
- Långsamt arbete (databas, HTTP, stora filer) körs asynkront med
  `getServer().getScheduler().runTaskAsynchronously(this, ...)`, och resultatet tillbaka till spelet med `runTask`.
- Blockerar huvudtråden laggar hela servern. Spara inte `Player`-objekt länge; spara `UUID` och hämta spelaren igen.

## 6. Bygga och prova

```
.\gradlew.bat build
```

- Jar-filen hamnar i `build/libs/`. Bibliotek som inte finns på servern måste packas in (till exempel med
  Shadow-pluginet), annars blir det `NoClassDefFoundError`.
- Prova på en egen testserver i en separat mapp, aldrig direkt på användarens riktiga server. Kopiera in jar-filen,
  starta servern och läs `logs/latest.log`.
- Enhetstester utan server kan skrivas med MockBukkit om projektet använder det.

## 7. Vanliga fel

- `api-version` saknas eller är fel, `main` pekar på fel klass, lyssnaren är inte registrerad, händelsen hade redan
  avbrutits av ett annat plugin, eller pluginet byggdes för en annan Java-version än servern kör.
- `NoClassDefFoundError`: ett bibliotek är inte inpackat. Servern stannar direkt: fel Java-version, eller
  villkoren i `eula.txt` är inte godkända.

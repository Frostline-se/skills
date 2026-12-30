---
name: Unreal Engine 5
description: Arbeta i Unreal Engine 5-projekt: C++-klasser och moduler, Build.cs, bygga från kommandoraden, Live Coding, Blueprint-gränssnitt, Enhanced Input, replikering, Python-skript i editorn och automatiska tester. Använd när projektet har en .uproject-fil, vid byggfel eller krascher i Unreal, eller när användaren frågar om Unreal Engine.
name_en: Unreal Engine 5
description_en: Work in Unreal Engine 5 projects: C++ classes and modules, Build.cs, building from the command line, Live Coding, Blueprints, Enhanced Input, replication, editor Python scripts and automated tests.
---

# Unreal Engine 5

Läs först `.uproject` (`EngineAssociation` är motorversionen, moduler, plugin), `Source/<Modul>/<Modul>.Build.cs` och de klasser uppgiften
gäller. Assets i `Content/` (`.uasset`, `.umap`) är binära: läs eller ändra dem aldrig som text.

## 1. Projektets delar

```
MittSpel.uproject
Config/            DefaultEngine.ini, DefaultGame.ini, DefaultInput.ini
Content/           assets (binära, ändras i editorn eller med Python i editorn)
Source/
  MittSpel.Target.cs, MittSpelEditor.Target.cs
  MittSpel/
    MittSpel.Build.cs
    Public/  Private/
Plugins/
```

- Mapparna `Binaries/`, `Intermediate/`, `Saved/` och `DerivedDataCache/` skapas av bygget och editorn. De hör inte
  hemma i Git. Använd Git LFS för `.uasset` och `.umap`.
- Moduler som koden använder läggs i Build.cs: `PublicDependencyModuleNames.AddRange(new[] { "Core", "CoreUObject", "Engine", "InputCore", "EnhancedInput" })`.

## 2. C++-regler

```cpp
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "MinActor.generated.h"   // alltid sist

UCLASS()
class MITTSPEL_API AMinActor : public AActor
{
    GENERATED_BODY()
public:
    AMinActor();

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Min")
    float Fart = 600.f;

    UFUNCTION(BlueprintCallable, Category = "Min")
    void Starta();

protected:
    UPROPERTY(VisibleAnywhere)
    TObjectPtr<UStaticMeshComponent> Mesh;
};
```

- Döp inte egna variabler till `Role`, `Owner` eller `Instigator` i en actor: `AActor` har dem redan.
- Prefix: `A` för actors, `U` för andra UObject, `F` för structar, `E` för enum, `I` för interface, `b` för bool.
- Pekare till UObject som ska leva kvar måste vara `UPROPERTY()` (annars kan skräpsamlaren ta bort dem). Använd
  `TObjectPtr` i medlemmar och kontrollera med `IsValid(x)` innan användning.
- Komponenter skapas i konstruktorn med `CreateDefaultSubobject<T>(TEXT("Namn"))`. Tick är dyrt: sätt
  `PrimaryActorTick.bCanEverTick = false` när det inte behövs, och använd timers eller händelser.
- Blueprint-krokar: `UFUNCTION(BlueprintImplementableEvent)` (görs i Blueprint) eller `BlueprintNativeEvent`
  (med `_Implementation` i C++).
- Input i UE5: Enhanced Input (Input Actions och Mapping Contexts), inte de gamla axel- och knappmappningarna.
- Nätverk: `bReplicates = true`, `UPROPERTY(Replicated)` med `GetLifetimeReplicatedProps`, eller
  `ReplicatedUsing = OnRep_Namn`. Anrop till servern: `UFUNCTION(Server, Reliable)` med `_Implementation`. Kontrollera
  `HasAuthority()` innan spelregler ändras, och lita aldrig på värden från klienten. `IsLocallyControlled()` är sant även för AI på en
  listen server: kolla också `IsPlayerControlled()` när något bara gäller spelaren.

## 3. Bygga

Från kommandoraden. Byt `UE_5.x` mot projektets version och kolla att mappen finns. Ett bygge tar ofta flera minuter:
höj `timeout_seconds` eller kör det i bakgrunden, och sätt `outside_project=true` om det nekas att skriva i AppData.

```
& "C:\Program Files\Epic Games\UE_5.x\Engine\Build\BatchFiles\Build.bat" MittSpelEditor Win64 Development -Project="C:\Projekt\MittSpel\MittSpel.uproject" -WaitMutex
```

- Är editorn öppen med Live Coding påslagen vägrar bygget. Be användaren stänga editorn, eller bygga med Live
  Coding (Ctrl+Alt+F11 i editorn). Är det ett annat projekts editor: lägg till `-NoHotReloadFromIDE`.
- Ändra inga filer medan ett bygge kör: då kan delar byggas mot olika versioner av samma header.
- Live Coding klarar ändringar i funktionskroppar. Nya `UPROPERTY`, ändrade klasslayouter och nya klasser kräver
  att editorn stängs, ett bygge och att editorn startas igen.
- Nya filer eller moduler: generera projektfilerna igen (högerklicka på .uproject → Generate Visual Studio project files)
  om användaren arbetar i Visual Studio eller Rider.
- Läs felen från början: det första felet är oftast orsaken, resten följer av det. Kolla att bygget verkligen kördes
  ("Result: Succeeded" och ny tid på dll:en i `Binaries/`), inte bara att kommandot tog slut.

## 4. Editorn, Blueprints och assets

- Blueprints och andra assets kan inte ändras som text. Gör grunden i C++ och låt användaren koppla in den i
  editorn, eller beskriv stegen i editorn kort och exakt (vilket fönster, vilken knapp).
- Python i editorn (pluginet Python Editor Script Plugin) passar för massändringar av assets: `py "C:/sökväg/skript.py"`
  i editorns konsol, eller utan fönster när editorn är stängd:

```
& "C:\Program Files\Epic Games\UE_5.x\Engine\Binaries\Win64\UnrealEditor-Cmd.exe" "C:\Projekt\MittSpel\MittSpel.uproject" -run=pythonscript -script="C:/Projekt/skript.py" -unattended
```

  - Använd `/` i sökvägar (`\n` och `\t` tolkas annars), spara ändrade assets i skriptet och läs `print` i loggen.
  - Utan fönster saknas vissa delsystem (`get_editor_subsystem` ger `None`): kör då `UnrealEditor.exe` med
    `-ExecutePythonScript=`. Kolla att ett namn är ledigt innan en asset skapas, annars kan en befintlig skrivas över.
  - Listor som `mesh.materials` ger kopior: ändra kopian och sätt hela listan igen.
- Flyttade assets lämnar omdirigeringar: kör Fix Up Redirectors på mappen i innehållsbläddraren.
- Nya inställningar i `Config/*.ini` gäller efter omstart av editorn.

## 5. Prova

- Automatiska tester: `IMPLEMENT_SIMPLE_AUTOMATION_TEST` i en `.cpp` i en editormodul eller med `WITH_DEV_AUTOMATION_TESTS`,
  körs utan fönster med:

```
& "C:\Program Files\Epic Games\UE_5.x\Engine\Binaries\Win64\UnrealEditor-Cmd.exe" "C:\Projekt\MittSpel\MittSpel.uproject" -ExecCmds="Automation RunTests MittSpel;Quit" -unattended -nullrhi -nosplash -log
```

- Loggen hamnar i `Saved/Logs/<Projekt>.log`. Kolla att testerna hittades och kördes: noll körda tester är inte
  godkänt, och en gammal logg kan ligga kvar. `RunTests` tar alla tester vars namn börjar så.
- Spelkänsla och utseende går inte att prova från kommandoraden: säg vad användaren ska prova i Play In Editor och
  vad hen ska titta efter. Prestanda mäts med `stat fps`, `stat unit` och Unreal Insights.
- Ändra aldrig motorns egna filer. Plugin som någon annan har gjort ändras bara om användaren ber om det.

## 6. Vanliga fel

- "unresolved external symbol": modulen saknas i Build.cs, eller klassen saknar `MODUL_API`.
- Fel i `.generated.h` eller "missing type specifier": `#include "X.generated.h"` är inte sist, eller `GENERATED_BODY()`
  saknas. Ett fel i en UHT-makro (`UPROPERTY` med en typ som inte stöds) stoppar hela bygget.
- C1076, C3859 eller "ran out of memory" i bygget: datorns minne är slut. Stäng program och bygg med färre jobb
  (`-MaxParallelActions=2`).
- Krasch direkt vid start efter en uppdatering av Visual Studio, eller "newer than latest preferred version" i bygget:
  installera den MSVC-version som motorn vill ha bredvid och bygg om.
- Ett objekt försvinner eller kraschar efter en stund: pekaren saknar `UPROPERTY()` och skräpsamlaren tog bort det.
- Krasch i konstruktorn: där finns ingen värld än. `GetWorld()`, spawn och timers hör hemma i `BeginPlay`.
- Ändringen syns inte: Live Coding klarade inte ändringen (nya fält, ändrad klasslayout), eller Blueprinten har ett
  eget värde som skuggar C++-standardvärdet. Stäng editorn, bygg och öppna igen.
- Replikerat värde når inte klienten: `bReplicates` saknas, fältet saknas i `GetLifetimeReplicatedProps`, eller
  värdet ändrades på klienten i stället för på servern.
- Rutmönster på instansierade meshar: materialet saknar "Used with Instanced Static Meshes".
- Konstiga fel efter stora ändringar: ta bort projektets (aldrig motorns) `Binaries/` och `Intermediate/` och bygg igen.

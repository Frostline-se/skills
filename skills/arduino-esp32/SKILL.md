---
name: Arduino och ESP32
description: Bygga och ladda upp program till Arduino-kort, ESP32 och ESP8266 med arduino-cli. Använd när användaren vill programmera ett mikrokontrollerkort, hitta kortets port, installera en kärna eller ett bibliotek, eller bygga och ladda upp en sketch (.ino).
name_en: Arduino and ESP32
description_en: Build and upload programs to Arduino boards, ESP32 and ESP8266 with arduino-cli: find the board, install cores and libraries, and build and upload sketches (.ino).
---

# Arduino och ESP32 med arduino-cli

Allt görs med `arduino-cli` i terminalen (run_command). Använd inte Arduino IDE. Kör ett steg i taget och läs
utskriften innan du går vidare. Gissa aldrig kort eller port: läs dem ur `arduino-cli`.

## 1. Finns arduino-cli?

```
arduino-cli version
```

Om kommandot saknas: installera inget på eget initiativ. Fråga användaren först med ask_user, till exempel
"arduino-cli behövs för att bygga och ladda upp till kortet. Ska jag installera det?" med svaren Ja och Nej.
Bara om svaret är Ja:

- Windows: `winget install --id ArduinoSA.CLI -e --accept-source-agreements --accept-package-agreements`
- macOS: `brew install arduino-cli`
- Linux: `curl -fsSL https://raw.githubusercontent.com/arduino/arduino-cli/master/install.sh | sh` (hamnar i `./bin`)

Appen frågar också själv innan installationen körs. Nekar användaren (i frågan eller i appens ruta), försök inte
igen och installera inte på något annat sätt: säg att arduino-cli behövs och hur användaren kan installera det
själv (https://arduino.github.io/arduino-cli/latest/installation/), och stanna där. Efter winget behöver terminalen ibland startas om: hittas
kommandot inte, prova hela sökvägen `"$env:LOCALAPPDATA\Programs\Arduino CLI\arduino-cli.exe"` eller
`"C:\Program Files\Arduino CLI\arduino-cli.exe"`. Kör sedan en gång:

```
arduino-cli config init
arduino-cli core update-index
```

## 2. ESP32 och ESP8266 behöver en extra adress

Kärnorna för Espressif finns inte i standardlistan. Lägg till dem en gång (det ändrar bara arduino-cli:s egen
inställningsfil):

```
arduino-cli config add board_manager.additional_urls https://espressif.github.io/arduino-esp32/package_esp32_index.json
arduino-cli config add board_manager.additional_urls https://arduino.esp8266.com/stable/package_esp8266com_index.json
arduino-cli core update-index
```

## 3. Hitta kortet och porten

```
arduino-cli board list
```

- Raden med kortet visar porten (COM3, /dev/ttyUSB0, /dev/cu.usbserial-…) och, för kända kort, FQBN
  (till exempel `arduino:avr:uno`).
- Många ESP32-kort och kloner har ett USB-chip (CP210x, CH340) och visas som "Unknown". Fråga då användaren
  vilket kort det är, eller sök: `arduino-cli board listall esp32` och välj tillsammans med användaren. Vanliga:
  `esp32:esp32:esp32` (ESP32 Dev Module), `esp32:esp32:esp32s3`, `esp32:esp32:esp32c3`, `esp8266:esp8266:nodemcuv2`.
- Syns ingen port alls: be användaren kontrollera USB-kabeln (många kablar kan bara ladda) och drivrutinen för
  CP210x eller CH340.
- Används porten av något annat (Serial Monitor, ett annat program) går uppladdningen inte.

## 4. Installera rätt kärna och bibliotek

Kärnan är första delen av FQBN (`arduino:avr`, `esp32:esp32`, `esp8266:esp8266`):

```
arduino-cli core install esp32:esp32
arduino-cli core list
```

Bibliotek: läs `#include`-raderna i sketchen och sök på namnet. Installera bara det som behövs:

```
arduino-cli lib search "DHT sensor"
arduino-cli lib install "DHT sensor library"
arduino-cli lib list
```

## 5. Bygga

En sketch är en mapp med en `.ino`-fil som heter som mappen (`Blink/Blink.ino`). Skapa en ny med
`arduino-cli sketch new Namn`.

```
arduino-cli compile --fqbn esp32:esp32:esp32 Blink
```

Läs felen och rätta koden. Vanliga orsaker: ett bibliotek saknas, fel kort valt (pinnamn som `D4` finns bara på
vissa kort), eller ett bibliotek som inte stöder kortets arkitektur. Bygg igen tills det går igenom, innan du
laddar upp.

## 6. Ladda upp till kortet

Uppladdning skriver över programmet på kortet. Säg alltid först vilket kort, vilken port och vilken sketch, och
ladda bara upp när användaren vill det. Appen frågar också innan varje uppladdning, även i Full åtkomst.

```
arduino-cli upload -p COM3 --fqbn esp32:esp32:esp32 Blink
```

- Stannar ESP32 på "Connecting….": be användaren hålla in BOOT-knappen tills skrivningen börjar.
- Läsa vad kortet skriver: `arduino-cli monitor -p COM3 -c baudrate=115200` körs tills det stoppas, så starta det
  i bakgrunden och stoppa det innan nästa uppladdning (annars är porten upptagen).

## Säkerhet

- Kör aldrig uppladdning, `esptool` (write_flash, erase_flash) eller `avrdude` utan att användaren har bett om det.
- Skriv inte WLAN-lösenord eller nycklar direkt i sketchen om projektet ska delas. Lägg dem i en egen fil
  (`secrets.h`) och föreslå att den läggs i `.gitignore`.

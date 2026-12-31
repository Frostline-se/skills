---
name: 3D-spel
description: Bygg 3D-spel och 3D-scener i webbläsaren (three.js) som ser ut som riktiga spel: hämtar färdiga modeller, figurer med animationer, texturer och himlar med fri licens, sätter ljuset och granskar bilderna. Använd när användaren vill göra ett spel i 3D (skjutspel, zombiespel, racing, skräck, överlevnad), eller säger att ett spel ser fult, klossigt eller mörkt ut.
name_en: 3D games
description_en: Build 3D games and scenes in the browser (three.js) that look like real games: ready-made models, animated characters, textures and skies with free licenses, proper lighting, reviewed on screenshots.
---

# 3D-spel i webbläsaren

Är spelet i 2D, eller i Unreal, Unity eller Godot, gäller bara avsnitt 1 och 2 och listan sist.

## 1. Bestäm utseendet först

- Säger användaren inget om stilen, eller nämner ett känt spel ("som COD", "som GTA"), är målet **realistiskt**. Low-poly,
  klossar och tecknat väljer du bara när användaren ber om det. "Det passar stilen" är inget skäl om du själv valde stilen
  för att den var lättare.
- Skriv en lista på allt som syns i spelarens första bild och det spelaren tittar mest på: marken, väggarna, himlen,
  fienden, vapnet eller fordonet, träden, 5 till 10 prylar. Varje rad ska ha en källa ur avsnitt 2 **innan du skriver
  spelkoden**. Bygg själv (Blender eller kod) bara det som inte finns: huset, skyltar, vägar, och klä det i riktiga texturer.
- **Spelbart först.** Efter ungefär en tredjedel av arbetet ska spelet gå att öppna och spela från början till slut, med
  de viktigaste modellerna på plats. Sedan gör du det snyggare, en sak i taget, och kollar på bild efter varje. Tar arbetet
  slut i förtid har användaren då ett helt spel och inte en mapp med filer.
- Blanda inte stilar. En tecknad figur på fotorealistisk asfalt ser fel ut. Titta på förhandsbilden innan du väljer.

## 2. Hämta riktiga saker

Hämta bara det som står på listan och som du ställer ut i samma omgång. Ta bort filer som koden inte använder innan du är
klar. En hylla full med hämtade varor slår färgade lådor, så använd det du hämtat i stället för att bygga en egen variant.

Allt här går att hämta direkt, utan konto. Ta en fil i taget: Poly Pizza svarar 429 om du frågar för fort. Lägg filerna i
`public/assets` och skriv `KÄLLOR.md` med namn, upphovsperson, licens och länk. CC0 är fritt, CC-BY kräver att namnet
också syns i spelet.

| Behov | Källa | Så gör du |
|---|---|---|
| Prylar, vapen, möbler (realistiska, CC0) | Poly Haven | Lista: `https://api.polyhaven.com/assets?t=models`. Hämta: skriptet nedan med `m:` |
| Mark, väggar, plåt, trä (CC0) | Poly Haven | `?t=textures`, hämta med `t:` |
| Himmel och omgivningsljus (CC0) | Poly Haven | `?t=hdris`, hämta med `h:`. Natt: `kloppenheim_02_puresky` |
| Realistisk zombie med gång, spring, attack, träff och död (CC0) | OpenGameArt | `https://opengameart.org/sites/default/files/Male%20City%20Zombie.7z`, sedan avsnitt 3 |
| Andra figurer, djur, monster | OpenGameArt | Sök: `https://opengameart.org/art-search-advanced?keys=ORD&field_art_type_tid[]=10`. Filen och licensen står på sidan |
| Vapen, bilar, träd, figurer (mest enkel stil) | Poly Pizza | `https://poly.pizza/search/ORD`. På modellens sida: filen `https://static.poly.pizza/ID.glb`, förhandsbilden `ID.webp`, licensen och om den är animerad |

- **Kolla storleken före hämtning.** Över 10 MB per modell väljer du något annat. Poly Havens träd är filmmodeller med
  miljoner trianglar: gör trädkort av dem (avsnitt 3b), förenkla dem aldrig. Bara i tecknade spel: "pine" av Quaternius på
  Poly Pizza (2 MB).
- Se på bilden med view_picture innan du bestämmer dig. Ett fult paket är sämre än inget.

`hamta.mjs` (kör `node hamta.mjs public/assets m:Barrel_01 t:asphalt_02 h:kloppenheim_02_puresky`; `M:` hämtar även stora modeller, bara till trädkorten):

```js
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
const [out, ...want] = process.argv.slice(2)
const get = async (u) => { const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' } }); if (!r.ok) throw new Error(r.status + ' ' + u); return r }
const save = async (rel, u) => { const f = path.resolve(out, rel); if (!f.startsWith(path.resolve(out) + path.sep)) throw new Error(rel); mkdirSync(path.dirname(f), { recursive: true }); writeFileSync(f, Buffer.from(await (await get(u)).arrayBuffer())) }
for (const w of want) {
  const [kind, n] = w.split(':')
  const d = await (await get('https://api.polyhaven.com/files/' + n)).json()
  if (kind === 'm' || kind === 'M') {
    const g = d.gltf['1k'].gltf, parts = Object.entries(g.include)
    const mb = parts.reduce((a, [, p]) => a + p.size, 0) / 1e6
    if (mb > (kind === 'M' ? 100 : 15)) { console.log('FÖR STOR', n, mb.toFixed(0) + ' MB'); continue }
    await save(`${n}/${n}.gltf`, g.url)
    for (const [k, p] of parts) await save(`${n}/${k}`, p.url)
  }
  if (kind === 't') for (const [k, s] of [['Diffuse', 'diff'], ['nor_gl', 'nor'], ['arm', 'arm']]) await save(`tex/${n}_${s}.jpg`, d[k]['1k'].jpg.url)
  if (kind === 'h') await save(`${n}.hdr`, d.hdri['1k'].hdr.url)
  console.log('klar', w)
}
```

## 3. Figur och animationer i skilda FBX-filer

En `.glb` med animationer används som den är. Ligger rörelserna i egna FBX-filer (OpenGameArt, Mixamo) slår du ihop dem med
Blender i bakgrunden, inte i användarens öppna Blender. **Öppna aldrig en fil eller en tom scen där**
(`open_mainfile`, `read_homefile`, `read_factory_settings`): det kastar det användaren har uppe, utan att fråga. Titta på en
hämtad `.blend` med `blender -b fil.blend -P skript.py`. Packa upp `.7z` och `.zip` med `C:\Windows\System32\tar.exe -xf fil`.
Benens namn och viloläge skiljer sig ofta mellan filerna. Då står figuren i T-pose eller med utfällda armar, utan
felmeddelande. Skriptet löser båda. Kör `blender -b --factory-startup -P ihop.py -- C:/hela/vägen/ut.glb figur.fbx gå.fbx attack.fbx`:

```python
import bpy, sys, os
out, model, *anims = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
def load(f):
    before = set(bpy.data.objects); acts = set(bpy.data.actions)
    bpy.ops.import_scene.fbx(filepath=os.path.abspath(f))
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        if o.type == 'ARMATURE':
            for b in o.data.bones: b.name = b.name.split(':')[-1]   # mixamorig:Hips -> Hips
    return new, [a for a in bpy.data.actions if a not in acts]
objs, _ = load(model)
rig = next(o for o in objs if o.type == 'ARMATURE'); rig.animation_data_clear()
folder = os.path.dirname(os.path.abspath(model)); pics = [f for f in os.listdir(folder) if f.lower().endswith(('.png', '.jpg'))]
for m in {s.material for o in objs if o.type == 'MESH' for s in o.material_slots if s.material}:
    m.use_nodes = True; nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    def tex(word, data):
        f = next((p for p in pics if m.name.split('.')[0].lower() in p.lower() and word in p.lower()), None)
        if not f: return None
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(folder, f))
        if data: t.image.colorspace_settings.name = 'Non-Color'
        if max(t.image.size) > 1024: t.image.scale(1024, 1024)
        return t
    c, n, r = tex('basecolor', False), tex('normal', True), tex('roughness', True)
    if c: nt.links.new(c.outputs[0], b.inputs['Base Color'])
    if n: k = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(n.outputs[0], k.inputs['Color']); nt.links.new(k.outputs[0], b.inputs['Normal'])
    if r: k = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(r.outputs[0], k.inputs[0]); nt.links.new(k.outputs[1], b.inputs['Roughness']); nt.links.new(k.outputs[2], b.inputs['Metallic'])
    print('TEXTURER', m.name, bool(c), bool(n), bool(r))
baked = []
for f in anims:
    new, acts = load(f); src = next(o for o in new if o.type == 'ARMATURE')
    same = [b for b in rig.pose.bones if b.name in src.pose.bones]; print('BEN', f, len(same), 'av', len(rig.pose.bones))
    for b in same:
        c = b.constraints.new('COPY_ROTATION'); c.target = src; c.subtarget = b.name
        if b.name in ('Hips', 'root'): c = b.constraints.new('COPY_LOCATION'); c.target = src; c.subtarget = b.name
    a0, a1 = (int(x) for x in acts[0].frame_range)
    bpy.context.view_layer.objects.active = rig; rig.select_set(True); bpy.ops.object.mode_set(mode='POSE'); rig.animation_data_clear()
    bpy.ops.nla.bake(frame_start=a0, frame_end=a1, only_selected=False, visual_keying=True, clear_constraints=True, bake_types={'POSE'})
    bpy.ops.object.mode_set(mode='OBJECT')
    a = rig.animation_data.action; a.name = os.path.splitext(os.path.basename(f))[0].replace(' ', '_'); a.use_fake_user = True; baked.append(a)
    for o in new: bpy.data.objects.remove(o)
rig.animation_data_clear(); rig.animation_data_create()
for a in baked:
    t = rig.animation_data.nla_tracks.new(); t.name = a.name; x = t.strips.new(a.name, 1, a)
    if a.slots: x.action_slot = a.slots[0]
bpy.ops.object.select_all(action='DESELECT')
for o in objs: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, use_selection=True, export_animation_mode='NLA_TRACKS', export_image_format='JPEG')
print('UT', os.path.getsize(out))
```

`BEN 0 av 66` betyder att skeletten inte passar ihop: välj en annan animation. Flyttar rörelsen figuren framåt av sig själv,
nollställ höftens x och z i spelet och låt koden flytta den.

## 3b. Riktiga träd som kort

En skog av riktiga granar: fotografera modellen en gång mot genomskinlig bakgrund och ställ ut bilden på tre korsade plan.
`node hamta.mjs tmp M:fir_sapling_medium` (78 MB, tre granar på 6 till 9 meter), sedan
`blender -b --factory-startup -P tradkort.py -- tmp/fir_sapling_medium/fir_sapling_medium.gltf public/assets/trad` (5 sekunder).
Ta bort `tmp` efteråt.

```python
import bpy, sys, os
from mathutils import Vector
src, out = sys.argv[sys.argv.index('--') + 1:][:2]
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
bpy.ops.import_scene.gltf(filepath=os.path.abspath(src))
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.use_denoising = False; sc.cycles.transparent_max_bounces = 64
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.color_mode = 'RGBA'
for m in bpy.data.materials:          # bara färgen, utan ljus: spelets egna lampor ska lysa på trädet
    if not m.node_tree: continue
    nt = m.node_tree; b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not b: continue
    e = nt.nodes.new('ShaderNodeEmission'); t = nt.nodes.new('ShaderNodeBsdfTransparent'); x = nt.nodes.new('ShaderNodeMixShader')
    c, a = b.inputs['Base Color'], b.inputs['Alpha']
    if c.links: nt.links.new(c.links[0].from_socket, e.inputs[0])
    else: e.inputs[0].default_value = c.default_value
    if a.links: nt.links.new(a.links[0].from_socket, x.inputs[0])
    else: x.inputs[0].default_value = a.default_value
    nt.links.new(t.outputs[0], x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2])
    nt.links.new(x.outputs[0], next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])
trees = [o for o in sc.objects if o.type == 'MESH']
cam = bpy.data.objects.new('kort', bpy.data.cameras.new('kort')); cam.data.type = 'ORTHO'; cam.data.clip_end = 500
sc.collection.objects.link(cam); sc.camera = cam
os.makedirs(out, exist_ok=True)
for i, o in enumerate(trees):
    for p in trees: p.hide_render = p is not o
    q = [o.matrix_world @ Vector(v) for v in o.bound_box]
    lo, hi = Vector(map(min, zip(*q))), Vector(map(max, zip(*q))); mid = (lo + hi) / 2
    h = hi.z - lo.z; w = max(hi.x - lo.x, hi.y - lo.y)
    sc.render.resolution_y = 1024; sc.render.resolution_x = max(64, round(1024 * w / h)); cam.data.ortho_scale = max(w, h)
    cam.location = (mid.x, lo.y - 50, mid.z); cam.rotation_euler = (1.5708, 0, 0)
    sc.render.filepath = os.path.join(os.path.abspath(out), f'trad{i}.png'); bpy.ops.render.render(write_still=True)
    print('KORT', i, o.name, 'bredd', round(w, 2), 'höjd', round(h, 2))
```

```js
// q = bredd / höjd som skriptet skrev ut. spots = [{ x, z }]: glest nära, tätt längre bort så att horisonten täcks.
const map = await new THREE.TextureLoader().loadAsync('/assets/trad/trad0.png'); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8
const geo = mergeGeometries([0, 1, 2].map((k) => new THREE.PlaneGeometry(q, 1).translate(0, 0.5, 0).rotateY((k * Math.PI) / 3)))
const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0)   // annars lyser planen olika
const skog = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ map, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 }), spots.length)
// per träd: höjd 8 till 15 m, slumpad vridning, y = -0.03 * höjden så att rötterna hamnar i marken
```

Korten håller på mer än 5 meter. Ställ inga träd där spelaren går, och sätt en osynlig gräns framför skogen.

## 4. In i three.js

- Kopiera figurer med `clone` från `three/addons/utils/SkeletonUtils.js`, aldrig `.clone()`. En `AnimationMixer` per figur,
  och `crossFadeTo` på 0,2 s mellan gång, attack och död. Anpassa klippets fart till hur fort figuren rör sig, annars glider fötterna.
- Skala efter verkligt mått (människa 1,8 m, tunna 0,95 m, dörr 2,1 m). Kör `updateMatrixWorld(true)` före
  `new Box3().setFromObject(figur)`, annars mäts skelettfigurer fel och blir pyttesmå.
- **En fil kan innehålla flera varianter.** `service_pistol` har två pistoler (`_a`, `_b`), en kula och lösa magasin. Skriv
  ut namnen och ta bort det som inte ska synas, annars svävar ett magasin bredvid vapnet.
- **Varje material får en textur av rätt sort.** Trä får trä, tyg får tyg, lackad plåt är slät med bara lite brus i
  `roughness`. Durkplåt hör hemma på golv och trappsteg, inte på bensinpumpar, bilar, kaffemaskiner och stolpar, och
  golvkakel är inget trä. Hellre 12 texturer som stämmer än 4 som färgas om till allt.
- Ett vapens längd ligger oftast längs x: vrid det 90 grader så att pipan pekar bort från kameran, och kolla på en bild.
- Textur: `diff` med `colorSpace = SRGBColorSpace`, `nor` som `normalMap`, `arm` som både `roughnessMap` och
  `metalnessMap` med `metalness: 1`. `RepeatWrapping`, `anisotropy = 8`, och upprepning så att en ruta blir 2 till 3 meter.
- Många likadana (träd, gräs, skräp): `InstancedMesh`. Håll högst fyra lampor med skugga.

## 5. Ljus

Börja här. Värdena är provade i en nattscen med ACES och exponering 1:

- Himlen (HDR, `HDRLoader`, `EquirectangularReflectionMapping`) som både `scene.background` och `scene.environment`. Natt:
  `backgroundIntensity` 0,16 och `environmentIntensity` 0,45. Utan `environment` blir metall och skuggor svarta.
- Månljus: `DirectionalLight(0x9db8ff, 1.1)` med skugga. Lampor: `SpotLight(0xffd9a0, 170)` på 3 meters höjd, mjuk kant
  0,6, med skugga. Ficklampa: `SpotLight(0xf2f5ff, 60, 28, 0.42, 0.6)` på kameran. Skuggor: `normalBias` 0,03.
- Natt betyder kallt, svagt ljus överallt och varma öar runt lamporna, inte svart. **Mät det:** medelljuset i en skärmbild
  (0 till 255) ska vara minst 35, och högst 40 % av bilden får vara nästan svart (under 13). Är den mörkare, höj
  `environmentIntensity` och månljuset före exponeringen.

## 6. Granska innan du är klar

Ta bilder från spelarens ögon: första bilden, en fiende på två meter, vapnet, inomhus, en strid. Fråga för varje bild:

1. Skulle någon tro att det är ett spel att köpa, eller en skoluppgift? Vad avslöjar det mest? Byt ut det.
2. Finns figurer, vapen, träd eller fordon kvar som är byggda av lådor, koner och cylindrar? Byt ut dem mot riktiga.
3. Är något enfärgat och platt utan textur? Ser man vad som händer i mörkret?
4. Hör allt ihop i stil, skala och ljus? Sjunker fötter ner i marken, svävar något (löv, vapendelar, fläckar på marken)?
5. Täcker mätare och texter varandra? Är felsökningsraden borta? Är skyltarna rättstavade?
6. Ser man tom mark ut till horisonten? Fyll med skog, hus, staket eller dimma.

Prova också att någon som aldrig spelat hinner förstå: de första fienderna ska vara få och långsamma.

## 7. Vanliga fel

- Figuren står i T-pose: bennamnen skiljer sig (avsnitt 3), eller mixern uppdateras inte.
- Allt metalliskt är svart: `scene.environment` saknas.
- Modellen syns inte: skalan är hundra gånger fel. Skriv ut storleken på lådan.
- Kornig yta på långt håll: `anisotropy` och mipmaps saknas. Randiga skuggor: höj `normalBias`.
- Långsamt: skriv ut `renderer.info.render`. Över 300 anrop, slå ihop eller instansiera.

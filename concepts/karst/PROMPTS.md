# Карст: промпты для фото люкс-раковин (тренды 2026)

Промпты собраны по референсам с Pinterest (скриншоты лежат в `refs/pinterest/`). Тренды, которые там повторяются:

- край из сколотого камня рядом с полированной чашей (травертин, известняк);
- рифлёные травертиновые колонны-пьедесталы;
- чаши в форме раковины-гребешка, мягкие органические формы;
- подсветка снизу и в нише, тёплый свет по камню;
- зелёный и оливковый камень;
- матовая латунь и чёрные настенные смесители;
- спокойные бежевые гостевые санузлы в одном тоне.

Писала под Midjourney v7. В других генераторах (Flux, Imagen, Firefly) работают те же тексты, только без параметров `--ar`, `--style`, `--s`.

Чтобы картинки не выглядели как ИИ:

- в каждом промпте указаны камера, объектив и свет, как у настоящей предметной съёмки;
- проси «editorial interior photography», а не «render» или «3D»;
- ставь `--style raw` и не повышай stylize выше 150;
- перед публикацией проверяй глазами смеситель (лишние ручки, кривой излив), слив, швы на камне и отражения.

Общий хвост, который можно добавлять к любому промпту:

```
editorial interior photography, shot on medium format, natural imperfections, real stone texture with pores and tool marks, soft realistic shadows, no CGI look --style raw --s 100
```

---

## 1. Чаша из цельного травертина с колотым краем (главный кадр)

```
A monolithic travertine vessel sink carved from a single block, outer walls left raw and chiseled, inner bowl honed smooth, sitting on a thin floating travertine shelf, wall-mounted brushed brass spout, warm beige limewash wall, low raking afternoon sunlight from the left creating long soft shadows across the stone, quiet luxury powder room, close three-quarter view, 50mm lens, f/4, editorial interior photography for a high-end design magazine --ar 4:5 --style raw --s 100
```

## 2. Рифлёный пьедестал из травертина

```
Freestanding fluted travertine pedestal sink, a single column with deep vertical grooves, top half polished, bottom half left rough and unfinished, round shallow basin on top, matte brass tall faucet, tonal beige stone bathroom, overhead skylight soft daylight, minimalist, full object centered with negative space above, 35mm lens, architectural photography --ar 2:3 --style raw --s 100
```

## 3. Зелёный мрамор и свет в нише

```
Long cantilevered sink carved from deep green Verde marble with dramatic veining, two integrated rectangular basins, chrome gooseneck faucets, light oak wall panels, a narrow vertical niche with hidden warm LED strip light grazing a rough stone edge, dim moody evening light, high-end hotel bathroom, eye-level side view, 45mm tilt-shift lens, editorial photography --ar 4:5 --style raw --s 120
```

## 4. Чаша-гребешок (органическая форма)

```
A sculptural scallop-shell shaped washbasin carved from cream limestone, soft fluted ribs radiating from the drain, on a solid stone plinth, wall-mounted aged brass tap, pale plaster wall, gentle diffused daylight, Mediterranean quiet luxury, detail shot from slightly above, 85mm lens, shallow depth of field, product photography for a luxury catalogue --ar 4:5 --style raw --s 100
```

## 5. Подсветка снизу, парящая столешница

```
Floating monolithic stone vanity in warm grey limestone, thick slab with integrated sloped basin and hidden linear drain, concealed warm LED backlight glowing underneath onto a microcement floor, black matte wall-mounted mixer, large frameless mirror, night atmosphere, luxury residence bathroom, wide frontal symmetric composition, 24mm lens, architectural interior photography --ar 16:9 --style raw --s 100
```

## 6. Тёмный камень и вода (для варианта «Вода»)

```
Close-up of a dark basalt vessel sink filled with still water, a single thin stream from a brushed brass spout breaking the surface into fine concentric ripples, reflections of a window on the water, wet stone texture, dark moody bathroom, macro detail, 100mm macro lens, f/5.6, high-end product photography --ar 16:9 --style raw --s 80
```

## 7. Оливковый оникс с подсветкой сквозь камень

```
Translucent olive-green onyx countertop basin glowing from within by a soft backlight, visible natural bands and inclusions, rounded edges, tall slim matte black faucet, dark walnut vanity, warm dim ambience, luxury spa bathroom, three-quarter view, 50mm lens, editorial interior photography --ar 4:5 --style raw --s 120
```

## 8. Бежевый гостевой санузел в одном тоне

```
Tonal beige powder room, everything in one stone: travertine walls, travertine floor, a carved travertine trough sink with a sloped bottom, wall-mounted brushed nickel spout, small round mirror with no frame, one ceramic vase with a dry branch, soft natural light from a high window, calm quiet luxury, frontal view, 35mm lens, architectural photography --ar 3:4 --style raw --s 100
```

## 9. Кадр мастерской, процесс (для блока «как делаем»)

```
Stone workshop, a craftsman's hands in work gloves finishing the inner bowl of a raw travertine sink with a hand chisel, stone dust in a beam of light, workbench with tools, documentary photography, natural light, 35mm lens, film grain --ar 3:2 --style raw --s 60
```

---

## Как вставить на сайт

1. Сгенерируй 4–8 кадров по каждому промпту и выбери лучший без артефактов.
2. Сохрани кадр в `concepts/karst/assets/img/` с понятным именем, например `hero-travertine.jpg`. Ширина файла 2400 px, формат JPG качества 80.
3. Пришли мне имена файлов, и я заменю в вариантах фото с Unsplash на твои.
4. В подписи под фото вместо автора Unsplash будет «Изображение сгенерировано» (так честнее).

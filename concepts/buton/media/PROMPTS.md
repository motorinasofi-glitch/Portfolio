# Видео для «Бутона»: как заменить временный ролик настоящим

Сейчас в `bouquet.mp4` временный ролик, нарисованный кодом. Настоящий делается по рецепту из STYLEGUIDE.md («Видео-скролл «сборка»»).

## 1. Три кадра (Midjourney / Nano Banana / любой генератор), один и тот же фон
Общее для всех трёх: `dark deep green-black studio background #0c110e, soft pink rim light from the right, subject placed in the right 60% of the frame, empty space on the left for text, 16:10, photorealistic, macro detail, no text`

1. `loose peony, rose and eucalyptus petals floating in the air, scattered cloud of petals` + общее
2. `lush hand-tied bouquet of blush peonies, garden roses, small white flowers and eucalyptus, wrapped with cream silk ribbon` + общее
3. `single large blush peony on a long stem with two leaves, petals slowly opening` + общее

## 2. Два ролика в Kling (режим «первый и последний кадр»), 5 секунд
- Ролик 1: кадр 1 → кадр 2. `petals fly together and assemble into the bouquet, smooth, camera static`
- Ролик 2: кадр 2 → кадр 3. `bouquet gently dissolves into petals that gather into one peony, smooth, camera static`

Склеить два ролика подряд в один файл.

## 3. Пережать (каждый кадр — ключевой, чтобы перемотка не дёргалась)
```
ffmpeg -i in.mp4 -an -g 1 -crf 23 -vf scale=1280:-2 -pix_fmt yuv420p -movflags +faststart bouquet.mp4
```
Положить в эту папку под тем же именем. Кадр 2 сохранить как `bouquet-poster.jpg` (1280 px) и вертикальную обрезку как `bouquet-mobile.jpg` (720×800) — это картинка для телефона.

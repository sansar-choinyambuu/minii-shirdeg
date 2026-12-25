# Миний ширдэг

Хүүхдэд зориулсан монгол үгийн тоглоом. Хүүхэд үгийг сонсоод зөв зургийг нь олж, ширдэг дээр оёно. 24 зураг, 150 үг, хэллэг, бас шагайн уралдаантай.

**Тоглох:** https://sansar-choinyambuu.github.io/minii-shirdeg/

![Миний ширдэг](cover.jpg)

## Хоолойгоо бичих

Үгсийг аав, ээж нь өөрийн хоолойгоор бичнэ: **Аав ээжид → Бичиж эхлэх**. Нэг үгэнд таван секунд орчим орно. Бичлэг зөвхөн тухайн төхөөрөмж дээр хадгалагдана, өөр хэнд ч очихгүй.

- iPhone, iPad дээр бол тоглоомоо эхлээд үндсэн дэлгэцэд нэмээд (Share → Add to Home Screen) тэндээсээ бичээрэй.
- Бичлэгээ файл болгож хадгалаад өөр төхөөрөмж дээр оруулж болно.

## In English

A picture-and-sound game that teaches children 150 Mongolian words and phrases. Parents record the words in their own voice (**Аав ээжид → Бичиж эхлэх**; the parents' corner also speaks English and German). Recordings stay on the device.

It is a plain website without a build step or a server:

| File | What is in it |
| --- | --- |
| `words.js` | the vocabulary and where each word sits in its picture |
| `art.js`, `art-days.js`, `art-more.js` | the drawings, one file for each rug |
| `voice.js` | recording, playback and storage |
| `game.js`, `index.html` | the game and its layout |

To add a word, draw it in one of the art files under a new key and add a line in `words.js`.

The font is [Rubik](https://github.com/googlefonts/rubik), under the SIL Open Font License (`fonts/OFL.txt`).

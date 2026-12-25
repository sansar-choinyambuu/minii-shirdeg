/* The vocabulary. To add a word: draw it in art.js under the same key, then add a line here.
   key, Mongolian, how to say it, German, English, x, y, size (its place in the 800 x 600 picture).
   r = the rug it belongs to (1 if left out).
   A ninth value lists several places for one word, such as two hands: [x, y, size, mirrored, turn].
   tb = table colour, tl = tile colour, cmd = said just as it is, without a question around it. Ask people to do things in the polite form
   (-аарай, -ээрэй, -оорой, -өөрэй), never with the bare stem. vo = added to the keys of the recordings when a wording changes,
   so that an old recording is not played for the new words, k = noun said after the word, gap = colour of the empty places */
const PICS = [
  { id: 'amitad', t: 'Амьтад', de: 'Tiere', en: 'Animals', tb: '#2f7a4a', tl: '#d9efb4', w: [
    ['mori', 'морь', 'mori', 'Pferd', 'horse', 366, 268, 1.12], ['honi', 'хонь', 'khoni', 'Schaf', 'sheep', 322, 486, 1], ['temee', 'тэмээ', 'temee', 'Kamel', 'camel', 628, 238, 1.3],
    ['uher', 'үхэр', 'ükher', 'Kuh', 'cow', 118, 430, 1.08], ['yamaa', 'ямаа', 'yamaa', 'Ziege', 'goat', 498, 470, .98], ['nohoi', 'нохой', 'nokhoi', 'Hund', 'dog', 692, 488, .9]] },
  { id: 'gerbul', t: 'Гэр бүл', de: 'Familie', en: 'Family', tb: '#8f2630', tl: '#ffe2b0', w: [
    ['eej', 'ээж', 'eej', 'Mama', 'mum', 490, 292, 1.2], ['aav', 'аав', 'aav', 'Papa', 'dad', 310, 288, 1.2], ['duu', 'дүү', 'düü', 'kleines Geschwister', 'little brother or sister', 400, 496, .92],
    ['emee', 'эмээ', 'emee', 'Grossmutter', 'grandma', 122, 306, 1.16], ['ovoo', 'өвөө', 'övöö', 'Grossvater', 'grandpa', 678, 306, 1.16], ['egch', 'эгч', 'egch', 'grosse Schwester', 'big sister', 224, 484, .96]] },
  { id: 'hool', t: 'Хоол хүнс', de: 'Essen', en: 'Food', tb: '#a63a1f', tl: '#ffe9b0', w: [
    ['suu', 'сүү', 'süü', 'Milch', 'milk', 160, 232, 1.08], ['alim', 'алим', 'alim', 'Apfel', 'apple', 158, 418, .84], ['talh', 'талх', 'talkh', 'Brot', 'bread', 400, 250, 1.04],
    ['us', 'ус', 'us', 'Wasser', 'water', 642, 232, 1.04], ['buuz', 'бууз', 'buuz', 'Teigtaschen', 'dumplings', 400, 410, 1.06], ['ondog', 'өндөг', 'öndög', 'Ei', 'egg', 648, 424, .86]] },
  { id: 'ongo', t: 'Өнгө', de: 'Farben', en: 'Colours', tb: '#1d4f8f', tl: '#dcecf7', k: 'deel', w: [
    ['ulaan', 'улаан', 'ulaan', 'rot', 'red', 160, 172, 1.02], ['tsenher', 'цэнхэр', 'tsenkher', 'blau', 'blue', 400, 182, 1.02], ['shar', 'шар', 'shar', 'gelb', 'yellow', 640, 172, 1.02],
    ['nogoon', 'ногоон', 'nogoon', 'grün', 'green', 160, 418, 1.02], ['yagaan', 'ягаан', 'yagaan', 'rosa', 'pink', 400, 428, 1.02], ['tsagaan', 'цагаан', 'tsagaan', 'weiss', 'white', 640, 418, 1.02]] },
  { id: 'too', t: 'Тоо', de: 'Zahlen', en: 'Numbers', tb: '#7a4413', tl: '#ffe3a1', w: [
    ['neg', 'нэг', 'neg', 'eins', 'one', 304, 112, .84], ['hoyor', 'хоёр', 'khoyor', 'zwei', 'two', 494, 112, .84], ['gurav', 'гурав', 'gurav', 'drei', 'three', 684, 112, .84],
    ['dorov', 'дөрөв', 'döröv', 'vier', 'four', 112, 302, .84], ['tav', 'тав', 'tav', 'fünf', 'five', 304, 302, .84], ['zurgaa', 'зургаа', 'zurgaa', 'sechs', 'six', 494, 302, .84], ['doloo', 'долоо', 'doloo', 'sieben', 'seven', 684, 302, .84],
    ['naim', 'найм', 'naim', 'acht', 'eight', 208, 492, .84], ['yos', 'ес', 'yes', 'neun', 'nine', 400, 492, .84], ['arav', 'арав', 'arav', 'zehn', 'ten', 592, 492, .84]] },
  { id: 'bie', t: 'Миний бие', de: 'Mein Körper', en: 'My body', tb: '#a32a5e', tl: '#ffe3ee', gap: 'warm', w: [
    ['nud', 'нүд', 'nüd', 'Augen', 'eyes', 400, 200, 1, [[400, 202, 1.02]]], ['hamar', 'хамар', 'khamar', 'Nase', 'nose', 400, 262, 1, [[400, 258, .34]]], ['am', 'ам', 'am', 'Mund', 'mouth', 400, 308, 1, [[400, 306, .46]]],
    ['chih', 'чих', 'chikh', 'Ohren', 'ears', 400, 240, 1, [[240, 226, .5, 1], [560, 226, .5]]], ['gar', 'гар', 'gar', 'Hände', 'hands', 400, 420, 1, [[146, 420, .54, 0, -62], [654, 420, .54, 1, 62]]], ['hol', 'хөл', 'khöl', 'Füsse', 'feet', 400, 545, 1, [[340, 540, .5, 1], [460, 540, .5]]]] },
  { id: 'baigal', t: 'Байгаль', de: 'Natur', en: 'Nature', tb: '#27306b', tl: '#e2e4fb', gap: 'light', w: [
    ['nar', 'нар', 'nar', 'Sonne', 'sun', 130, 120, 1], ['mod', 'мод', 'mod', 'Baum', 'tree', 150, 378, 1.34], ['uul', 'уул', 'uul', 'Berg', 'mountain', 396, 284, 1.42],
    ['sar', 'сар', 'sar', 'Mond', 'moon', 676, 118, .98], ['od', 'од', 'od', 'Stern', 'star', 520, 104, .56], ['tsetseg', 'цэцэг', 'tsetseg', 'Blume', 'flower', 632, 446, 1.14]] },
  { id: 'hodol', t: 'Хөдөлгөөн', de: 'Bewegung', en: 'Moves', tb: '#0f6f69', tl: '#d5f1e4', cmd: 1, vo: '-arai', w: [
    ['user', 'үсрээрэй', 'üsreerei', 'spring bitte', 'please jump', 140, 176, 1.16], ['suuh', 'суугаарай', 'suugaarai', 'setz dich bitte', 'please sit down', 400, 186, 1.12], ['gui', 'гүйгээрэй', 'güigeerei', 'renn bitte', 'please run', 658, 184, 1.16],
    ['id', 'идээрэй', 'ideerei', 'iss bitte', 'please eat', 140, 452, 1.14], ['bujigle', 'бүжиглээрэй', 'büjigleerei', 'tanz bitte', 'please dance', 400, 454, 1.16], ['unt', 'унтаарай', 'untaarai', 'schlaf bitte', 'please sleep', 660, 456, 1.14]] },
  /* second rug: every day (r: 2) */
  { id: 'eeldeg', r: 2, t: 'Эелдэг үгс', de: 'Höfliche Wörter', en: 'Polite words', tb: '#7d3a1c', tl: '#ffeec2', cmd: 1, w: [
    ['sbu', 'сайн байна уу?', 'sain baina uu?', 'guten Tag', 'hello', 400, 152, 1.12], ['bayarlalaa', 'баярлалаа', 'bayarlalaa', 'danke', 'thank you', 667, 156, 1.16], ['mend', 'өглөөний мэнд', 'öglöönii mend', 'guten Morgen', 'good morning', 133, 152, 1.12],
    ['uuchlaarai', 'уучлаарай', 'uuchlaarai', 'Entschuldigung', 'sorry', 133, 452, 1.14], ['bayartai', 'баяртай', 'bayartai', 'auf Wiedersehen', 'goodbye', 400, 454, 1.14], ['amraarai', 'сайхан амраарай', 'saikhan amraarai', 'gute Nacht', 'good night', 667, 450, 1.14]] },
  { id: 'hiih', r: 2, t: 'Хийх зүйлс', de: 'Was wir tun', en: 'Things to do', tb: '#1f5c8c', tl: '#dff1fa', cmd: 1, w: [
    ['garaa', 'гараа угаагаарай', 'garaa ugaagaarai', 'wasch bitte die Hände', 'please wash your hands', 141, 214, 1.02], ['shudee', 'шүдээ угаагаарай', 'shüdee ugaagaarai', 'putz bitte die Zähne', 'please brush your teeth', 401, 228, 1], ['huvtsaa', 'хувцсаа өмсөөрэй', 'khuvtsaa ömsöörei', 'zieh dich bitte an', 'please get dressed', 661, 224, 1.06],
    ['gutlaa', 'гутлаа өмсөөрэй', 'gutlaa ömsöörei', 'zieh bitte die Schuhe an', 'please put on your shoes', 141, 480, 1.08], ['togloomoo', 'тоглоомоо хураагаарай', 'togloomoo khuraagaarai', 'räum bitte die Spielsachen auf', 'please tidy up your toys', 401, 482, 1.08], ['naashaa', 'наашаа ирээрэй', 'naashaa ireerei', 'komm bitte her', 'please come here', 661, 480, 1.12]] },
  { id: 'medremj', r: 2, t: 'Мэдрэмж', de: 'Wie es mir geht', en: 'How I feel', tb: '#6b3f8f', tl: '#fff0c4', cmd: 1, w: [
    ['olsoj', 'өлсөж байна', 'ölsöj baina', 'ich habe Hunger', 'I am hungry', 133, 150, 1.02], ['bayarlaj', 'баярлаж байна', 'bayarlaj baina', 'ich freue mich', 'I am happy', 667, 456, 1.04], ['daarch', 'даарч байна', 'daarch baina', 'mir ist kalt', 'I am cold', 667, 152, 1.02],
    ['tsangaj', 'цангаж байна', 'tsangaj baina', 'ich habe Durst', 'I am thirsty', 400, 150, 1.02], ['yadarch', 'ядарч байна', 'yadarch baina', 'ich bin müde', 'I am tired', 133, 452, 1.02], ['ovdoj', 'өвдөж байна', 'övdöj baina', 'es tut weh', 'it hurts', 400, 452, 1.02]] },
  { id: 'huvtsas', r: 2, t: 'Хувцас', de: 'Kleider', en: 'Clothes', tb: '#2c5f4e', tl: '#e3f3e4', w: [
    ['malgai', 'малгай', 'malgai', 'Mütze', 'hat', 133, 434, .98], ['gutal', 'гутал', 'gutal', 'Schuhe', 'shoes', 400, 430, 1.08], ['tsamts', 'цамц', 'tsamts', 'Pulli', 'shirt', 400, 164, 1.12],
    ['oroolt', 'ороолт', 'oroolt', 'Schal', 'scarf', 133, 158, 1.08], ['omd', 'өмд', 'ömd', 'Hose', 'trousers', 667, 166, 1.12], ['beelii', 'бээлий', 'beelii', 'Handschuhe', 'gloves', 667, 432, .98]] },
  { id: 'manaiger', r: 2, t: 'Манай гэр', de: 'Unser Zuhause', en: 'Our home', tb: '#8a4a1c', tl: '#ffe9c4', w: [
    ['haalga', 'хаалга', 'khaalga', 'Tür', 'door', 112, 250, 1.36], ['tsonh', 'цонх', 'tsonkh', 'Fenster', 'window', 364, 176, 1.12], ['or', 'ор', 'or', 'Bett', 'bed', 652, 364, 1.36],
    ['gerel', 'гэрэл', 'gerel', 'Licht', 'light', 610, 104, 1.02], ['shiree', 'ширээ', 'shiree', 'Tisch', 'table', 282, 458, 1.12], ['sandal', 'сандал', 'sandal', 'Stuhl', 'chair', 474, 462, .92]] },
  { id: 'agaar', r: 2, t: 'Цаг агаар', de: 'Wetter', en: 'Weather', tb: '#28527a', tl: '#e6f2fb', cmd: 1, w: [
    ['nartai', 'нартай байна', 'nartai baina', 'es ist sonnig', 'it is sunny', 130, 140, 1.12], ['boroo', 'бороо орж байна', 'boroo orj baina', 'es regnet', 'it is raining', 672, 142, 1.12], ['tsas', 'цас орж байна', 'tsas orj baina', 'es schneit', 'it is snowing', 662, 440, 1.2],
    ['salhi', 'салхитай байна', 'salkhitai baina', 'es ist windig', 'it is windy', 398, 134, 1], ['haluun', 'халуун байна', 'khaluun baina', 'es ist heiss', 'it is hot', 132, 444, 1.14], ['huiten', 'хүйтэн байна', 'khüiten baina', 'es ist kalt', 'it is cold', 414, 444, 1.14]] },
  { id: 'tsetserleg', r: 2, t: 'Цэцэрлэг', de: 'Kindergarten', en: 'Kindergarten', tb: '#8c2f4f', tl: '#fff1cc', w: [
    ['nom', 'ном', 'nom', 'Buch', 'book', 136, 192, 1.04], ['bombog', 'бөмбөг', 'bömbög', 'Ball', 'ball', 660, 464, 1.02], ['harandaa', 'харандаа', 'kharandaa', 'Farbstift', 'pencil', 400, 182, 1.04],
    ['tsunh', 'цүнх', 'tsünkh', 'Tasche', 'bag', 140, 444, 1.16], ['haich', 'хайч', 'khaich', 'Schere', 'scissors', 400, 452, 1.02], ['tsaas', 'цаас', 'tsaas', 'Papier', 'paper', 664, 188, 1.04]] },
  { id: 'unaa', r: 2, t: 'Унаа', de: 'Unterwegs', en: 'Getting around', tb: '#3a4a86', tl: '#e6ecfa', w: [
    ['tramvai', 'трамвай', 'tramvai', 'Tram', 'tram', 566, 306, 1.18], ['mashin', 'машин', 'mashin', 'Auto', 'car', 672, 480, 1.08], ['ongots', 'онгоц', 'ongots', 'Flugzeug', 'plane', 506, 92, 1.02],
    ['dugui', 'дугуй', 'dugui', 'Velo', 'bicycle', 410, 484, 1], ['avtobus', 'автобус', 'avtobus', 'Bus', 'bus', 146, 468, 1.24], ['galttereg', 'галт тэрэг', 'galt tereg', 'Zug', 'train', 176, 180, 1.06]] },
  /* third rug: further on (r: 3) */
  { id: 'zerleg', r: 3, t: 'Зэрлэг амьтад', de: 'Wilde Tiere', en: 'Wild animals', tb: '#3a6a3a', tl: '#e3f2c2', w: [
    ['baavgai', 'баавгай', 'baavgai', 'Bär', 'bear', 652, 236, 1.2], ['chono', 'чоно', 'chono', 'Wolf', 'wolf', 124, 264, 1.1], ['uneg', 'үнэг', 'üneg', 'Fuchs', 'fox', 318, 456, 1.04],
    ['buga', 'буга', 'buga', 'Hirsch', 'deer', 398, 230, 1.12], ['tuulai', 'туулай', 'tuulai', 'Hase', 'hare', 112, 492, .92], ['shuvuu', 'шувуу', 'shuvuu', 'Vogel', 'bird', 256, 92, .8],
    ['zagas', 'загас', 'zagas', 'Fisch', 'fish', 682, 506, .94], ['zaraa', 'зараа', 'zaraa', 'Igel', 'hedgehog', 478, 518, .8]] },
  { id: 'shinejil', r: 3, t: 'Шинэ жил', de: 'Neujahr', en: 'New Year', tb: '#2a4a8c', tl: '#dfeafa', w: [
    ['gatsuur', 'гацуур', 'gatsuur', 'Tannenbaum', 'fir tree', 400, 238, 1.56], ['beleg', 'бэлэг', 'beleg', 'Geschenk', 'present', 398, 500, .84], ['ovgon', 'Өвлийн өвгөн', 'övliin övgön', 'Väterchen Frost', 'Father Winter', 142, 280, 1.26],
    ['tsasanhun', 'цасан хүн', 'tsasan khün', 'Schneemann', 'snowman', 660, 284, 1.22], ['charga', 'чарга', 'charga', 'Schlitten', 'sledge', 150, 500, 1.06], ['teshuur', 'тэшүүр', 'teshüür', 'Schlittschuhe', 'ice skates', 652, 504, .94]] },
  { id: 'jims', r: 3, t: 'Жимс, ногоо', de: 'Obst und Gemüse', en: 'Fruit and vegetables', tb: '#7a2f52', tl: '#fff0c9', w: [
    ['luuvan', 'лууван', 'luuvan', 'Karotte', 'carrot', 133, 190, .98], ['looli', 'улаан лооль', 'ulaan looli', 'Tomate', 'tomato', 400, 194, .94], ['tarvas', 'тарвас', 'tarvas', 'Wassermelone', 'watermelon', 667, 188, 1],
    ['guzeelzgene', 'гүзээлзгэнэ', 'güzeelzgene', 'Erdbeere', 'strawberry', 133, 460, .94], ['hemh', 'өргөст хэмх', 'örgöst khemkh', 'Gurke', 'cucumber', 400, 458, 1], ['toms', 'төмс', 'töms', 'Kartoffeln', 'potatoes', 667, 462, .96]] },
  { id: 'galtogoo', r: 3, t: 'Гал тогоо', de: 'Küche', en: 'Kitchen', tb: '#1d6a72', tl: '#dff3f0', w: [
    ['ayaga', 'аяга', 'ayaga', 'Tasse', 'cup', 142, 436, 1.04], ['tavag', 'таваг', 'tavag', 'Teller', 'plate', 138, 168, 1.02], ['halbaga', 'халбага', 'khalbaga', 'Löffel', 'spoon', 392, 150, 1.02, [[392, 150, 1.02, 0, 148]]],
    ['seree', 'сэрээ', 'seree', 'Gabel', 'fork', 546, 150, 1.02, [[546, 150, 1.02, 0, 148]]], ['hutga', 'хутга', 'khutga', 'Messer', 'knife', 700, 150, 1.02, [[700, 150, 1.02, 0, 148]]], ['togoo', 'тогоо', 'togoo', 'Kochtopf', 'cooking pot', 520, 424, 1.36]] },
  { id: 'tomjijig', r: 3, t: 'Том, жижиг', de: 'Gross und klein', en: 'Big and small', tb: '#8a4a12', tl: '#fff0d0', cmd: 1, w: [
    ['tom', 'том', 'tom', 'gross', 'big', 133, 150, 1.14], ['jijig', 'жижиг', 'jijig', 'klein', 'small', 133, 452, 1.14], ['urt', 'урт', 'urt', 'lang', 'long', 400, 150, 1.16],
    ['bogino', 'богино', 'bogino', 'kurz', 'short', 400, 452, 1.16], ['hurdan', 'хурдан', 'khurdan', 'schnell', 'fast', 672, 154, 1.14], ['udaan', 'удаан', 'udaan', 'langsam', 'slow', 667, 446, 1.1]] },
  { id: 'haanabn', r: 3, t: 'Хаана байна?', de: 'Wo ist es?', en: 'Where is it?', tb: '#6a2f7d', tl: '#dff0ea', cmd: 1, w: [
    ['deer', 'дээр', 'deer', 'auf', 'on top', 133, 176, 1.12], ['door', 'доор', 'door', 'unter', 'underneath', 400, 172, 1.1], ['dotor', 'дотор', 'dotor', 'in, drinnen', 'inside', 667, 176, 1.08],
    ['hajuud', 'хажууд', 'khajuud', 'neben', 'beside', 133, 470, 1.12], ['ard', 'ард', 'ard', 'hinter', 'behind', 400, 464, 1.1], ['urd', 'урд', 'urd', 'vor', 'in front', 667, 464, 1.1]] },
  { id: 'yuuhiij', r: 3, t: 'Юу хийж байна?', de: 'Was machen sie?', en: 'What are they doing?', tb: '#24568f', tl: '#fff1d6', cmd: 1, w: [
    ['unshij', 'ээж ном уншиж байна', 'eej nom unshij baina', 'Mama liest ein Buch', 'Mum is reading a book', 141, 206, .98], ['hoolhij', 'аав хоол хийж байна', 'aav khool khiij baina', 'Papa kocht', 'Dad is cooking', 401, 204, .96], ['duulj', 'эгч дуулж байна', 'egch duulj baina', 'die grosse Schwester singt', 'big sister is singing', 663, 204, .96],
    ['muur', 'муур сүү ууж байна', 'muur süü uuj baina', 'die Katze trinkt Milch', 'the cat is drinking milk', 140, 470, 1.06], ['ineej', 'дүү инээж байна', 'düü ineej baina', 'das kleine Geschwister lacht', 'the little one is laughing', 402, 470, 1.02], ['guij', 'нохой гүйж байна', 'nokhoi güij baina', 'der Hund rennt', 'the dog is running', 662, 478, 1.08]] },
  { id: 'naadam', r: 3, t: 'Наадам', de: 'Naadam-Fest', en: 'Naadam festival', tb: '#8c2a24', tl: '#dff0fb', w: [
    ['ger', 'гэр', 'ger', 'Jurte, Zuhause', 'yurt, home', 134, 226, 1.16], ['huur', 'морин хуур', 'morin khuur', 'Pferdekopfgeige', 'horsehead fiddle', 128, 472, 1.06], ['boh', 'бөх', 'bökh', 'Ringer', 'wrestler', 400, 420, 1.28],
    ['numsum', 'нум сум', 'num sum', 'Pfeil und Bogen', 'bow and arrow', 668, 216, 1.02], ['huushuur', 'хуушуур', 'khuushuur', 'frittierte Teigtaschen', 'fried meat pasties', 668, 462, 1.02], ['dalbaa', 'далбаа', 'dalbaa', 'Fahne', 'flag', 412, 172, .96]] }
];
/* Short phrases that the game glues to the words: "Морь" + "хаана байна?" */
const GLUE = [
  ['uu', 'Сайн уу?', 'sain uu?', 'Hallo', 'hello'], ['haana', 'хаана байна?', 'khaana baina?', 'wo ist …?', 'where is …?'], ['ene', 'Энэ бол', 'ene bol', 'das ist …', 'this is …'], ['deel', 'дээл', 'deel', 'Deel (Mantel)', 'deel (robe)'],
  ['zov', 'Зөв!', 'zöv!', 'richtig', 'right'], ['mash', 'Маш сайн!', 'mash sain!', 'sehr gut', 'very good'], ['bayar', 'Баяр хүргэе!', 'bayar khürgeye!', 'Gratuliere', 'congratulations'], ['dahiad', 'Дахиад!', 'dakhiad!', 'nochmals', 'again'], ['shagai', 'Шагай!', 'shagai!', 'Knöchelspiel', 'ankle bones']
];
/* Pictures that look or mean nearly the same: never offered side by side in a mixed round. */
const TWINS = [['unt', 'amraarai', 'or', 'mend'], ['tsas', 'huiten', 'daarch', 'tsasanhun'], ['nartai', 'haluun', 'nar'], ['gutal', 'gutlaa', 'hol', 'teshuur'], ['gar', 'garaa'], ['id', 'olsoj', 'buuz'], ['us', 'tsangaj', 'garaa'], ['sbu', 'emee', 'bayartai'], ['naashaa', 'eej', 'gui'],
  ['bombog', 'togloomoo'], ['tsamts', 'huvtsaa'], ['bayarlaj', 'bayarlalaa', 'user'], ['galttereg', 'neg', 'hoyor', 'gurav', 'dorov', 'tav', 'zurgaa', 'doloo', 'naim', 'yos', 'arav'], ['ovdoj', 'uuchlaarai'], ['sar', 'od', 'amraarai'], ['suuh', 'sandal'], ['tsunh', 'bayartai'],
  ['chono', 'nohoi', 'guij'], ['alim', 'looli'], ['gatsuur', 'mod'], ['beleg', 'bayarlalaa'], ['ovgon', 'ovoo'], ['hurdan', 'mori'], ['unshij', 'nom', 'eej'], ['hoolhij', 'aav', 'togoo'], ['duulj', 'egch'], ['ineej', 'duu', 'bayarlaj'], ['muur', 'suu']];

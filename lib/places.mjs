/* places.mjs: which prefecture a venue is in, and venue names inside a sentence.

   Written here from place names everybody knows (prefectures, cities, the districts where live houses
   are). No outside service is asked. A place that could be two prefectures (日本橋, 府中) is left out:
   an empty answer is better than a wrong one. */

export const REGIONS = [
  ['北海道・東北', ['北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県']],
  ['関東', ['東京都', '神奈川県', '埼玉県', '千葉県', '茨城県', '栃木県', '群馬県']],
  ['中部', ['新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県', '静岡県', '愛知県']],
  ['関西', ['大阪府', '京都府', '兵庫県', '奈良県', '滋賀県', '和歌山県', '三重県']],
  ['中国・四国', ['鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県']],
  ['九州・沖縄', ['福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県']],
];
export const PREFS = REGIONS.flatMap(r => r[1]);

/* A single kanji that is a place only when it stands alone (栄, 柏, 堺, 港). */
const alone = k => `(?<![一-龯々])${k}(?![一-龯々])`;

/* District and city names, the more exact ones first. Each row: prefecture, Japanese names, romaji. */
const ROWS = [
  ['神奈川県', '新横浜|横浜|みなとみらい|関内|桜木町|川崎|溝の口|武蔵小杉|藤沢|厚木|相模原|小田原|横須賀|鎌倉|海老名|平塚|茅ヶ崎', 'yokohama|kawasaki|shin-?yokohama'],
  ['埼玉県', 'さいたま|大宮|浦和|川口|所沢|越谷|川越|熊谷|春日部|西川口', 'saitama|omiya'],
  ['千葉県', '千葉|船橋|松戸|幕張|舞浜|本八幡|津田沼|木更津|成田|' + alone('柏'), 'chiba|kashiwa|makuhari'],
  ['茨城県', '水戸|つくば|土浦|日立', 'mito|tsukuba'],
  ['栃木県', '宇都宮|小山|足利', 'utsunomiya'],
  ['群馬県', '高崎|前橋|伊勢崎', 'takasaki|maebashi'],
  ['東京都', '渋谷|新宿|歌舞伎町|新大久保|高田馬場|池袋|大塚|巣鴨|秋葉原|アキバ|上野|浅草|御徒町|神田|御茶ノ水|お茶の水|水道橋|後楽園|飯田橋|四谷|市ヶ谷|原宿|表参道|青山|代々木|初台|恵比寿|代官山|中目黒|目黒|五反田|大崎|品川|六本木|麻布|赤坂|溜池|虎ノ門|新橋|銀座|有楽町|日比谷|丸の内|お台場|台場|有明|豊洲|新木場|東雲|両国|錦糸町|亀戸|押上|北千住|赤羽|王子|蒲田|大森|大井町|白金高輪|下北沢|三軒茶屋|二子玉川|自由が丘|吉祥寺|中野|高円寺|阿佐ヶ谷|荻窪|西荻窪|西永福|下高井戸|明大前|町田|立川|八王子|国分寺|調布|三鷹|練馬|江古田|葛西|東京', 'shibuya|shinjuku|ikebukuro|akihabara|akiba|harajuku|ebisu|roppongi|akasaka|shimokitazawa|shimokita|kichijoji|ueno|asakusa|odaiba|toyosu|shinkiba|daikanyama|otsuka|nakano|koenji|tokyo'],
  ['大阪府', '大阪|梅田|心斎橋|難波|なんば|アメ村|アメリカ村|天王寺|阿倍野|あべの|十三|堀江|南堀江|北堀江|福島区|江坂|高槻|枚方|東大阪|' + alone('堺'), 'osaka|umeda|shinsaibashi|namba|nanba|amemura|horie'],
  ['京都府', '京都|河原町|烏丸|木屋町|祇園', 'kyoto'],
  ['兵庫県', '神戸|三宮|姫路|尼崎|西宮|明石', 'kobe|sannomiya|himeji'],
  ['奈良県', '奈良', 'nara'],
  ['滋賀県', '滋賀|大津|草津市|彦根', 'shiga|otsu'],
  ['和歌山県', '和歌山', 'wakayama'],
  ['三重県', '三重|四日市|鈴鹿|松阪|伊勢市', 'yokkaichi'],
  ['愛知県', '名古屋|大須|今池|新栄|金山|豊橋|岡崎|豊田市|一宮|' + alone('栄'), 'nagoya|osu|imaike|sakae'],
  ['静岡県', '静岡|浜松|沼津|清水区|富士市', 'shizuoka|hamamatsu'],
  ['岐阜県', '岐阜|大垣', 'gifu'],
  ['新潟県', '新潟|長岡|上越', 'niigata'],
  ['富山県', '富山|高岡', 'toyama'],
  ['石川県', '金沢|石川県', 'kanazawa'],
  ['福井県', '福井', 'fukui'],
  ['山梨県', '山梨|甲府', 'kofu'],
  ['長野県', '長野|松本|上田市', 'nagano|matsumoto'],
  ['北海道', '札幌|すすきの|ススキノ|旭川|函館|帯広|釧路|苫小牧|北海道', 'sapporo|susukino|hokkaido'],
  ['宮城県', '仙台|宮城', 'sendai'],
  ['青森県', '青森|弘前|八戸', 'aomori|hirosaki'],
  ['岩手県', '盛岡|岩手', 'morioka'],
  ['秋田県', '秋田', 'akita'],
  ['山形県', '山形|酒田', 'yamagata'],
  ['福島県', '福島県|福島市|郡山|いわき|会津', 'koriyama|iwaki'],
  ['広島県', '広島|福山|尾道|呉市', 'hiroshima'],
  ['岡山県', '岡山|倉敷', 'okayama'],
  ['山口県', '山口|下関|周南', 'yamaguchi'],
  ['鳥取県', '鳥取|米子', 'tottori|yonago'],
  ['島根県', '島根|松江|出雲', 'matsue'],
  ['香川県', '香川|高松', 'takamatsu'],
  ['愛媛県', '愛媛|松山', 'matsuyama'],
  ['徳島県', '徳島', 'tokushima'],
  ['高知県', '高知', 'kochi'],
  ['福岡県', '福岡|天神|博多|中洲|大名|小倉|北九州|久留米', 'fukuoka|tenjin|hakata|kokura'],
  ['佐賀県', '佐賀', 'saga'],
  ['長崎県', '長崎|佐世保', 'nagasaki|sasebo'],
  ['熊本県', '熊本', 'kumamoto'],
  ['大分県', '大分|別府', 'oita|beppu'],
  ['宮崎県', '宮崎', 'miyazaki'],
  ['鹿児島県', '鹿児島', 'kagoshima'],
  ['沖縄県', '沖縄|那覇|コザ|北谷', 'okinawa|naha'],
];
const AREAS = ROWS.map(([pref, ja, en]) => ({
  pref,
  ja: new RegExp(ja),
  en: new RegExp(`(?<![a-z])(?:${en})(?![a-z])`, 'i'),
  words: ja.split('|').filter(w => !w.startsWith('(?')),
}));

/* Halls whose name does not say where they are. */
const HALL_PREF = [
  [/(?:Spotify|TSUTAYA)\s?O-|duo\s?MUSIC|DiverCity|Zepp\s?Haneda|Zepp\s?Tokyo|日本武道館|山野ホール|harevutai|STUDIO\s?COAST|ステラボール|ビッグサイト|TOYOTA\s?ARENA\s?TOKYO/i, '東京都'],
  [/BIGCAT|味園/i, '大阪府'],
  [/ダイアモンドホール/, '愛知県'],
  [/DRUM\s?(?:LOGOS|Be-1)/i, '福岡県'],
];

/* The prefecture a venue (or a line naming a place) is in, or ''. A prefecture's own name wins, then the
   district that comes first in the words: 横浜アリーナ is 神奈川県 whatever follows. */
export function prefOf(text) {
  const t = String(text || '').normalize('NFKC');
  if (!t) return '';
  for (const p of PREFS) if (t.includes(p)) return p;
  for (const [re, p] of HALL_PREF) if (re.test(t)) return p;
  let best = '', at = Infinity;
  for (const a of AREAS) {
    const m = a.ja.exec(t);
    if (m && m.index < at) { at = m.index; best = a.pref; }
  }
  if (best) return best;
  for (const a of AREAS) {
    const m = a.en.exec(t);
    if (m && m.index < at) { at = m.index; best = a.pref; }
  }
  return best;
}

/* Halls known by a name of their own, wherever the district is written or not. */
const HALLS = [
  /Zepp\s?(?:Shinjuku|DiverCity|Haneda|Namba|Osaka Bayside|Nagoya|Fukuoka|Sapporo|Yokohama|Tokyo)(?:\s?\((?:TOKYO|OSAKA)\))?/i,
  /KT\s?Zepp\s?Yokohama/i,
  /(?:Spotify|TSUTAYA)\s?O-(?:EAST|WEST|nest|Crest)/i,
  /duo\s?MUSIC\s?EXCHANGE/i,
  /CLUB\s?QUATTRO/i,
  /豊洲PIT|日比谷野外大?音楽堂|日比谷野音|大阪城野外音楽堂|大阪城野音|日本武道館|中野サンプラザ|横浜アリーナ|パシフィコ横浜|幕張メッセ|東京ドームシティ(?:ホール)?|TOKYO DOME CITY HALL|LINE CUBE SHIBUYA|渋谷公会堂|山野ホール|品川インターシティホール|上野恩賜公園野外ステージ|上野水上音楽堂|新宿アルタ|お台場(?:フジテレビ)?[^\s]{0,8}(?:広場|ステージ)/i,
  /harevutai|ヒューリックホール東京|EX\s?THEATER\s?ROPPONGI|GARDEN\s?新木場FACTORY|USEN\s?STUDIO\s?COAST|BIGCAT|なんばHatch|味園ユニバース|ダイアモンドホール|DRUM\s?LOGOS|DRUM\s?Be-1/i,
];
const DISTRICTS = AREAS.flatMap(a => a.words).sort((a, b) => b.length - a.length).join('|');
const NAME = "[A-Za-z0-9][A-Za-z0-9\\-'.&+!]*(?: ?[A-Za-z0-9\\-'.&+!]+){0,3}";
const SUFFIX = 'ホール|劇場|会館|シアター|スタジオ|ステージ|広場|公園|センター|プラザ|音楽堂|野音|ドーム|アリーナ|スクエア|ガーデン|ライブハウス|カルチャーズ劇場|公会堂|文化会館|体育館';
/* 新宿BLAZE, 渋谷 CLUB QUATTRO, 心斎橋VARON, 秋葉原カルチャーズ劇場, 白金高輪SELENE b2 … */
const NEAR = new RegExp(
  `(?:${DISTRICTS})(?:[ ・]?(?:${NAME})(?:[ ・]?[ァ-ヶー一-龯]{1,10}(?:${SUFFIX}))?|[ ・]?[ァ-ヶーA-Za-z0-9一-龯]{1,14}(?:${SUFFIX}))`,
);

/* A venue named in the words, or ''. */
export function venueIn(text) {
  const t = String(text || '');
  let best = null;
  for (const re of HALLS.concat(NEAR)) {
    const m = re.exec(t);
    if (m && (!best || m.index < best.index)) best = m;
  }
  return best ? best[0].trim() : '';
}

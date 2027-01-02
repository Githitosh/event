/* The posts here are written for the test, in the way such announcements are usually written.
   The groups and events are not real. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { extractEvents, announcedIn, tagsOf, tidy, jstDay, noticeIn } from '../lib/extract.mjs';
import { announcements, amended, noticesOf, mergeAll, memoOf, groupsOf, picturePosts, eventsInPicture } from '../lib/merge.mjs';
import { prefOf, prefOfPlace, venueIn, PREFS, TOWNS_TWICE } from '../lib/places.mjs';
import { over, describe, endShown, endTime } from '../lib/calendar.mjs';
import { CITIES, SPOTS } from '../lib/towns.mjs';

const POSTED = '2026-11-29T03:00:00Z'; // Sunday, noon in Japan
const one = (text, at = POSTED) => { const e = extractEvents(text, at); assert.equal(e.length, 1, JSON.stringify(e)); return e[0]; };

test('an announcement with OPEN / START and the act\'s own time', () => {
  const e = one(`【出演情報】
12/5(土)
『サンプルアイドルフェス vol.3』
📍新宿BLAZE
OPEN 10:30 / START 11:00
出番 14:25〜
特典会 15:00〜
🎫 https://t.co/abcdefg
#サンプルフェス`);
  assert.deepEqual(
    { date: e.date, open: e.open, start: e.start, turn: e.turn, title: e.title, venue: e.venue, pref: e.pref },
    { date: '2026-12-05', open: '10:30', start: '11:00', turn: '14:25', title: 'サンプルアイドルフェス vol.3', venue: '新宿BLAZE', pref: '東京都' });
  assert.equal(e.kind, 'フェス');
  assert.equal(e.auto, false);
});

test('today, written as 本日, with Japanese labels and prices', () => {
  const e = one(`＼本日／
「ほしぞらナイト」
会場：渋谷 CLUB QUATTRO
🕐 開場17:30 開演18:00
前売¥3,000 当日¥3,500(+1D)
チケット→ https://t.co/xyz`);
  assert.equal(e.date, '2026-11-29');
  assert.equal(e.open, '17:30');
  assert.equal(e.start, '18:00');
  assert.equal(e.title, 'ほしぞらナイト');
  assert.equal(e.venue, '渋谷 CLUB QUATTRO');
  assert.equal(e.pref, '東京都');
  assert.equal(e.price, '前売 ¥3,000 / 当日 ¥3,500（+1D）');
});

test('a month\'s schedule gives one event for each day', () => {
  const list = extractEvents(`🗓12月スケジュール
12/1(火) 渋谷CYCLONE
12/5(土) 新宿ReNY
12/12(土) 大阪・心斎橋VARON
12/20(日) ワンマンライブ@Spotify O-WEST
1/10(日) 名古屋 今池GROW

ご予約お待ちしてます！`, POSTED);
  assert.deepEqual(list.map(e => e.date), ['2026-12-01', '2026-12-05', '2026-12-12', '2026-12-20', '2027-01-10']);
  assert.deepEqual(list.map(e => e.pref), ['東京都', '東京都', '大阪府', '東京都', '愛知県']);
  assert.equal(list[0].venue, '渋谷CYCLONE');
  assert.equal(list[3].venue, 'Spotify O-WEST');
  assert.equal(list[3].title, 'ワンマンライブ');
  assert.equal(list[2].venue, '大阪 心斎橋VARON');
});

test('a list of days, each with its own lines under it', () => {
  const list = extractEvents(`今週末のライブ！

11/30(月)
『月曜から対バン』
会場: 池袋EDGE
OPEN 18:00 START 18:30

12/3(木)
『木曜定期公演』
会場: 秋葉原カルチャーズ劇場
開場 19:00 / 開演 19:30`, POSTED);
  assert.equal(list.length, 2);
  assert.deepEqual([list[0].title, list[0].venue, list[0].open, list[0].start], ['月曜から対バン', '池袋EDGE', '18:00', '18:30']);
  assert.deepEqual([list[1].title, list[1].venue, list[1].open, list[1].start], ['木曜定期公演', '秋葉原カルチャーズ劇場', '19:00', '19:30']);
});

test('a birthday show with the year written', () => {
  const e = one(`🎂生誕祭のお知らせ🎂
2026年12月13日(日)
さくら生誕祭 〜Happy Birthday〜
会場：渋谷Milkyway
開場 18:00／開演 18:30`);
  assert.equal(e.date, '2026-12-13');
  assert.equal(e.title, 'さくら生誕祭 〜Happy Birthday〜');
  assert.equal(e.venue, '渋谷Milkyway');
  assert.equal(e.kind, '生誕祭');
  assert.equal(e.open, '18:00');
  assert.equal(e.start, '18:30');
});

test('the day tickets go on sale is not the event', () => {
  const e = one(`【チケット情報】
12/1(火)20:00〜 発売開始
12/20(日) ワンマンライブ「はじまりの日」
@ 下北沢シャングリラ
OPEN 17:00 / START 18:00`);
  assert.equal(e.date, '2026-12-20');
  assert.equal(e.title, 'はじまりの日');
  assert.equal(e.venue, '下北沢シャングリラ');
  assert.equal(e.kind, 'ワンマンライブ');
});

test('a day in January posted in December is next year', () => {
  const e = one('1/5(火) 新年ライブ at Zepp Shinjuku\nOPEN 17:00 START 18:00', '2026-12-28T10:00:00Z');
  assert.equal(e.date, '2027-01-05');
  assert.equal(e.venue, 'Zepp Shinjuku');
});

test('thanks for a day that is over give nothing; the next day named still counts', () => {
  assert.deepEqual(extractEvents('11/27(金) 渋谷CYCLONE ありがとうございました！\n最高の夜でした✨', POSTED), []);
  assert.deepEqual(extractEvents('本日はありがとうございました！\n新宿BLAZE、楽しかった〜', POSTED), []);
  assert.deepEqual(extractEvents('11/3 文化の日ライブの写真です', POSTED), []);
  const e = one('11/29 渋谷CYCLONE ありがとうございました！\n次は12/5(土) 新宿ReNYでライブです！');
  assert.equal(e.date, '2026-12-05');
  assert.equal(e.venue, '新宿ReNY');
});

test('posts that are not announcements give nothing', () => {
  for (const t of [
    /* (「おはよう☀️ 今日もがんばろうね」 gave nothing until 2026-12-03: a greeting is a plan now, below) */
    '今日もがんばろうね☀️',
    '今日のお昼は18:00から食べました笑',
    '明日は雨みたい。傘わすれずにね☔',
    '新曲のMV、12/1(火) 20:00 公開です！お楽しみに',
    'チェキ帳 1/2 サイズが出ました',
  ]) assert.deepEqual(extractEvents(t, POSTED), [], t);
  /* (「明日 21:00〜 配信するよ〜」 gave nothing until 2026-12-03: it is a plan told in passing now, below) */
});

test('tomorrow, with a time and a place', () => {
  const e = one('明日は対バンライブ！\n池袋EDGE\n出番 19:10〜19:35\n予約はリプで🙏');
  assert.equal(e.date, '2026-11-30');
  assert.equal(e.turn, '19:10');
  assert.equal(e.venue, '池袋EDGE');
  assert.equal(e.kind, '対バン');
});

test('two days written together', () => {
  const list = extractEvents('12/5(土)・6(日) 2DAYS\n『ふゆフェス』\n会場: 豊洲PIT\nOPEN 12:00', POSTED);
  assert.deepEqual(list.map(e => e.date), ['2026-12-05', '2026-12-06']);
  assert.equal(list[0].venue, '豊洲PIT');
  assert.equal(list[1].title, 'ふゆフェス');
});

test('full-width letters, 時 and 半, a weekday in English', () => {
  const e = one('１２／１９（土）定期公演\n場所：大阪 梅田Zeela\n開場18時半 開演19時');
  assert.deepEqual([e.date, e.open, e.start, e.pref, e.kind], ['2026-12-19', '18:30', '19:00', '大阪府', '定期公演']);
  const f = one('12.26 (sat) ONE MAN LIVE\nat Zepp Nagoya\nopen 16:00 / start 17:00');
  assert.deepEqual([f.date, f.venue, f.pref, f.open, f.start], ['2026-12-26', 'Zepp Nagoya', '愛知県', '16:00', '17:00']);
});

test('a free show, and a title that is only the kind when none is written', () => {
  const e = one('12/6(日) 入場無料！\nイオンモールでリリイベやります\n13:00〜 / 15:00〜');
  assert.equal(e.price, '入場無料');
  assert.equal(e.kind, 'リリースイベント');
  assert.equal(e.start, '13:00');
  const f = one('12/8(火)\nOPEN 18:30 START 19:00\n新宿LOFT');
  assert.equal(f.title, 'イベント');
  assert.equal(f.auto, true);
  assert.equal(f.venue, '新宿LOFT');
});

test('an account in plain letters after @ is not a place', () => {
  const e = one('12/9(水) 対バン\nw/ @sample_group @another_idol\nOPEN 18:00');
  assert.equal(e.venue, '');
});

test('a list keeps each day to itself', () => {
  const list = extractEvents(`🗓スケジュール
12/1(火) 心斎橋VARON
12/5(土) 名古屋 今池GROW
12/12(土) ワンマンライブ@Spotify O-WEST
12/20(日) 札幌 SPiCE
ご予約お待ちしてます！`, POSTED);
  assert.deepEqual(list.map(e => [e.title, e.auto, e.venue, e.pref]), [
    ['イベント', true, '心斎橋VARON', '大阪府'],
    ['イベント', true, '名古屋 今池GROW', '愛知県'],
    ['ワンマンライブ', false, 'Spotify O-WEST', '東京都'],
    ['イベント', true, '札幌 SPiCE', '北海道'],
  ]);
});

test('"after the show" is not looking back', () => {
  const e = one('＼本日／\n「テストアイドルまつり」\n会場：新宿BLAZE\n出番 14:00〜14:25\nOPEN 11:30\n物販は終演後！');
  assert.deepEqual([e.date, e.title, e.venue, e.turn, e.open], ['2026-11-29', 'テストアイドルまつり', '新宿BLAZE', '14:00', '11:30']);
});

test('real ways of writing: deadlines, sales, broadcasts are not the event', () => {
  /* the day to apply by is not the day of the tour */
  assert.deepEqual(extractEvents('🎀【本日まで】 #サンプル 5周年ツアー プレイガイド最速先行受付🎀\n\n『SAMPLE 5th ANNIVERSARY TOUR』\n\n▼プレイガイド最速先行🎫\n受付期間：～11/29(日)23:59', POSTED), []);
  /* a sale that starts today */
  assert.deepEqual(extractEvents('／\n 16th Single SAMPLE LIVE!!\n＼\n\n本日11月29日(日)12:00より\n一般発売がスタート*!(^^)!*\n\nご応募をお待ちしております🌸', POSTED), []);
  /* a radio programme */
  assert.deepEqual(extractEvents('📻✨#サンプルメディア情報✨📻\n\n@sample_radio にて❤️\n「さんぷるのねえ、聞いて？」をお届けします📻\n\n📅11/29(日) 19:30-20:00', POSTED), []);
  assert.deepEqual(extractEvents('ラジオ「青いサンプル室」に出演決定！\n📻11月29日9:30〜放送！', POSTED), []);
  /* a notice in front of the event: the name is the event\'s own line */
  const e = one('🎫💛＼お申し込みは本日まで！／12/17（木）さんぷる生誕祭2026 プレリザーブ受付中💛🎫\n\nプレリザーブ受付は本日23:59までです！\nお忘れなく！✔️\n\n楽しみにしていてください🐈‍⬛🎸\n\n📅12/17（木）\nSAMPLE GROUP さんぷる 生誕祭 2026\n📍SGCホール有明    \n開場　17:30／開演　19:00\n\n⏰受付期間：～11/29(日) 23:59');
  assert.deepEqual([e.date, e.title, e.venue, e.pref, e.open, e.start], ['2026-12-17', 'SAMPLE GROUP さんぷる 生誕祭 2026', 'SGCホール有明', '東京都', '17:30', '19:00']);
  /* a tag in brackets is not the name; the day that is streamed, not the day to pay by */
  const f = one('＼＼【本日まで】🧡さんぷる 生誕オンライン特典会🧡／／\n\n📅 配信日時 \n2026年12月2日（水）18:30〜予定🎂\n\n⚠️ 入金期限 \n本日2026年11月29日（日）23:59まで');
  assert.deepEqual([f.date, f.start, f.title], ['2026-12-02', '18:30', 'さんぷる 生誕オンライン特典会']);
  /* a long hall name with its reading in brackets */
  const g = one('【本日まで】\n🏝️ #SAMPLEEXPO HAWAII2027\nファンクラブツアー3次募集🏝️\n\n2027年3月8日(月) \n「SAMPLEEXPO HAWAII 2027」\n📍TOM MOFFATT WAIKIKI SHELL(トム・モファット・ワイキキ・シェル)\n\n🗓️お申し込み期間:〜11/29(日)23:59まで');
  assert.deepEqual([g.date, g.title, g.venue], ['2027-03-08', 'SAMPLEEXPO HAWAII 2027', 'TOM MOFFATT WAIKIKI SHELL']);
});

test('real ways of writing: the act\'s time on a bill, words quoted in a sentence, the time of a sale', () => {
  const e = one('【 #サンプル遠征 11/29 2日目  】\n\n本日のLIVEでは📱\n「SE〜1曲目」まで、スマートフォンで動画撮影が可能です\n\n▷ 対バンライブ\n「SAMPLE IDOL FESTIVAL 2026 AUTUMN」\n📍 MOONDOG\n\n🎤 LIVE：11:05〜11:25\n📸 特典会：11:40〜13:30\n\n▷ オフ会\n15:00-受付開始');
  assert.deepEqual([e.date, e.title, e.venue, e.turn, e.start], ['2026-11-29', 'SAMPLE IDOL FESTIVAL 2026 AUTUMN', 'MOONDOG', '11:05', '']);
  const f = one('【LIVE情報🎙️】\n\n1月10日(日)\n\n 『SAMPLE GIRLS GIRLS』\n\n会場：ステラボール\n\n本日11/26 20:00より抽選申込開始🎟', '2026-11-26T12:00:00Z');
  assert.deepEqual([f.date, f.title, f.venue, f.pref, f.start], ['2027-01-10', 'SAMPLE GIRLS GIRLS', 'ステラボール', '東京都', '']);
});

test('any kind of event: a singer\'s tour, each line led by its city', () => {
  const list = extractEvents(`＜SAMPLE LIVE TOUR 2027 "blue"＞
【大阪】1/16(土) Zepp Namba
【愛知】1/23(土) Zepp Nagoya
【東京】2/6(土)・7(日) 東京国際フォーラム ホールA
【福岡】2/20(土) 福岡サンパレス
チケット一般発売中！`, POSTED);
  assert.deepEqual(list.map(e => [e.date, e.venue, e.pref]), [
    ['2027-01-16', 'Zepp Namba', '大阪府'], ['2027-01-23', 'Zepp Nagoya', '愛知県'],
    ['2027-02-06', '東京国際フォーラム ホールA', '東京都'], ['2027-02-07', '東京国際フォーラム ホールA', '東京都'], ['2027-02-20', '福岡サンパレス', '福岡県'],
  ]);
});

test('any kind of event: halls under their own headings, and a hall the show is named after', () => {
  const list = extractEvents(`■東京公演
2027年1月9日(土) NHKホール
開場17:00 / 開演18:00
■大阪公演
2027年1月16日(土) フェスティバルホール
開場17:00 / 開演18:00`, POSTED);
  assert.deepEqual(list.map(e => [e.date, e.title, e.venue, e.pref, e.start]), [['2027-01-09', '東京公演', 'NHKホール', '東京都', '18:00'], ['2027-01-16', '大阪公演', 'フェスティバルホール', '大阪府', '18:00']]);
  const e = one('1月23日(土)東京国際フォーラム公演\n「Sample Premium Concert 2026 "Stray Cat" - hiss -」\n最速先行受付(年額会員対象)は、本日23:59までとなります。');
  assert.deepEqual([e.date, e.title, e.venue, e.pref, e.kind], ['2027-01-23', 'Sample Premium Concert 2026 "Stray Cat" - hiss', '東京国際フォーラム', '東京都', 'コンサート']);
  /* a festival: the act's own day and time, not the days the festival runs */
  const f = one('LIVE｜「COUNTDOWN SAMPLE 26/27」\n\nさんぷるは、12月31日(木)20:05〜\nEARTH STAGEに出演いたします。\n\n開催日程：2026年12月26日(土)・27日(日)/29日(火)・30日(水)・31日(木)\n会場：幕張メッセ国際展示場1～11ホール・イベントホール');
  assert.deepEqual([f.date, f.start, f.title, f.pref], ['2026-12-31', '20:05', 'COUNTDOWN SAMPLE 26/27', '千葉県']);
});

test('any kind of event: a play\'s run, an exhibition, a talk, a signing, a comedian\'s show', () => {
  const play = one('舞台「さんぷるの森」\n2026年12月5日(土)〜12月14日(月)\n会場：新国立劇場 小劇場\nチケット好評発売中！');
  assert.deepEqual([play.date, play.until, play.title, play.venue, play.pref, play.kind], ['2026-12-05', '2026-12-14', 'さんぷるの森', '新国立劇場 小劇場', '東京都', '舞台']);
  /* a run that has begun is still on */
  const on = one('個展「ひかりの標本」開催中です！\n11/20(金)〜12/6(日) 11:00〜19:00\n場所：渋谷サンプルギャラリー\n入場無料');
  assert.deepEqual([on.date, on.until, on.kind, on.price], ['2026-11-20', '2026-12-06', '展示', '入場無料']);
  /* one that is over is not */
  assert.deepEqual(extractEvents('個展「ひかりの標本」\n11/1(日)〜11/15(日)\n場所：渋谷サンプルギャラリー', POSTED), []);
  const talk = one('新刊発売記念トークショー＆サイン会を開催します！\n12月12日(土) 14:00〜\n会場：紀伊國屋書店 新宿本店 9階イベントスペース\n※要整理券');
  assert.deepEqual([talk.date, talk.start, talk.venue, talk.pref, talk.kind], ['2026-12-12', '14:00', '紀伊國屋書店 新宿本店 9階イベントスペース', '東京都', 'トークイベント']);
  const owarai = one('単独ライブ「さんぷる寄席」\n12/19(土) ルミネtheよしもと\n開場18:30 開演19:00\n前売3,000円');
  assert.deepEqual([owarai.date, owarai.title, owarai.venue, owarai.pref, owarai.kind, owarai.price], ['2026-12-19', 'さんぷる寄席', 'ルミネtheよしもと', '東京都', 'お笑いライブ', '前売 ¥3,000']);
  const greet = one('映画『さんぷるの夏』公開記念舞台挨拶\n12/6(日) 12:30の回上映後\n会場: TOHOシネマズ日比谷\n登壇者(予定): さんぷる太郎');
  assert.deepEqual([greet.date, greet.title, greet.venue, greet.pref, greet.kind], ['2026-12-06', 'さんぷるの夏', 'TOHOシネマズ日比谷', '東京都', '上映・舞台挨拶']);
});

test('any kind of event: what is not one', () => {
  for (const t of [
    /* a television programme */
    '今夜21時〜 サンプルテレビ「うたの時間」に出演します！ぜひご覧ください📺',
    /* the days to apply, under a heading that says so */
    '本日12:00より、追加公演「Sample Concert」の最速先行受付を開始いたしました。\n\n【最速先行/Fastest Lottery Advance】\n11月14日(土)12:00〜11月23日(月祝)23:59\n\n※年会費コースのみお申し込みいただけます。',
    /* a deadline today, with "at" inside the title */
    'Sample Live at anywhere 2026 “Stray Cat”- purr -内で紹介させていただくお便り受付は、本日23:59までとなります。',
    /* a record coming out */
    'New Single「あおいろ」12/9(水)発売！\n予約受付中です',
    /* goods by mail */
    'ツアーグッズの通販は12/1(火)18:00〜12/15(火)23:59です',
  ]) assert.deepEqual(extractEvents(t, POSTED), [], t);
  /* 発売中 is how things stand, not a day of sale: the show still counts */
  const e = one('12/20(日) Zepp Haneda チケット発売中！\nOPEN 17:00 / START 18:00');
  assert.deepEqual([e.date, e.venue, e.open], ['2026-12-20', 'Zepp Haneda', '17:00']);
  /* a heading with its day in it; "会場MAP" is not the hall; これにて is not a place */
  const y = one('【#SAMPLE超惑星 11/29(日)福岡DAY2】\n超惑星 福岡公演DAY2!\n会場MAPと場外ブースのご案内です🪐');
  assert.deepEqual([y.date, y.title, y.venue, y.pref], ['2026-11-29', 'SAMPLE超惑星 福岡DAY2', '', '福岡県']);
  const a = one('改めて\n2027/01/23(土) - hiss - 追加公演\n最初の一歩 これにて完結です。');
  assert.deepEqual([a.date, a.venue], ['2027-01-23', '']);
});

test('any kind of event: a play on tour, a jazz club\'s way of writing, a shop\'s bulletin', () => {
  const list = extractEvents(`🎄#さんぷるミュージカル 🎄
稽古場より歌唱動画をお届け！

ミュージカル『ジョン＆サンプル』
🎟️チケット好評発売中🎟️

✨日程・会場✨
東京=12/4(金)～20(日) よみうり大手町ホール
大阪=12/24(木)～27(日) 梅田芸術劇場シアター・ドラマシティ
愛知=1/9(土)・10(日) 穂の国とよはし芸術劇場PLAT 主ホール
※公演回毎に出演者が異なります。`, POSTED);
  assert.deepEqual(list.map(e => [e.date, e.until, e.title, e.venue, e.pref, e.kind]), [
    ['2026-12-04', '2026-12-20', 'ジョン&サンプル', 'よみうり大手町ホール', '東京都', '舞台'],
    ['2026-12-24', '2026-12-27', 'ジョン&サンプル', '梅田芸術劇場シアター・ドラマシティ', '大阪府', '舞台'],
    ['2027-01-09', '', 'ジョン&サンプル', '穂の国とよはし芸術劇場PLAT 主ホール', '愛知県', '舞台'],
    ['2027-01-10', '', 'ジョン&サンプル', '穂の国とよはし芸術劇場PLAT 主ホール', '愛知県', '舞台'],
  ]);
  /* the heading in brackets is not the name; the line above the day is */
  const jazz = extractEvents('【Starting tonight】\nさんぷる恒例のステージがついに今夜開幕！\n\nSAMPLE AND THE BOOM BAPS\n"King of Stage at Sample Note Tokyo 2026"\n2026 11.29 sun., 11.30 mon.', POSTED);
  assert.deepEqual(jazz.map(e => [e.date, e.title]), [['2026-11-29', '"King of Stage at Sample Note Tokyo 2026"'], ['2026-11-30', '"King of Stage at Sample Note Tokyo 2026"']]);
  const club = one('【当日のチケット販売について】\n本日の公演につきまして、当日もチケットを販売しております。\n\n11/29(日) \nさんぷる和美\nアルバム発売記念ワンマンライブ\nat Billboard Live TOKYO\n\n[1st]開場15:00 / 開演16:00\n[2nd]開場18:00 / 開演19:00');
  assert.deepEqual([club.title, club.venue, club.pref, club.open, club.start], ['さんぷる和美', 'Billboard Live TOKYO', '東京都', '15:00', '16:00']);
  /* several events in several rooms: not one event */
  assert.deepEqual(extractEvents('本日11/29(日)サンプルレコード渋谷店ではイベントを開催🎊\n\n【イベント①】\nさんぷるシアター\nミニライブ＆特典会\n開演：12:00\n会場：屋上イベントスペース\n\n【イベント②】\nさんぷる愛\nミニライブ＆サイン会\n開演：17:00\n会場：8F クラシックフロア', POSTED), []);
  /* a shop\'s campaign */
  assert.deepEqual(extractEvents('【Sample Fes 2026 winter】\n\nサーキットフェスの開催を記念したコラボキャンペーンが決定！\n対象商品ご購入でポストカードが当たる抽選会を実施！\n\n＜開催期間＞\n12月1日(火)～12月7日(月)', POSTED), []);
});

test('any kind of event: a heading that is the name, a day inside a sentence, a club\'s own name', () => {
  const e = one('【SAMPLE VEGAS2027】\n\n出演日が3月20日に決定！！❤︎\n\nさんぷるの最高潮を見せます🔥\n\n🎫オフィシャル3次先行受付スタート！');
  assert.deepEqual([e.date, e.title], ['2027-03-20', 'SAMPLE VEGAS2027']);
  const b = one('【ISSAMPLE】\n来年デビュー30周年を迎えるさんぷるが毎年大好評のツアーを開催。\n今回は3都市でスペシャルなステージをお届けします✨\nチケットは公式HPにて発売中です！\n\n■12/8(火)-9(水) ビルボードライブ東京\nISSAMPLE\nPremium Live at Billboard Live 2026\n[1st]開演17:30 [2nd]開演20:30\n\n@sample_staff\n#billboardlivetokyo');
  assert.deepEqual([b.date, b.until, b.title, b.venue, b.pref, b.start], ['2026-12-08', '2026-12-09', 'ISSAMPLE', 'ビルボードライブ東京', '東京都', '17:30']);
});

test('any kind of event: a line of praise and a work somebody is known for are not the name', () => {
  const e = one('【Today\'s Artist】さんぷる和美\n\nスタジオサンプル映画『かぐやの物語』主題歌でも知られる彼女が、極上のひとときを描き出します。\n新年の始まりを華やかに彩る色彩豊かなアンサンブルと躍動感あふれるグルーヴが交差するステージをご堪能あれ\n\n1/5(火) ビルボードライブ東京\n[1st]開場17:00 開演18:00');
  assert.deepEqual([e.date, e.venue, e.open, e.title], ['2027-01-05', 'ビルボードライブ東京', '17:00', 'さんぷる和美']);
});

test('the name said to be the name: イベント: …', () => {
  const e = one('テスト\n日時 : 2026年11月30日 am5:00-5:05\nイベント: 朝起きて歯磨きと髭剃り\n会場 : 日本武道館');
  assert.deepEqual([e.date, e.start, e.title, e.venue, e.pref], ['2026-11-30', '05:00', '朝起きて歯磨きと髭剃り', '日本武道館', '東京都']);
  const f = one('公演名：さんぷる冬の陣\n日程：12/20(日)\n会場：なんばグランド花月\n開演 19:00');
  assert.deepEqual([f.date, f.title, f.venue, f.pref, f.start], ['2026-12-20', 'さんぷる冬の陣', 'なんばグランド花月', '大阪府', '19:00']);
});

test('places', () => {
  assert.equal(prefOf('新横浜NEW SIDE BEACH!!'), '神奈川県');
  assert.equal(prefOf('心斎橋VARON'), '大阪府');
  assert.equal(prefOf('Zepp Fukuoka'), '福岡県');
  assert.equal(prefOf('どこかのライブハウス'), '');
  assert.equal(prefOf('光栄です'), '');
  assert.equal(venueIn('会場は新宿BLAZEです'), '新宿BLAZE');
  assert.equal(venueIn('日比谷野音でワンマン'), '日比谷野音');
  assert.equal(venueIn('大阪 梅田芸術劇場シアター・ドラマシティ'), '梅田芸術劇場シアター・ドラマシティ');
  assert.equal(venueIn('よみうり大手町ホール'), 'よみうり大手町ホール');
  assert.equal(venueIn('渋谷にある大手町ホール'), '大手町ホール');
  assert.equal(venueIn('素敵なホールでした'), '');
  assert.equal(prefOf('日本ガイシホール'), '愛知県');
  assert.equal(prefOf('愛知'), '愛知県');
  assert.equal(prefOf('大阪 福島区のライブハウス'), '大阪府');
});

test('the prefecture of a place already found: the cities of Japan and places known by name', () => {
  /* the owner's own post (2026-11-30): 会場 : 箱根, and no prefecture came out */
  const [e] = extractEvents('テスト2\n日時 : 2026年12月2日 am5:00-5:30\nイベント: ジョギング\n会場 : 箱根', '2026-11-30T09:00:00Z');
  assert.deepEqual([e.date, e.start, e.title, e.venue, e.pref], ['2026-12-02', '05:00', 'ジョギング', '箱根', '神奈川県']);
  const at = (place, pref) => assert.equal(prefOfPlace(place), pref, place);
  at('箱根', '神奈川県'); at('箱根湯本', '神奈川県'); at('軽井沢プリンスホテル', '長野県'); at('北軽井沢', '群馬県');
  at('湯布院', '大分県'); at('石垣島', '沖縄県'); at('ハウステンボス', '長崎県'); at('USJ', '大阪府'); at('富士急ハイランド', '山梨県');
  at('ひたちなか', '茨城県'); at('龍ヶ崎', '茨城県'); at('龍ケ崎市', '茨城県'); at('塩釜', '宮城県'); at('四条畷', '大阪府'); at('世田谷', '東京都'); at('大田区', '東京都'); at('大田市', '島根県');
  /* what the short list of districts already knew stays */
  at('新横浜NEW SIDE BEACH!!', '神奈川県'); at('心斎橋VARON', '大阪府'); at('Zepp Fukuoka', '福岡県'); at('日本武道館', '東京都'); at('愛知', '愛知県'); at('渋谷 CLUB QUATTRO', '東京都');
  /* the place written first counts; of two that begin together, the longer */
  at('北広島', '北海道'); at('東広島市', '広島県'); at('金沢八景', '神奈川県'); at('金沢21世紀美術館', '石川県'); at('浜松町', '東京都'); at('浜松窓枠', '静岡県');
  at('長岡京', '京都府'); at('長岡', '新潟県'); at('大和郡山', '奈良県'); at('東京ディズニーランド', '千葉県'); at('草津温泉', '群馬県'); at('草津市', '滋賀県'); at('飛騨高山', '岐阜県');
  /* an empty answer is better than a wrong one: a family name or a common word is a city only with 市; a
     name that is a city in two prefectures is not known; a city of one letter is not found inside a word */
  at('小林', ''); at('小林市', '宮崎県'); at('国立劇場', ''); at('国立市', '東京都'); at('高山', ''); at('日向', ''); at('中間', ''); at('東海', '');
  at('府中', ''); at('府中市', ''); at('伊達', ''); assert.deepEqual(TOWNS_TWICE, ['伊達', '伊達市', '府中', '府中市']);
  at('光市', '山口県'); at('観光市場', ''); at('津市', '三重県'); at('日光', '栃木県'); at('自宅', ''); at('どこかのライブハウス', '');
  /* the list itself: every prefecture, the 792 cities (two written in a second spelling as well) */
  assert.deepEqual(CITIES.map(c => c[0]).sort(), [...PREFS].sort()); assert.deepEqual(SPOTS.map(c => c[0]).sort(), [...PREFS].sort());
  assert.equal(CITIES.reduce((n, c) => n + c[1].split(' ').length, 0), 792 + 2);
  /* what decides whether words are a place at all is not widened: only the districts do that */
  assert.equal(prefOf('箱根'), '');
});

test('days strung with a dot, a place behind an at-sign and what follows it, as real posts write them', () => {
  /* 12/5.12/6は…, 12/5.12は…: two days; the place stands behind an at-sign that follows a bracket, and
     ends where the sentence goes on. */
  let e = extractEvents('12/5.12/6は『サンプルクリスマス 2026』@ サンプルホール に出演するで🐙\n\nクリスマス両日出演💝', POSTED);
  assert.deepEqual(e.map(x => [x.date, x.title, x.venue]), [['2026-12-05', 'サンプルクリスマス 2026', 'サンプルホール'], ['2026-12-06', 'サンプルクリスマス 2026', 'サンプルホール']]);
  /* As many places as days on the line: each day has its own, in their order. */
  e = extractEvents('12/5.12は『サンプルリーグ 入れ替え戦』vol.2 @ SAMPLE BASE / vol.3 @ Zepp Shinjuku に出演するで🔥', POSTED);
  assert.deepEqual(e.map(x => [x.date, x.title, x.venue, x.pref]), [['2026-12-05', 'サンプルリーグ 入れ替え戦', 'SAMPLE BASE', ''], ['2026-12-12', 'サンプルリーグ 入れ替え戦', 'Zepp Shinjuku', '東京都']]);
  assert.equal(one('12/13は『サンプルフェス in OSAKA』 @なんばHatch に出演するで🐙 大阪ヒロフェス‼️').venue, 'なんばHatch');
  assert.equal(one('12/20 は「サンプルグレース Vol.9」@ BananaHall に出演するで🐙 大阪3man🎶お楽しみに💖').venue, 'BananaHall');
  assert.equal(one('12/5『サンプル舞闘会』 @ Zepp Osaka Bayside では、OPEN中、終演後にグッズ販売を行います').venue, 'Zepp Osaka Bayside');
  assert.equal(one('12/5は『サンプル単独公演』@ BIGCAT を開催するで🐙').venue, 'BIGCAT');
  /* A day written with its weekday, or a number that is no later day, is not strung on: as before. */
  assert.deepEqual(extractEvents('12/5(土).6(日) サンプルフェス\n@ 新宿BLAZE', POSTED).map(x => x.date), ['2026-12-05']);
  assert.deepEqual(extractEvents('12/5.3は ライブ @ 新宿BLAZE', POSTED).map(x => x.date), ['2026-12-05']);
  /* In a list of days, a name in quotes behind the day is the event's name, not its place; the city it
     ends with still says the prefecture. */
  e = extractEvents('12/11『サンプルリーグ入れ替え戦vol.2名古屋🍤』\n12/17『サンプルリーグ vol.3東京🗼』\nに出演します🔥🔥', POSTED);
  assert.deepEqual(e.map(x => [x.date, x.title, x.venue, x.pref]), [['2026-12-11', 'サンプルリーグ入れ替え戦vol.2名古屋', '', '愛知県'], ['2026-12-17', 'サンプルリーグ vol.3東京', '', '東京都']]);
});

test('a notice about an event announced before: what it says has changed, a day put off, an event called off', () => {
  const none = { days: [], to: '', open: '', start: '', turn: '', venue: '' };
  assert.equal(noticeIn('12/5(土) 『サンプルフェス』に出演します！', POSTED), null);
  assert.equal(noticeIn('12/5(土) サンプルフェス\n雨天の場合は中止となる場合があります', POSTED), null);
  assert.deepEqual(noticeIn('⚠️お詫びと訂正⚠️\nフライヤーの日付に誤りがありました。\n正しくは12/6開催となります。', POSTED), { ...none, kind: 'change', days: ['2026-12-06'], to: '2026-12-06' });
  assert.deepEqual(noticeIn('【開演時間変更のお知らせ】\n12/5(土)の公演は、開場17:30／開演18:30 に変更となりました。', POSTED), { ...none, kind: 'change', days: ['2026-12-05'], open: '17:30', start: '18:30' });
  /* A timetable that changed: the act's own time, with its sign; the other times have no word and are not taken. */
  assert.deepEqual(noticeIn('【お知らせ】\nタイムテーブルが変更となりました。\n🎤13:55〜14:15\n📸14:30〜15:45', POSTED), { ...none, kind: 'change', turn: '13:55' });
  assert.deepEqual(noticeIn('12/5(土)の公演は、12/20(日)に延期となりました。', POSTED), { ...none, kind: 'postpone', days: ['2026-12-05', '2026-12-20'], to: '2026-12-20' });
  assert.deepEqual(noticeIn('【公演延期のお知らせ】\n振替公演：12/20(日)', POSTED), { ...none, kind: 'postpone', days: ['2026-12-20'], to: '2026-12-20' });
  assert.deepEqual(noticeIn('【公演中止のお知らせ】\n12/5(土)『サンプルフェス』は中止となりました。', POSTED), { ...none, kind: 'cancel', days: ['2026-12-05'] });
  assert.deepEqual(noticeIn('会場が新宿BLAZEに変更となりました', POSTED), { ...none, kind: 'change', venue: '新宿BLAZE' });
  /* A day on a line about tickets is not the event's. */
  assert.deepEqual(noticeIn('チケット発売日が12/1に変更となりました', POSTED), { ...none, kind: 'change' });
});

test('a notice changes the event it is about: the one its post quotes, or the one on the day it names', () => {
  const NOW = Date.parse(POSTED);
  const post = (id, at, text, more = {}) => ({ id, h: 'sample_idol', name: 'さんぷる', at, text, urls: [], sensitive: false, pics: [], ...more });
  const first = post('100', '2026-11-20T03:00:00.000Z', '12/5(土) 『サンプルフェス』に出演します！\n@ 新宿BLAZE\nOPEN 17:00 / START 18:00');
  const list = posts => amended(announcements(posts, 'sample_idol', NOW), posts);
  const events = (posts, edits = {}) => mergeAll([list(posts)], '2026-11-29', edits);
  const row = e => [e.date, e.open, e.start, e.venue, e.changed || ''];
  /* It quotes the announcement: the times it gives with their words are the event's; the event is marked,
     and the notice's words stand under the announcement's in the memo. */
  const later = post('101', '2026-11-25T03:00:00.000Z', '【開演時間変更のお知らせ】\n開場 17:30 / 開演 18:30 に変更となりました。', { re: '100' });
  let e = events([first, later]);
  assert.deepEqual([e.length, row(e[0]), e[0].title, e[0].acts[0].keys], [1, ['2026-12-05', '17:30', '18:30', '新宿BLAZE', 'change'], 'サンプルフェス', ['100:2026-12-05']]);
  assert.match(memoOf(e[0]), /OPEN 17:00 \/ START 18:00\n\n【変更のお知らせ】\n【開演時間変更のお知らせ】\n開場 17:30 \/ 開演 18:30 に変更となりました。$/);
  assert.deepEqual(noticesOf([first, later]), [{ id: '101', at: '2026-11-25T03:00:00.000Z', text: later.text, urls: [], re: '100' }]);
  /* Applied again, nothing more changes; the notices kept do the same as the posts. */
  assert.deepEqual(amended(list([first, later]), [first, later]), list([first, later]));
  assert.deepEqual(amended(announcements([first], 'sample_idol', NOW), noticesOf([first, later])), list([first, later]));
  /* What it changed has the last word, whoever's announcement of the event was put down first; a time
     corrected by hand afterwards is the reader's. */
  const other = announcements([post('900', '2026-11-21T03:00:00.000Z', '12/5(土) サンプルフェス\n@ 新宿BLAZE\nSTART 18:00', { h: 'sample_actor' })], 'sample_actor', NOW);
  assert.deepEqual(row(mergeAll([other, list([first, later])], '2026-11-29')[0]), ['2026-12-05', '17:30', '18:30', '新宿BLAZE', 'change']);
  assert.equal(events([first, later], { '100:2026-12-05': { start: '19:00', at: 1 } })[0].start, '19:00');
  /* It quotes nothing, and names the day: the account's event on that day, announced before it. Its own
     words do not make a second event. */
  e = events([first, post('102', '2026-11-26T03:00:00.000Z', '12/5(土)の公演は、開演時間が変更となりました。\n開演 18:30')]);
  assert.deepEqual([e.length, row(e[0])], [1, ['2026-12-05', '17:00', '18:30', '新宿BLAZE', 'change']]);
  /* A day put off: the event moves to the new day and keeps its place and its name; what the reader
     corrected in it by hand stays with it (kept under the day as it was first read). */
  e = events([first, post('103', '2026-11-26T03:00:00.000Z', '【延期のお知らせ】\n12/20(日)に延期となりました。', { re: '100' })], { '100:2026-12-05': { venue: '渋谷WWW', at: 1 } });
  assert.deepEqual([e.length, row(e[0]), e[0].title, e[0].acts[0].keys], [1, ['2026-12-20', '17:00', '18:00', '渋谷WWW', 'postpone'], 'サンプルフェス', ['100:2026-12-05']]);
  /* An event called off is marked, not taken away. */
  e = events([first, post('104', '2026-11-26T03:00:00.000Z', '【公演中止のお知らせ】\n12/5(土)『サンプルフェス』は中止となりました。')]);
  assert.deepEqual([e.length, row(e[0])], [1, ['2026-12-05', '17:00', '18:00', '新宿BLAZE', 'cancel']]);
  /* Two days in one post, and the notice names one of them: only that day changes. */
  const two = post('200', '2026-11-20T03:00:00.000Z', '12/5.12/6は『サンプルクリスマス』@ サンプルホール に出演するで');
  e = events([two, post('201', '2026-11-26T03:00:00.000Z', '12/6(日)の開演は 19:00 に変更となりました', { re: '200' })]);
  assert.deepEqual(e.map(row), [['2026-12-05', '', '', 'サンプルホール', ''], ['2026-12-06', '', '19:00', 'サンプルホール', 'change']]);
  /* A notice that is about nothing the device knows changes nothing. */
  e = events([first, post('105', '2026-11-26T03:00:00.000Z', '12/9(水)の配信は時間が変更となりました。開始 21:00')]);
  assert.deepEqual(row(e.find(x => x.date === '2026-12-05')), ['2026-12-05', '17:00', '18:00', '新宿BLAZE', '']);
});

/* ---------- a plan told in passing (the owner asked for it, 2026-12-03) ---------- */
/* (the day of these posts: Wednesday, 2026-12-02 in Japan; `at('18:30')` is that time there) */
const at = hm => { const [h, m] = hm.split(':').map(Number); return new Date(Date.UTC(2026, 11, 2, h - 9, m)).toISOString(); };
const plans = (text, hm) => extractEvents(text, at(hm)).map(e => [e.date.slice(5), e.start, e.title, e.plan ? (e.guess ? 'guess' : 'plan') : 'event']);

test('a plan told in passing: a time and what is planned, with no day written', () => {
  /* The owner's own posts: a time and a word; the time in letters; and the remark that the post is a test. */
  assert.deepEqual(plans('23:59 夜食（テスト）', '23:56'), [['12-02', '23:59', '夜食', 'plan']]);
  assert.deepEqual(plans('0時30分にラーメン（テスト8）', '00:00'), [['12-02', '00:30', 'ラーメン', 'plan']]);
  /* A time that was over more than an hour before the post is the day after's. */
  assert.deepEqual(plans('0時30分にラーメン', '23:50'), [['12-03', '00:30', 'ラーメン', 'plan']]);
  assert.deepEqual(plans('7時に起きる', '23:10'), [['12-03', '07:00', '起きる', 'plan']]);
  assert.deepEqual(plans('12:00 ランチ', '12:40'), [['12-02', '12:00', 'ランチ', 'plan']]);
  /* 7時, 9時 written after noon: 19時, 21時, while that is still to come; later, the next morning. */
  assert.deepEqual(plans('9時から配信するよ〜', '18:30'), [['12-02', '21:00', '配信する', 'plan']]);
  assert.deepEqual(plans('3時に歯医者', '10:00'), [['12-02', '15:00', '歯医者', 'plan']]);
  assert.deepEqual(plans('8時に集合', '21:30'), [['12-03', '08:00', '集合', 'plan']]);
  /* The part of the day, and 午後 / pm, say which. */
  assert.deepEqual(plans('夜8時に集合', '10:00'), [['12-02', '20:00', '集合', 'plan']]);
  assert.deepEqual(plans('午後7時に散歩', '09:00'), [['12-02', '19:00', '散歩', 'plan']]);
  assert.deepEqual(plans('7pm ジム', '09:00'), [['12-02', '19:00', 'ジム', 'plan']]);
  /* What is said to the reader after it is no part of it; nor a tag's sign. */
  assert.deepEqual(plans('21時から配信します！みんな来てね', '18:30'), [['12-02', '21:00', '配信します', 'plan']]);
  assert.deepEqual(plans('21時から #スペース やります', '15:00'), [['12-02', '21:00', 'スペース やります', 'plan']]);
  /* The time on a line of its own: what stands under it. */
  assert.deepEqual(plans('23:59\n夜食', '23:50'), [['12-02', '23:59', '夜食', 'plan']]);
  /* 明日, 今日, and a day written: the day is theirs, and the time is as written. */
  assert.deepEqual(plans('明日7時にジョギング', '22:00'), [['12-03', '07:00', 'ジョギング', 'plan']]);
  assert.deepEqual(plans('明日 21:00〜 配信するよ〜', '12:00'), [['12-03', '21:00', '配信する', 'plan']]);
  assert.deepEqual(plans('12/5 10時 歯医者', '15:00'), [['12-05', '10:00', '歯医者', 'plan']]);
  /* Each sentence with a time of its own is a plan; the later ones of a post are numbered. */
  assert.deepEqual(plans('18時 美容院\n20時 ごはん', '15:00'), [['12-02', '18:00', '美容院', 'plan'], ['12-02', '20:00', 'ごはん', 'plan']]);
  assert.deepEqual(extractEvents('18時 美容院\n20時 ごはん', at('15:00')).map(e => e.n), [undefined, 1]);
  assert.deepEqual(plans('7時起床→8時出発→9時到着', '15:00'), [['12-03', '07:00', '起床→出発→到着', 'plan']]);
  assert.deepEqual(plans('明日のスケジュール\n7時 起床\n9時 出発', '22:00'), [['12-03', '07:00', '起床', 'plan'], ['12-03', '09:00', '出発', 'plan']]);
  /* An announcement is read as before, and is no plan. */
  assert.deepEqual(plans('今日は19時から渋谷でライブ', '10:00'), [['12-02', '19:00', 'ライブ', 'event']]);
  assert.equal(extractEvents('12/5(土) 『サンプルフェス』\n@ 新宿BLAZE\nSTART 18:00', at('15:00'))[0].plan, undefined);
  assert.deepEqual(announcedIn('23:59 夜食', at('23:56')), []);
});

test('a plan told in passing: no time written, and the time told from the time of the post', () => {
  /* The owner's own post (0:02, and 「推測」 on the row): the minute of the post (the owner, 2026-12-03:
     「時間は分刻みで書いて。投稿時刻に対してでいい」; the next half hour before, 0:30). */
  assert.deepEqual(plans('お腹すいた。カップ麺食べる（テスト 9）', '00:02'), [['12-02', '00:02', 'カップ麺食べる', 'guess']]);
  assert.deepEqual([plans('カップ麺食べる', '00:15'), plans('カップ麺食べる', '00:16')], [[['12-02', '00:15', 'カップ麺食べる', 'guess']], [['12-02', '00:16', 'カップ麺食べる', 'guess']]]);
  assert.deepEqual(plans('お風呂入って寝る〜', '23:40'), [['12-02', '23:40', 'お風呂入って寝る〜', 'guess']]);
  /* The ways a plan is said: plainly, politely, going and coming back, meaning to; and what is said after it. */
  /* (a lesson is named by itself since 2026-12-03: below) */
  assert.deepEqual(plans('レッスン行ってきます💪', '09:40'), [['12-02', '09:40', 'レッスン💪', 'guess']]);
  assert.deepEqual(plans('散歩してくるー', '16:44'), [['12-02', '16:44', '散歩してくるー', 'guess']]);
  assert.deepEqual(plans('カレー作るぞ', '17:10'), [['12-02', '17:10', 'カレー作るぞ', 'guess']]);
  assert.deepEqual(plans('映画観に行く！', '11:00'), [['12-02', '11:00', '映画観に行く', 'guess']]);
  assert.deepEqual(plans('カップ麺食べよっと', '00:02'), [['12-02', '00:02', 'カップ麺食べよっと', 'guess']]);
  assert.deepEqual(plans('髪切ってくる', '14:00'), [['12-02', '14:00', '髪切ってくる', 'guess']]);
  assert.deepEqual(plans('そろそろ寝る', '01:20'), [['12-02', '01:20', '寝る', 'guess']]);
  /* The part of the day the words name: not before it. */
  assert.deepEqual(plans('今夜ラーメン食べる', '10:00'), [['12-02', '19:00', 'ラーメン食べる', 'guess']]);
  assert.deepEqual(plans('朝ごはん食べる', '08:10'), [['12-02', '08:10', '朝ごはん食べる', 'guess']]);
  /* Another day: no time, but for such a word. */
  assert.deepEqual(plans('明日ラーメン食べる', '22:00'), [['12-03', '', 'ラーメン食べる', 'plan']]);
  assert.deepEqual(plans('明日の夜ラーメン食べる', '10:00'), [['12-03', '19:00', '夜ラーメン食べる', 'guess']]);
  assert.deepEqual(plans('明日は歯医者の予定', '20:00'), [['12-03', '', '歯医者', 'plan']]);
  assert.deepEqual(plans('12/5 歯医者行く', '15:00'), [['12-05', '', '歯医者行く', 'plan']]);
  /* A post that names an event tells a plan only with a word of now. */
  assert.deepEqual(plans('今からインスタライブします', '20:05'), [['12-02', '20:05', 'インスタライブ', 'guess']]);
  assert.deepEqual(plans('ライブ行ってきます！', '16:00'), [['12-02', '16:00', 'ライブ行ってきます', 'guess']]);
  assert.deepEqual(plans('ライブ行く！', '16:00'), []);
});

/* The owner, 2027-01-02, with 「もーそろ配信するー」 named ーそろ配信: 「最初の一文字欠けている。直しておいて。」 */
test("a stream's name keeps its first letter when a word begins with it; a は, の, も or に left alone is let go", () => {
  assert.deepEqual(plans('もーそろ配信するー', '19:57'), [['12-02', '20:00', 'もーそろ配信', 'guess']]);
  assert.deepEqual(plans('のんびり配信します', '21:00'), [['12-02', '21:03', 'のんびり配信', 'guess']]);
  assert.deepEqual(plans('もくもく配信する', '21:00'), [['12-02', '21:03', 'もくもく配信', 'guess']]);
  assert.deepEqual(plans('はりきって配信します！', '21:00'), [['12-02', '21:03', 'はりきって配信', 'guess']]);
  assert.deepEqual(plans('にぎやかに配信する', '21:00'), [['12-02', '21:03', 'にぎやかに配信', 'guess']]);
  assert.deepEqual(plans('今日も配信する', '21:00'), [['12-02', '21:03', '配信', 'guess']]);
  assert.deepEqual(plans('暇だから、配信する', '21:00'), [['12-02', '21:03', '配信', 'guess']]);
});

/* The owner, 2027-01-02, with the real post 「代わりに唐揚げを食べまｽ！！！！！」 (posted at 22:13): 「urlの唐揚げの投稿が予定に入るようにして」. */
test('ます written with a katakana ス is ます; the name is written as the post wrote it', () => {
  assert.deepEqual(plans('代わりに唐揚げを食べまｽ！！！！！', '22:13'), [['12-02', '22:13', '代わりに唐揚げを食べまス', 'guess']]);
  assert.deepEqual(plans('唐揚げ食べまス', '12:00'), [['12-02', '12:00', '唐揚げ食べまス', 'guess']]);
  assert.deepEqual(plans('配信しまｽ', '21:00'), [['12-02', '21:03', '配信', 'guess']]);
  assert.deepEqual(plans('レッスン行ってきまｽ', '16:00'), [['12-02', '16:00', 'レッスン', 'guess']]);
  /* The owner, the same day: 「食べます を 食べまｽ にするのも確実に拾うように設定しておいて」. Each way of writing it. */
  for (const [post, name] of [['食べまｽ', '食べまス'], ['食べまス！', '食べまス'], ['食べまｽ〜', '食べまス〜'], ['食べまスー', '食べまスー'],
    ['食べまｽｰ', '食べまスー'], ['食べまｽよ', '食べまスよ'], ['食べまｽ♡', '食べまス'], ['唐揚げ食べまｽ🍗', '唐揚げ食べまス🍗'],
    ['唐揚げを食べまｽ。', '唐揚げを食べまス'], ['食べまーｽ', '食べまース'], ['食べまっｽ', '食べまっス'], ['ラーメン食べに行きまｽ', 'ラーメン食べに行きまス']]) {
    assert.deepEqual(plans(post, '12:00'), [['12-02', '12:00', name, 'guess']], post);
  }
  /* (ます with ♡ after it, as with ♪; まーす, まっす as ます) */
  assert.deepEqual(plans('食べます♡', '12:00'), [['12-02', '12:00', '食べます', 'guess']]);
  assert.deepEqual(plans('唐揚げ食べまーす', '12:00'), [['12-02', '12:00', '唐揚げ食べまーす', 'guess']]);
  /* (a post that writes ます too: each as written) */
  assert.deepEqual(plans('唐揚げ食べまｽ。よろしくお願いします', '12:00'), [['12-02', '12:00', '唐揚げ食べまス', 'guess']]);
  /* None: asked, over, a katakana word, or ス at the head of one (いまスーパー is いま and スーパー). */
  for (const none of ['唐揚げ食べまｽ？', '唐揚げ食べまｽた', '唐揚げ食べました', 'クリスマス', 'メリークリスマス！', '大好き♡']) assert.deepEqual(plans(none, '12:00'), [], none);
  assert.deepEqual(plans('あまスイーツ食べる', '15:00'), [['12-02', '15:00', 'あまスイーツ食べる', 'guess']]);
  assert.deepEqual(plans('いまスーパー行く', '15:00'), [['12-02', '15:00', 'スーパー行く', 'guess']]);
});

test('a stream about to begin: named by what comes up to the streaming word, three minutes after the post or at once', () => {
  /* The owner's example (2026-12-03): posted at 0:57, 「ちょっとだけ配信」 three minutes on, a guess. */
  assert.deepEqual(plans('こんな時間なんだけどちょっとだけ配信しようかな🥺', '00:57'), [['12-02', '01:00', 'ちょっとだけ配信🥺', 'guess']]);
  assert.deepEqual(plans('少し配信します', '21:30'), [['12-02', '21:33', '少し配信', 'guess']]);
  assert.deepEqual(plans('少し配信します', '23:58'), [['12-03', '00:01', '少し配信', 'guess']]);
  assert.deepEqual(plans('歌枠やります！', '22:00'), [['12-02', '22:03', '歌枠', 'guess']]);
  assert.deepEqual(plans('配信するから来てね', '20:00'), [['12-02', '20:03', '配信', 'guess']]);
  /* A word of now: at the minute of the post. */
  assert.deepEqual(plans('今からちょっとだけ配信する😸', '00:23'), [['12-02', '00:23', 'ちょっとだけ配信😸', 'guess']]);
  assert.deepEqual(plans('今から配信！', '21:10'), [['12-02', '21:10', '配信', 'guess']]);
  /* The part of the day named: not before it. A time written, or another day, is as before. */
  assert.deepEqual(plans('今夜配信します', '15:00'), [['12-02', '19:00', '配信', 'guess']]);
  assert.deepEqual(plans('9時から配信するよ〜', '18:30'), [['12-02', '21:00', '配信する', 'plan']]);
  assert.deepEqual(plans('明日配信します', '22:00'), [['12-03', '', '配信します', 'plan']]);
  /* A stream going on (「○○ 配信中!!」, as the streaming sites share it): at the minute of the post. How long it
     is, written anywhere in the post, gives its end (the owner's example, 2026-12-03: 「15分だけれ ⏎ … 配信中!!」). */
  const ends = (text, hm) => extractEvents(text, at(hm)).map(e => [e.start, e.end || '', e.title]);
  assert.deepEqual(ends('15分だけれ\nさんぷる (sample unit) 配信中!!\nhttps://www.showroom-live.com/r/sample', '23:14'), [['23:14', '23:29', '配信']]);
  assert.deepEqual(ends('インスタライブ配信中♪', '20:00'), [['20:00', '', 'インスタライブ配信']]);
  assert.deepEqual(ends('30分だけ配信します', '21:00'), [['21:03', '21:33', '30分だけ配信']]);
  assert.deepEqual(ends('1時間半くらい歌枠やります', '23:50'), [['23:53', '01:23', '1時間半くらい歌枠']]);
  assert.deepEqual(ends('15分後に配信します', '21:00'), [['21:15', '', '配信']]);
  /* A post that thanks for a stream, or says it is over, is about a stream gone by (the owner, the same day). */
  for (const t of ['配信☆☆☆☆☆ー！ポイントもありがとう(；ω；)', '配信ありがとう！', '配信おつかれさまでした', '配信終わり！またね', '今日も配信来てくれてありがとう'])
    assert.deepEqual(extractEvents(t, at('23:30')), [], t);
  /* With a word of now, thanks and all, the stream is to come (the owner, the same day). */
  assert.deepEqual(ends('今から配信ありがとう', '23:00'), [['23:00', '', '配信']]);
  assert.deepEqual(ends('今から配信！ありがとう', '23:00'), [['23:00', '', '配信']]);
  assert.deepEqual(ends('今から配信、ポイントもありがとうございます', '23:00'), [['23:00', '', '配信']]);
  assert.deepEqual(extractEvents('今から配信終わり！ありがとう', at('23:00')), []);
  /* No stream to come: over, not done, wished, asked, on a condition, or a stream only named. */
  for (const t of ['配信した', '配信しない', '配信したい', '配信楽しかった', '昨日の配信ありがとう', '今日の配信', '配信する？', '何時から配信しよう', '暇なら配信する', '配信'])
    assert.deepEqual(extractEvents(t, at('22:00')), [], t);
});

test('come to eat, and eating to come, are plans named as written: 食べに来た, 食べきた, 食べる, 食べるぞ, 食べぞ', () => {
  /* The owner asked for it (2026-12-03), with a post 「友達と麻辣湯食べきた💜」: 「これも予定入れるようにして。
     食べに来た。食べきた 食べる 食べるぞ 食べぞ！ などは予定になる」. */
  const eats = [['友達と麻辣湯食べきた💜', '友達と麻辣湯食べきた💜'], ['食べに来た。', '食べに来た'], ['食べきた', '食べきた'], ['食べる', '食べる'], ['食べるぞ', '食べるぞ'], ['食べぞ！', '食べぞ'],
    ['ラーメン食べに来た', 'ラーメン食べに来た'], ['食べにきたよ', '食べにきたよ'], ['食べに来ました', '食べに来ました'], ['食べきたー', '食べきたー'], ['たべる', 'たべる'], ['食べます', '食べます'], ['ラーメン食べぞ！', 'ラーメン食べぞ']];
  assert.deepEqual(eats.map(([t]) => plans(t, '18:40')), eats.map(([, name]) => [['12-02', '18:40', name, 'guess']]));
  /* Over, wished, asked, hung on more, of another day, said to the reader, or no eating at all. */
  for (const t of ['ラーメン食べた', 'ラーメン食べてきた', 'ラーメン食べに行ってきた', '食べに来たかった', '食べに来たけど閉まってた', '昨日ラーメン食べに来た', 'また食べに来たい', '食べに来てね', '食べに来た人', '食べる？', '食べきった', '食べきれない', '食べるの好き', '食べ放題', '見る', '行く'])
    assert.deepEqual(extractEvents(t, at('18:40')), [], t);
});

test('being full is a plan named as written, at the minute of the post: お腹いっぱい, 満腹, お腹パンパン', () => {
  /* The owner asked for it (2026-12-04), with a real post 「お腹いっぱいすぎて、今これ_(   _ᵕ_ᵕ)_」: 「お腹いっぱいなど満腹状態の
     投稿も、予定に入れて」. A post written in the same way: */
  assert.deepEqual(plans('お腹いっぱいすぎて、もう動けない_(   _ᵕ_ᵕ)_', '20:06'), [['12-02', '20:06', 'お腹いっぱいすぎ_(   _ᵕ_ᵕ)_', 'guess']]);
  const full = [['お腹いっぱい', 'お腹いっぱい'], ['おなかいっぱい〜！', 'おなかいっぱい〜'], ['お腹いっぱい😋', 'お腹いっぱい😋'], ['満腹', '満腹'], ['満腹です', '満腹です'], ['まんぷく', 'まんぷく'],
    ['お腹パンパン', 'お腹パンパン'], ['腹いっぱい', '腹いっぱい'], ['お腹がいっぱい', 'お腹がいっぱい'], ['もうお腹いっぱい', 'お腹いっぱい'], ['めっちゃお腹いっぱいになった🍜', 'めっちゃお腹いっぱいになった🍜'],
    ['お腹いっぱいで動けない', 'お腹いっぱい'], ['お腹いっぱい、幸せ', 'お腹いっぱい'], ['ごちそうさま！お腹いっぱい', 'お腹いっぱい'], ['お腹いっぱいw', 'お腹いっぱい'], ['お腹いっぱい(^^)', 'お腹いっぱい(^^)']];
  /* (it is so now: the minute of the post, whatever the part of the day) */
  assert.deepEqual(full.map(([t]) => plans(t, '07:38')), full.map(([, name]) => [['12-02', '07:38', name, 'guess']]));
  /* with a greeting, one plan */
  assert.deepEqual(extractEvents('おはよう！お腹いっぱい', at('08:00')).map(e => [e.start, e.title, !!e.greet]), [['08:00', 'おはよう！お腹いっぱい', true]]);
  /* How much is eaten, what was, what is not, unsure, on a condition, asked, said of something or of somebody, of another day.
     (Hungry is a plan of its own since 2026-12-06: below.) */
  for (const t of ['お腹いっぱい食べたい', 'お腹いっぱい食べた', 'お腹いっぱいでした', '昨日はお腹いっぱい', 'いつもお腹いっぱい', 'お腹いっぱいじゃない', 'お腹いっぱいではない', 'お腹いっぱいにならない',
    'お腹いっぱいかも', 'お腹いっぱいになったら寝る', 'お腹いっぱい？', 'お腹いっぱいの幸せ', '明日はお腹いっぱい', 'お腹いっぱいにしてね', '満腹感がすごい', 'お腹いっぱいって幸せ', 'お腹いっぱいって言ってた'])
    assert.deepEqual(extractEvents(t, at('20:06')), [], t);
  /* (お腹いっぱい食べる is eating, as before: a plan of eating, named as written) */
  assert.deepEqual(plans('お腹いっぱい食べる', '12:00'), [['12-02', '12:00', 'お腹いっぱい食べる', 'guess']]);
  /* A face lying down keeps its arms (_ ), as written. */
  assert.deepEqual(plans('うどん_(^^)_', '12:00'), [['12-02', '12:00', 'うどん_(^^)_', 'guess']]);
});

test('being hungry is a plan named as written, at the minute of the post: お腹すいた, 腹減った, 腹ペコ', () => {
  /* The owner asked for it (2026-12-06): 「お腹すいた などの投稿もイベントに入るようにして」. */
  assert.deepEqual(plans('お腹すいた', '22:40'), [['12-02', '22:40', 'お腹すいた', 'guess']]);
  const hungry = [['お腹空いた〜', 'お腹空いた〜'], ['おなかすいたなぁ', 'おなかすいたなぁ'], ['お腹すいたんだけど', 'お腹すいたんだけど'], ['お腹が空いた', 'お腹が空いた'], ['腹減った', '腹減った'],
    ['はらへったー', 'はらへったー'], ['お腹ぺこぺこ🍙', 'お腹ぺこぺこ🍙'], ['腹ペコです', '腹ペコです'], ['空腹', '空腹'], ['もうお腹すいた', 'お腹すいた'], ['めっちゃお腹すいた', 'めっちゃお腹すいた'],
    ['死ぬほどお腹すいた', '死ぬほどお腹すいた'], ['お腹すいてる', 'お腹すいてる'], ['お腹すいちゃった🥺', 'お腹すいちゃった🥺'], ['お腹すいてきた', 'お腹すいてきた'], ['お腹すきすぎて死ぬ', 'お腹すきすぎ'],
    ['お腹ぺこぺこで動けない', 'お腹ぺこぺこ'], ['お腹すいた、つらい', 'お腹すいた'], ['お腹すいたw', 'お腹すいた'], ['お腹すいて眠れない', 'お腹すいて眠れない'], ['お腹すいた(T_T)', 'お腹すいた(T_T)']];
  /* (it is so now: the minute of the post, whatever the part of the day) */
  assert.deepEqual(hungry.map(([t]) => plans(t, '07:38')), hungry.map(([, name]) => [['12-02', '07:38', name, 'guess']]));
  /* Another plan of the post comes first: the owner's own test 9, as it was. */
  assert.deepEqual(plans('お腹すいた。カップ麺食べる（テスト9）', '00:02'), [['12-02', '00:02', 'カップ麺食べる', 'guess']]);
  /* with a greeting, one plan */
  assert.deepEqual(extractEvents('おはよう！お腹すいた', at('08:00')).map(e => [e.start, e.title, !!e.greet]), [['08:00', 'おはよう！お腹すいた', true]]);
  /* What is not, was, unsure, on a condition, asked, said of a time or of somebody, hung on more, of another day; and
     what is no hunger (腹立つ, はらはら, はらぺこあおむし). Not at the head of its sentence, as in a real post
     (「やらなきゃな事してたよーーお腹すいちゃった🙂‍↕️おやすみー♡」: its greeting alone). */
  for (const t of ['お腹すいてない', 'お腹すかない', 'お腹空いてません', 'お腹すいてなかった', 'お腹すいてた', 'お腹すいてしまった', '昨日はお腹すいた', 'お腹すいたかも', 'お腹すいたら食べる',
    'お腹すいた？', 'みんなお腹すいた？', 'お腹すいた時に', 'お腹すいた人', 'お腹すいたって言ってた', 'お腹すいたーって', 'お腹すいたけど我慢', 'お腹すいたのに何もない', 'お腹すいたから食べに行く',
    '明日はお腹すいてる', 'お腹すいてると思う', 'お腹空かせて待ってて', '空腹時', '空腹感', 'お腹すいて何も手につかないから早く帰りたい', '腹立つ', 'はらはらした', 'はらぺこあおむし読んだ', 'お腹痛い'])
    assert.deepEqual(extractEvents(t, at('20:06')), [], t);
  assert.deepEqual(extractEvents('やらなきゃな事してたよーーお腹すいちゃった🙂‍↕️おやすみー♡', at('23:10')).map(e => e.title), ['おやすみー♡🙂‍↕️']);
});

test('a slip told as it happens is a plan named as written, at the minute of the post: 傘忘れた, 財布落とした, 寝坊した', () => {
  /* The owner asked for it (2026-12-09), with a post 「傘忘れた」: 「忘れたなどのうっかりの報告もイベントに入るようにして」;
     「忘れた状態が続くというのがポイント。電車に乗り遅れた。傘を持ってない状態が続くという予定になっている」. (These posts are made up.) */
  assert.deepEqual(plans('傘忘れた', '17:48'), [['12-02', '17:48', '傘忘れた', 'guess']]);
  const slips = [['傘忘れた☔️', '傘忘れた☔️'], ['鍵閉め忘れた', '鍵閉め忘れた'], ['家に財布忘れてきた', '家に財布忘れてきた'], ['傘を忘れてしまいました', '傘を忘れてしまいました'], ['傘忘れてた', '傘忘れてた'],
    ['忘れてもうた', '忘れてもうた'], ['忘れた！', '忘れた'], ['また傘忘れた', 'また傘忘れた'], ['忘れ物した', '忘れ物した'], ['スマホ落とした', 'スマホ落とした'], ['財布落としちゃった', '財布落としちゃった'],
    ['イヤホン片方なくした', 'イヤホン片方なくした'], ['道間違えた', '道間違えた'], ['寝坊した', '寝坊した'], ['寝坊！', '寝坊'], ['乗り過ごした', '乗り過ごした'], ['電車に乗り遅れた', '電車に乗り遅れた'], ['終電逃した', '終電逃した'], ['遅刻した', '遅刻した'],
    ['コーヒーこぼした', 'コーヒーこぼした'], ['やらかした', 'やらかした'], ['ミスった', 'ミスった'], ['うっかりしてた', 'うっかりしてた'], ['傘忘れたー', '傘忘れたー'], ['傘忘れたんだけど', '傘忘れたんだけど'],
    ['傘忘れた、最悪', '傘忘れた'], ['どうしよう、財布落とした', '財布落とした'], ['さっき財布落とした😭', '財布落とした😭'], ['今朝傘忘れた', '傘忘れた'], ['何しに来たか忘れた', '何しに来たか忘れた'],
    ['傘忘れて濡れた', '傘忘れて濡れた'], ['寝坊した(T_T)', '寝坊した(T_T)']];
  /* (it is told now: the minute of the post, whatever the part of the day) */
  assert.deepEqual(slips.map(([t]) => plans(t, '07:38')), slips.map(([, name]) => [['12-02', '07:38', name, 'guess']]));
  /* With a greeting, one plan; another plan of the post comes first, as with being hungry. */
  assert.deepEqual(extractEvents('おはよう！傘忘れた', at('08:00')).map(e => [e.start, e.title, !!e.greet]), [['08:00', 'おはよう！傘忘れた', true]]);
  assert.deepEqual(plans('傘忘れた。コンビニで傘買う', '18:00').map(p => p[2]), ['コンビニで傘買う']);
  /* Not done or wished, asked, of another day, a habit, unsure, on a condition, hung on more, said of a time or of
     somebody, said to the reader; the loss of somebody (亡くした); in a post that names an event and says no "now". */
  for (const t of ['傘忘れた？', '傘忘れてない', '忘れたい', '忘れないで', '忘れられない', '昨日傘忘れた', 'いつも傘忘れる', '傘忘れたかも', '傘忘れたら', '傘忘れたけど大丈夫',
    '忘れた頃に', '宿題忘れた人', '忘れてください', '傘忘れたって言ってた', '明日傘忘れそう', '祖父を亡くした', '寝坊しないように', '遅刻しそう', '忘れ物ない？', 'ライブのチケット忘れた',
    /* what is only over is still none (the owner, the same day: 「アイス食べたなどは終わっているので、イベントには入らない」) */
    'アイス食べた', 'アイス食べた🍦', 'ケーキ食べちゃった', 'ラーメン食べてきた', '映画見た'])
    assert.deepEqual(extractEvents(t, at('18:00')), [], t);
  /* A shop that only begins as a slip is the shop, as before. */
  assert.deepEqual(plans('ミスドなう', '15:00').map(p => p[2]), ['ミスド']);
});

test('a slip with what was meant, or why, before it is a plan named as written: パン持ってこようと思ってたのに忘れた', () => {
  /* The owner asked for it (2026-12-12), with a post 「パン持ってこようと思ってたのに忘れた…😑」: 「これ、イベントに入るようにして。
     忘れたなどは、食べ物と同じく予定に入る」. (These posts are made up, in the same words.) */
  assert.deepEqual(plans('パン持ってこようと思ってたのに忘れた…😑', '09:17'), [['12-02', '09:17', 'パン持ってこようと思ってたのに忘れた😑', 'guess']]);
  const told = [['パン持ってこようと思ってたのに、忘れた', 'パン持ってこようと思ってたのに、忘れた'], ['買おうと思ってたけど忘れた', '買おうと思ってたけど忘れた'],
    ['急いでたから財布忘れた', '急いでたから財布忘れた'], ['楽しみにしてたのに寝坊した', '楽しみにしてたのに寝坊した'], ['寝坊したから遅刻した', '寝坊したから遅刻した'],
    ['傘持ってきたのに電車に忘れてきた', '傘持ってきたのに電車に忘れてきた'], ['買いたかったのに財布忘れた', '買いたかったのに財布忘れた'],
    /* (long, it is named by what follows the joining word) */
    ['ずっと前から本当に楽しみにしてて準備も全部してたのに家に忘れてきた', '家に忘れてきた']];
  assert.deepEqual(told.map(([t]) => plans(t, '07:38')), told.map(([, name]) => [['12-02', '07:38', name, 'guess']]));
  /* Still none: hung on more after it, unsure or on a condition, another day. */
  for (const t of ['思ってたのに忘れたけど大丈夫', 'もし雨なら傘持ってこうと思ってたのに忘れた', '雨かもって思ってたのに傘忘れた', '忘れたのに', '財布忘れたので取りに帰る',
    '明日持っていこうと思ってたのに忘れた', '昨日の夜から楽しみにしてたのに忘れた', 'パン持ってこようと思ってたのに忘れて泣いちゃったよ'])
    assert.deepEqual(extractEvents(t, at('18:00')), [], t);
  /* Dots at the end (… is written ... once the letters are made plain) end a sentence, as a stop does. */
  assert.deepEqual(['傘忘れた…', 'お腹すいた…', 'ラーメン食べる…', 'うどん...', '雨降ってる…'].map(t => plans(t, '12:00').map(p => p[2])),
    [['傘忘れた'], ['お腹すいた'], ['ラーメン食べる'], ['うどん'], ['雨降ってる']]);
});

test('the weather, told, is a plan named as written: now, at the minute of the post; to come, at the part of the day named', () => {
  /* The owner asked for it (2026-12-10), with a post 「小雨降ってる」: 「天気の投稿もイベントに入れて。晴れだとか、雨ふりそうとかも。
     夜更けには雨は雪に変わるだろうなどの投稿も、イベントに入れること」. */
  assert.deepEqual(plans('小雨降ってる', '10:01'), [['12-02', '10:01', '小雨降ってる', 'guess']]);
  assert.deepEqual(plans('晴れ', '10:01'), [['12-02', '10:01', '晴れ', 'guess']]);
  assert.deepEqual(plans('雨ふりそう', '10:01'), [['12-02', '10:01', '雨ふりそう', 'guess']]);
  /* (夜更け, 深夜, 夜中: the late night, 23時; said after midnight, the time then) */
  assert.deepEqual(plans('夜更けには雨は雪に変わるだろう', '10:01'), [['12-02', '23:00', '夜更けには雨は雪に変わるだろう', 'guess']]);
  assert.deepEqual(plans('夜更けには雨は雪に変わるだろう', '00:40'), [['12-02', '00:40', '夜更けには雨は雪に変わるだろう', 'guess']]);
  const told = [['晴れ☀️', '晴れ☀️'], ['雨降ってきた☔', '雨降ってきた☔'], ['急に雨降ってきた', '急に雨降ってきた'], ['外は雨', '外は雨'], ['こっちは雪', 'こっちは雪'],
    ['雪積もってる', '雪積もってる'], ['雨止んだ', '雨止んだ'], ['雨すごいね', '雨すごいね'], ['晴れてきた！', '晴れてきた'], ['快晴', '快晴'], ['曇ってきた', '曇ってきた'],
    ['いい天気', 'いい天気'], ['天気悪い', '天気悪い'], ['虹出てる🌈', '虹出てる🌈'], ['雷すごい', '雷すごい'], ['台風来てる', '台風来てる'], ['風強い', '風強い'],
    ['雨らしい', '雨らしい'], ['雪の予報', '雪の予報'], ['雨やばい、帰れない', '雨やばい'], ['雨降ってるんだけど', '雨降ってるんだけど'], ['しとしと雨', 'しとしと雨'],
    /* (the days and the words of now are no part of the name; さっきから says it goes on) */
    ['今日も雨', '雨'], ['今日は晴れ', '晴れ'], ['まだ雨降ってる', '雨降ってる'], ['さっきから雨降ってる', '雨降ってる']];
  assert.deepEqual(told.map(([t]) => plans(t, '10:01').map(p => p[1] + ' ' + p[2] + ' ' + p[3])), told.map(([, name]) => ['10:01 ' + name + ' guess']));
  /* (a part of the day: not before it; another day: that day, with no time) */
  assert.deepEqual(plans('朝から雨', '10:01'), [['12-02', '10:01', '朝から雨', 'guess']]);
  assert.deepEqual(plans('夜から雪の予報', '10:01'), [['12-02', '19:00', '夜から雪の予報', 'guess']]);
  assert.deepEqual(plans('明日は雨', '10:01'), [['12-03', '', '雨', 'plan']]);
  assert.deepEqual(plans('明日は雪らしい', '22:30'), [['12-03', '', '雪らしい', 'plan']]);
  /* (with a greeting, one plan; another plan of the post comes first) */
  assert.deepEqual(plans('おはよう！雨降ってる', '07:40'), [['12-02', '07:40', 'おはよう！雨降ってる', 'guess']]);
  assert.deepEqual(plans('雨。カップ麺食べる', '10:01'), [['12-02', '10:01', 'カップ麺食べる', 'guess']]);
  /* None: what was, is not, is wished, unsure, on a condition, asked, hung on more, said of something, a habit, and in a post
     that names an event with no word of now. */
  for (const t of ['雨だった', '昨日は雨', '雨降ってた', '雨降ってない', '晴れない', '晴れてほしい', '晴れますように', '雨かも', '雨なら中止', '晴れたら行く', '雨降ってる？', '雨だけど頑張る',
    '雨だから家にいる', '雨の日', '雨女', '晴れ舞台', '気分が晴れた', 'いつも雨', '毎日雨', 'ライブの日、雨降りそう', '雨宮さん', 'あめ', 'ゆき', '晴れ晴れした気分', '#雨', '東京は雨'])
    assert.deepEqual(plans(t, '10:01'), [], t);
  /* (the late night is 23時 for every plan with no time now: 深夜ラーメン at 10:00 is 23:00; at 01:00, 01:00) */
  assert.deepEqual([plans('深夜ラーメン', '10:00'), plans('深夜ラーメン', '01:00')], [[['12-02', '23:00', '深夜ラーメン', 'guess']], [['12-02', '01:00', '深夜ラーメン', 'guess']]]);
});

test('the names of entertainers and their duos are no plan, nor part of a greeting\'s name', () => {
  /* The owner (2026-12-03): 「サンドウィッチマンや、バナナマン、ドーナツ•ピーナツ、など、芸能人や芸人の名前、コンビ名は、
     予定に入れないこと。」 Before, 「3時のヒロイン」 was 「ヒロイン」 at 15:00 and 「おはようバナナマン」 a greeting by
     that name. */
  for (const t of ['サンドウィッチマン', 'サンドイッチマン', 'バナナマン', 'ドーナツ•ピーナツ', 'ドーナツ・ピーナツ', 'ドーナツ🍩ピーナツ', '19時〜 ドーナツ・ピーナツ',
    '19時 千鳥', '21時 かまいたち', '3時のヒロイン', '東京03', 'チョコプラ！', 'バナナマン😂'])
    assert.deepEqual(extractEvents(t, at('15:00')), [], t);
  /* A greeting to them is the greeting alone. */
  assert.deepEqual(plans('おはようバナナマン', '08:00'), [['12-02', '08:00', 'おはよう', 'guess']]);
  assert.deepEqual(plans('おやすみサンドウィッチマン', '23:00'), [['12-02', '23:00', 'おやすみ', 'guess']]);
  assert.deepEqual(plans('おはようタモリ', '08:00'), [['12-02', '08:00', 'おはよう', 'guess']]);
  /* (a greeting goes on in its own sounds as before, in katakana too) */
  for (const t of ['おはようッ', 'おやすみンゴ', 'おはようございマス']) assert.deepEqual(plans(t, '08:00').map(p => p[2]), [t], t);
  /* What is done with them is a plan as before, under its name as written; and food is still food. */
  assert.deepEqual(plans('サンドウィッチマンのライブ行ってきます', '15:00'), [['12-02', '15:00', 'サンドウィッチマンのライブ行ってきます', 'guess']]);
  assert.deepEqual(plans('バナナマン見る', '15:00'), [['12-02', '15:00', 'バナナマン見る', 'guess']]);
  for (const [t, name] of [['ドーナツ', 'ドーナツ'], ['バナナ食べる', 'バナナ食べる'], ['おはようラーメン', 'おはようラーメン'], ['おはよーおにぎり', 'おはよーおにぎり']])
    assert.deepEqual(plans(t, '08:00').map(p => p[2]), [name], t);
  /* A word that only begins as a name is no name. */
  for (const t of ['バナナマンゴースムージー飲む', 'チョコプラネタリウム行く'])
    assert.deepEqual(plans(t, '15:00').map(p => p[2]), [t], t);
});

test('what is no plan: over, wanted, asked, said to the reader, a habit, some day, the time of the moment', () => {
  for (const t of [
    '今日もがんばる！', 'ありがとうございます', 'よろしくお願いします', '楽しみにしてます', '眠い', '今日寒い', '思う', '見る',
    'ラーメン食べた', 'ラーメン食べない', 'ラーメン食べたい', 'ラーメン食べる？', '何食べる？', 'みんなで食べる', '一緒に行こう', '会いに行くね',
    '毎日コーヒー飲む', '今度ラーメン食べる', '来週映画観る', '土曜 19時 飲み', '次は絶対行く', '暇なら行く', '明日早いから寝る',
    'もう3時か…', '現在22時です', 'まだ5時', '3時間寝た', 'あと1時間', '24時間テレビ', '2:1で勝った', '23時に帰宅した', '昨日は23時に寝た', '3時のおやつ美味しかった',
    '元気出る', '落ち着く', 'うまくいく', '頑張っていく', '新曲出します', '写真載せる', 'いってきます', 'ダイエットする',
    /* tickets, releases, and announcements whose day is in the picture */
    '23:59まで受付', '21時に情報解禁！', 'チケット発売は21時から！', 'こちら後30分後の21時からチケ発です🎫', '12/5 21:00 MV公開',
    'ワンマンライブ開催決定！OPEN 18:00 START 19:00', 'ライブ決定！19時から！詳細は画像を', 'ライブやります！', 'ワンマンやります', 'タイムテーブル\n12:00 グループA\n12:30 グループB', '【配信スケジュール】\n月 21:00 雑談\n火 22:00 歌枠\n水 お休み', '今週の配信\n月 21:00 雑談\n火 22:00 歌枠',
    /* looking back; a notice of a change; a day and no plan */
    '今日はありがとうございました！帰ってラーメン食べる', '予定変更！19時からラーメン', '12/5(土) 楽しみ！', '#拡散希望', 'テスト',
  ]) assert.deepEqual(extractEvents(t, at('15:00')), [], t);
  /* A post of many words tells no plan. */
  assert.deepEqual(extractEvents('今日はとても良い天気で、朝から洗濯をして掃除をして、それから少し遠くの公園まで歩いて、紅葉を見て、帰りに喫茶店に寄って本を読んで、気がついたら夕方になっていて、慌てて帰ってきて、いまは家でのんびりしているところです。21時からカレー食べる', at('15:00')), []);
});

test('plans told in passing are events of their own; a guessed time is marked until the reader writes one', () => {
  const NOW = Date.parse(at('15:10')), post = (id, hm, text, more = {}) => ({ id, h: 'sample_idol', name: 'さんぷる', at: at(hm), text, urls: [], sensitive: false, pics: [], ...more });
  const posts = [
    post('300', '09:00', '12/2(水) 『サンプルフェス』に出演します！\n@ 新宿BLAZE\nOPEN 17:00 / START 18:00'),
    post('301', '12:00', '13時にラーメン'),
    post('302', '12:02', 'お腹すいた。カップ麺食べる'),
    post('303', '12:05', '18時 美容院\n20時 ごはん'),
    post('304', '12:30', '13時にラーメン！'),
  ];
  const list = announcements(posts, 'sample_idol', NOW), events = (edits = {}, lists = [list], groups = null) => mergeAll(lists, '2026-12-02', edits, groups);
  const row = e => [e.start, e.title, e.plan ? (e.guess ? 'guess' : 'plan') : 'event', e.acts.map(a => a.keys.join('+')).join(',')];
  /* The day's concert, and each plan by itself: 「18時 美容院」 is no part of the concert that begins at 18時,
     and the two plans of 12:30 are two. The same plan told twice is one. */
  assert.deepEqual(events().map(row), [
    ['12:02', 'カップ麺食べる', 'guess', '302:2026-12-02'], ['13:00', 'ラーメン', 'plan', '301:2026-12-02+304:2026-12-02'],
    ['18:00', 'サンプルフェス', 'event', '300:2026-12-02'], ['18:00', '美容院', 'plan', '303:2026-12-02'], ['20:00', 'ごはん', 'plan', '303_1:2026-12-02'],
  ]);
  assert.equal(new Set(events().map(e => e.id)).size, 5);
  assert.equal(events().find(e => e.title === 'ラーメン').acts[0].text, '13時にラーメン！');
  /* The second plan of a post is corrected and put away by itself. */
  assert.deepEqual(events({ '303_1:2026-12-02': { hidden: true, at: 1 } }).map(e => e.title), ['カップ麺食べる', 'ラーメン', 'サンプルフェス', '美容院']);
  assert.deepEqual(row(events({ '303_1:2026-12-02': { title: '晩ごはん', at: 1 } }).find(e => e.start === '20:00')), ['20:00', '晩ごはん', 'plan', '303_1:2026-12-02']);
  /* A time written by the reader is no guess; the name corrected, the time is still one. */
  let e = events({ '302:2026-12-02': { start: '13:30', at: 1 } }).find(x => x.title === 'カップ麺食べる');
  assert.deepEqual([e.start, e.guess, e.edited], ['13:30', undefined, true]);
  e = events({ '302:2026-12-02': { title: 'カップ麺', at: 1 } }).find(x => x.title === 'カップ麺');
  assert.deepEqual([e.start, e.guess, e.edited], ['12:02', true, true]);
  /* Made one with the concert by hand, a plan is in it. */
  assert.deepEqual(events({ '303:2026-12-02': { join: '300:2026-12-02', at: 1 } }).map(x => x.title), ['カップ麺食べる', 'ラーメン', 'サンプルフェス', 'ごはん']);
  /* A group: its event at about the same time is not what a member's plan is; and a plan of the group's
     own account has no members in it. */
  const groups = groupsOf([{ h: 'sample_group' }, { h: 'sample_idol', group: 'sample_group' }]);
  const theirs = announcements([post('400', '09:00', '12/2(水) 『おひるのサンプル会』\n@ サンプルホール\nSTART 13:00'), post('401', '12:10', '機材の搬入行ってきます')], 'sample_group', NOW);
  const all = events({}, [theirs, list], groups), who = t => all.find(x => x.title === t).acts.map(a => a.h + (a.member ? '*' : ''));
  assert.deepEqual([who('おひるのサンプル会'), who('ラーメン'), who('機材の搬入行ってきます')], [['sample_group', 'sample_idol*'], ['sample_idol'], ['sample_group']]);
  /* Another account's plan of the same name is another plan. */
  const other = announcements([post('500', '12:01', '13時にラーメン', { h: 'sample_actor' })], 'sample_actor', NOW);
  assert.equal(events({}, [list, other]).filter(x => x.title === 'ラーメン').length, 2);
});

test('a plan told in passing gives way to what the picture of its post says', () => {
  const NOW = Date.parse(at('15:10'));
  const p = { id: '600', h: 'sample_idol', name: 'さんぷる', at: at('15:00'), text: '遊びに行く！', urls: [], sensitive: false, pics: [{ url: 'https://pbs.twimg.com/media/AAAAAAAA?format=jpg&name=small', alt: '' }] };
  const words = announcements([p], 'sample_idol', NOW);
  assert.deepEqual(words.map(it => [it.found.title, it.found.start, !!it.found.guess]), [['遊びに行く', '15:00', true]]);
  /* Its picture is still asked for, as the picture of any post that names no day. */
  assert.deepEqual(picturePosts([p], 'sample_idol', NOW).ask.map(x => x.id), ['600']);
  /* The picture read, and an event in it: the plan is let go. A picture that says nothing leaves it. */
  const drawn = eventsInPicture('12/20(日)\n『サンプルフェス』\n@ 新宿BLAZE\nOPEN 17:00 / START 18:00', p, 'sample_idol', NOW);
  assert.deepEqual(amended([...words, ...drawn], []).map(it => [it.found.date, it.found.title, !!it.found.image]), [['2026-12-20', '遊びに行く', true]]);
  assert.deepEqual(amended(words, []), words);
  /* The words of a picture tell no plan. */
  assert.deepEqual(eventsInPicture('カップ麺食べる\n23:59 夜食', { ...p, text: 'test' }, 'sample_idol', NOW), []);
});

test('something to eat, named and nothing more said, is a plan; an hour long as any event with no end time', () => {
  /* The owner's own posts (2026-12-03, 7:38 and 7:39): the minute of the post, as for any plan with no
     time written, and not before the part of the day named. */
  assert.deepEqual(plans('朝ラー', '07:38'), [['12-02', '07:38', '朝ラー', 'guess']]);
  assert.deepEqual(plans('うどん', '07:39'), [['12-02', '07:39', 'うどん', 'guess']]);
  assert.deepEqual([plans('ヨーグルト', '08:13'), plans('ラーメン！', '12:10'), plans('カレー🍛', '18:05'), plans('🍣寿司', '19:20'), plans('うどん（テスト10）', '07:40')],
    [[['12-02', '08:13', 'ヨーグルト', 'guess']], [['12-02', '12:10', 'ラーメン', 'guess']], [['12-02', '18:05', 'カレー🍛', 'guess']], [['12-02', '19:20', '寿司🍣', 'guess']], [['12-02', '07:40', 'うどん', 'guess']]]);
  /* Several foods; a meal; when it is eaten, before what is eaten; a choice made. */
  assert.deepEqual([plans('ラーメンと餃子', '20:00'), plans('夜食', '15:00'), plans('ランチ', '11:00'), plans('夜ラー', '22:50'), plans('〆のラーメン', '23:40'), plans('うどんにする', '11:40')],
    [[['12-02', '20:00', 'ラーメンと餃子', 'guess']], [['12-02', '19:00', '夜食', 'guess']], [['12-02', '12:00', 'ランチ', 'guess']], [['12-02', '22:50', '夜ラー', 'guess']], [['12-02', '23:40', '〆のラーメン', 'guess']], [['12-02', '11:40', 'うどんにする', 'guess']]]);
  assert.deepEqual([plans('お昼はうどん', '10:00'), plans('今夜はカレー', '10:00'), plans('明日はカレー', '22:00'), plans('お腹すいた。うどん', '13:00')],
    [[['12-02', '12:00', 'お昼はうどん', 'guess']], [['12-02', '19:00', 'カレー', 'guess']], [['12-03', '', 'カレー', 'plan']], [['12-02', '13:00', 'うどん', 'guess']]]);
  /* It has no end time: it is an hour long, and over an hour after the minute of the post. */
  const [e] = extractEvents('うどん', at('07:39'));
  assert.deepEqual([e.end, over({ ...e, acts: [] }, Date.parse('2026-12-02T08:38:00+09:00')), over({ ...e, acts: [] }, Date.parse('2026-12-02T08:39:00+09:00'))], [undefined, false, true]);
  /* What is said of a food is no plan; nor a food in a post that says it was eaten; nor a tag. */
  for (const t of ['うどん食べた', 'うどん美味しかった', 'うどん。美味しかった', 'カレーでした', 'ラーメン食べたい', 'ラーメン？', 'うどん県', 'うどん派', 'ラーメン屋', 'カレー味', 'カレーの日',
    'うどんの写真', '好きな食べ物はラーメン', 'ラーメン最高', 'そばにいて', 'パンダ', 'アイスランド', 'チョコちゃん', '昨日のカレー', '#ラーメン']) assert.deepEqual(extractEvents(t, at('15:00')), [], t);
});

test('the snacks, dishes and drinks the owner named are something to eat too; カフェ is a shop', () => {
  /* The owner asked for them (2026-12-03): 「ポテチ、じゃがりこ、ポテトチップ、硬いプリン、味噌ラーメン、豚骨ラーメン、豚骨醤油ラーメン、
     塩ラーメン、天ぷら、天ぷらうどん、天ぷらそば、ざる蕎麦、麦茶、緑茶、カフェ、コーヒー、エスプレッソ、ケーキ、クリスマスケーキ
     これらも予定に入るように」. Each is named as it is written, at the minute of the post. */
  const asked = ['ポテチ', 'じゃがりこ', 'ポテトチップ', '硬いプリン', '味噌ラーメン', '豚骨ラーメン', '豚骨醤油ラーメン', '塩ラーメン', '天ぷら', '天ぷらうどん', '天ぷらそば', 'ざる蕎麦',
    '麦茶', '緑茶', 'カフェ', 'コーヒー', 'エスプレッソ', 'ケーキ', 'クリスマスケーキ'];
  assert.deepEqual(asked.map(t => plans(t, '15:07')), asked.map(t => [['12-02', '15:07', t, 'guess']]));
  /* With what is said around them, as any food; カフェ as any shop, with the drink drawn. */
  const named = (t, hm = '15:00') => plans(t, hm).map(p => p[1] + ' ' + p[2]).join();
  assert.deepEqual([['じゃがりこ！'], ['朝コーヒー', '06:40'], ['コーヒーとケーキ'], ['お昼は味噌ラーメン', '10:00'], ['天ぷらうどんにする'], ['カフェなう☕'], ['カフェで作業中'], ['おはよう！コーヒー', '08:00']].map(([t, hm]) => named(t, hm)),
    ['15:00 じゃがりこ', '07:00 朝コーヒー', '15:00 コーヒーとケーキ', '12:00 お昼は味噌ラーメン', '15:00 天ぷらうどんにする', '15:00 カフェ☕', '15:00 カフェ', '08:00 おはよう！コーヒー']);
  /* Said of it, drunk or eaten already, wished, or another word: none. (じゃ before a sentence is still no part of it.) */
  for (const t of ['コーヒー美味しい', 'コーヒー飲んだ', 'コーヒー。飲んだ〜', 'ポテチ食べたい', 'じゃがりこ美味しかった', 'プリン硬い', '麦茶ください', 'コーヒー豆', 'コーヒーショップ', '塩', 'みそ',
    'カフェラテ', '猫カフェ', 'カフェ巡り', 'カフェ好き', 'カフェ行きたい']) assert.deepEqual(extractEvents(t, at('15:00')), [], t);
  assert.deepEqual(plans('じゃ、寝る', '23:00'), [['12-02', '23:00', '寝る', 'guess']]);
});

test('whatever is eaten, posted, is a plan: the fish, the meat, the noodles, what a place is known for, and shops well known', () => {
  /* The owner's own posts (2026-12-10, 21:06 to 21:19; written again here): 「食べ物投稿したらイベントに入れて。地元の名産品や有名店
     などもイベントに入るようにして」. Each is named as it is written, at the minute of the post; a list of foods is one plan. */
  const told = [['8番ラーメン', '21:06'], ['ゴーゴーカレー', '21:06'], ['チャンポン麺', '21:10'], ['のどぐろ、カニ、ブリ、イカ、タコ、鯛、アジ、サンマ', '21:15'],
    ['トロ、中トロ、サーモン、トロサーモン、サバ', '21:17'], ['マグロ', '21:17'], ['焼肉、鶏肉、豚肉、鴨、そば、うどん、素麺', '21:18']];
  assert.deepEqual(told.map(([t, hm]) => plans(t, hm)), told.map(([t, hm]) => [['12-02', hm, t, 'guess']]));
  /* A company's name that begins as a fish does, and a list of hotels and places, are none. */
  for (const t of ['ブリジストン', 'ブリヂストン', 'ANAホテルとフォーラス、鼓門、西口には、アパホテルやハヤット']) assert.deepEqual(extractEvents(t, at('21:13')), [], t);
  /* What a place is known for, by its own name or by the place before a food; what a food is made into, and how it is. */
  const named = (t, hm = '15:00') => plans(t, hm).map(p => p[1] + ' ' + p[2]).join();
  const local = ['治部煮', 'ハントンライス', '香箱ガニ', '白えび', 'ます寿司', 'ひつまぶし', '味噌カツ', '牛タン', 'ずんだ餅', '赤福', 'もみじ饅頭', '辛子明太子', '馬刺し', 'ゴーヤチャンプルー', 'ちんすこう',
    '金沢カレー', '博多ラーメン', '讃岐うどん', '広島風お好み焼き', '大阪のたこ焼き', '地元のラーメン', '神戸牛', '松阪牛', 'マグロ丼', 'カニ鍋', '鯛めし', 'とり天', '本マグロ', '炙りサーモン', '寒ブリ', '生しらす', 'シャインマスカット', '桃'];
  assert.deepEqual(local.map(t => named(t)), local.map(t => '15:00 ' + t));
  /* Shops well known, all over and where they are from, as any shop: alone, there, going there, and eating there. */
  assert.deepEqual([['一風堂'], ['餃子の王将'], ['王将行ってくる'], ['叙々苑なう'], ['スガキヤ'], ['崎陽軒'], ['８番ラーメン'], ['ゴーゴーカレー行ってくる'], ['リンガーハットで皿うどん'], ['マグロ🐟']].map(([t]) => named(t)),
    ['15:00 一風堂', '15:00 餃子の王将', '15:00 王将', '15:00 叙々苑', '15:00 スガキヤ', '15:00 崎陽軒', '15:00 8番ラーメン', '15:00 ゴーゴーカレー', '15:00 リンガーハットで皿うどん', '15:00 マグロ🐟']);
  /* A food that begins with a letter that joins words (も, は, の, に) is read too: it stayed unread before. */
  assert.deepEqual(['もつ鍋', 'もんじゃ', 'はま寿司', 'はまち', 'にしんそば', 'のり弁', 'のどぐろ'].map(t => named(t)), ['15:00 もつ鍋', '15:00 もんじゃ', '15:00 はま寿司', '15:00 はまち', '15:00 にしんそば', '15:00 のり弁', '15:00 のどぐろ']);
  assert.deepEqual([named('今日はマグロ'), plans('明日はのどぐろ', '22:00')], ['15:00 マグロ', [['12-03', '', 'のどぐろ', 'plan']]]);
  /* Said of it, eaten already, wished, asked, of another day, or a word that only begins as one: none. */
  for (const t of ['マグロ漁船', 'イカした', 'タコ殴り', 'サバゲー', 'サーモンピンク', 'トロい', 'アジアン', 'カニ座', '魚釣り', '魚屋', '桃太郎', '柿の木', '栗原さん', '野菜嫌い', '王将戦', 'マグロ美味しかった', 'カニ食べた',
    'のどぐろ食べたい', 'のどぐろ？', '昨日のマグロ', 'マグロ好き', '#マグロ', 'イカの塩辛が好き', 'サーモン色の服', '博多駅', '神戸の夜景', '一風堂のラーメン美味しかった']) assert.deepEqual(extractEvents(t, at('15:00')), [], t);
});

test('eating now (もぐもぐタイム) is a plan named as it is written, at the minute of the post, an hour long', () => {
  /* The owner asked for it (2026-12-03): 「もぐもぐタイムの投稿も、食べているので、予定に、もぐもぐタイムなど
     記載の通り書き、正確な投稿時間から1時間予定をいれるようにして」. */
  assert.deepEqual(plans('もぐもぐタイム', '12:34'), [['12-02', '12:34', 'もぐもぐタイム', 'guess']]);
  /* タイム in hiragana too (the owner, 2026-12-03: 「もぐもぐたいむとひらがなでも認識するようにして」), named as written. */
  assert.deepEqual([plans('もぐもぐたいむ', '12:34'), plans('もぐもぐたいむ🍙', '20:01'), plans('おやつたいむ', '15:00'), plans('ごはんたいむー', '19:40')],
    [[['12-02', '12:34', 'もぐもぐたいむ', 'guess']], [['12-02', '20:01', 'もぐもぐたいむ🍙', 'guess']], [['12-02', '15:00', 'おやつたいむ', 'guess']], [['12-02', '19:40', 'ごはんたいむ', 'guess']]]);
  assert.deepEqual([plans('もぐもぐタイム🍙', '23:58'), plans('もぐもぐ', '15:07'), plans('おやつタイム', '15:01'), plans('ランチタイム！', '11:47'), plans('いただきます', '19:12')],
    [[['12-02', '23:58', 'もぐもぐタイム🍙', 'guess']], [['12-02', '15:07', 'もぐもぐ', 'guess']], [['12-02', '15:01', 'おやつタイム', 'guess']], [['12-02', '11:47', 'ランチタイム', 'guess']], [['12-02', '19:12', 'いただきます', 'guess']]]);
  /* Eating now is now: a word for the part of the day does not move it (朝ごはんタイム at 9:05 is 9:05, and
     ランチタイム at 11:47 is not put at noon). */
  assert.deepEqual(plans('朝ごはんタイム', '09:05'), [['12-02', '09:05', '朝ごはんタイム', 'guess']]);
  /* The first sentence says it; what follows is no part of the name. */
  assert.deepEqual(plans('もぐもぐタイム！今日はうどん', '12:05'), [['12-02', '12:05', 'もぐもぐタイム', 'guess']]);
  /* An hour long: over an hour after the minute of the post. */
  const [e] = extractEvents('もぐもぐタイム', at('12:34'));
  assert.deepEqual([e.end, over({ ...e, acts: [] }, Date.parse('2026-12-02T13:33:00+09:00')), over({ ...e, acts: [] }, Date.parse('2026-12-02T13:34:00+09:00'))], [undefined, false, true]);
  /* Eaten already, asked, said of another day, or another word with いただきます: no plan. */
  for (const t of ['もぐもぐタイム。美味しかった', 'もぐもぐタイムでした', 'もぐもぐたいむでした', 'もぐもぐたいむ終わり', 'もぐもぐタイムは何食べる？', '昨日のもぐもぐタイム', '参加させていただきます', 'いただきました', 'ありがとうございます、いただきます'])
    assert.deepEqual(extractEvents(t, at('12:00')), [], t);
});

test('what is eaten, and もぐもぐ after it, is a plan named as written, at the minute of the post; shrimp, and コンパル', () => {
  /* The owner asked for it (2026-12-21), with a real post 「コンパルのエビフライサンドをもぐもぐ🍤」: 「もぐもぐや、食べ物、エビとか
     イベント予定に入るようにしておいて」. */
  const named = (t, hm = '15:06') => plans(t, hm).map(p => p[1] + ' ' + p[2] + ' ' + p[3]).join();
  assert.equal(named('コンパルのエビフライサンドをもぐもぐ🍤 https://t.co/jq41XwmhCr'), '15:06 コンパルのエビフライサンドをもぐもぐ🍤 guess');
  /* A food, a shop and its food, a shop alone; with を, で or nothing; with 中, してる, タイム; the minute of the post, whatever the part of the day. */
  assert.deepEqual(['エビフライサンドもぐもぐ', 'ラーメンをもぐもぐ', 'ラーメンもぐもぐ中', 'おにぎりもぐもぐしてる', '友達とラーメンをもぐもぐ', 'スタバでもぐもぐ',
    'マックでもぐもぐ🍔', 'スタバでケーキもぐもぐ', 'みんな、ラーメンもぐもぐ〜', '夜ごはんもぐもぐ'].map(t => named(t, '09:12')),
    ['09:12 エビフライサンドもぐもぐ guess', '09:12 ラーメンをもぐもぐ guess', '09:12 ラーメンもぐもぐ中 guess', '09:12 おにぎりもぐもぐしてる guess',
      '09:12 友達とラーメンをもぐもぐ guess', '09:12 スタバでもぐもぐ guess', '09:12 マックでもぐもぐ🍔 guess', '09:12 スタバでケーキもぐもぐ guess',
      '09:12 ラーメンもぐもぐ guess', '09:12 夜ごはんもぐもぐ guess']);
  /* コンパル is a shop (コンパルソリー is none); shrimp as it is eaten, and a dish made of a food, with の too. */
  assert.deepEqual(['コンパル', 'コンパルなう', 'コンパルのエビフライサンド'].map(t => named(t)), ['15:06 コンパル guess', '15:06 コンパル guess', '15:06 コンパルのエビフライサンド guess']);
  const foods = ['エビマヨ', 'えびかつ', 'エビグラタン', 'エビピラフ', 'エビドリア', 'エビ餃子', '海老焼売', 'ガーリックシュリンプ', 'かっぱえびせん', 'ロブスター', 'オマール海老',
    'エビフィレオ', 'エビの天ぷら', 'マグロのお刺身', '鯛の塩焼き'];
  assert.deepEqual(foods.map(t => named(t)), foods.map(t => '15:06 ' + t + ' guess'));
  /* None: the same eating told on (the shrimp about to fall out, not reached yet), もぐもぐ not at the end, over, wished, asked,
     another day, a habit, on a condition, what is no food, a shop eaten, a word that only begins as the shop, and の before what is
     no dish. */
  for (const t of ['エビがこぼれ落ちそう〜🍤', 'なお、肝心のエビには辿り着けていない模様', 'もぐもぐ動画を作っていたところに！タイミングいいですね！🍤\n\n#Magi公式LINE',
    'ラーメンをもぐもぐした', 'ラーメンをもぐもぐしてた', 'ラーメンをもぐもぐしたい', 'ラーメンもぐもぐする？', '何をもぐもぐ', '昨日ラーメンをもぐもぐ', '今度ラーメンもぐもぐ',
    'いつもラーメンもぐもぐ', '暇ならラーメンもぐもぐ', '仕事をもぐもぐ', 'ラーメンをもぐもぐ。美味しかった', 'スタバをもぐもぐ', 'コンパルソリー', 'うどんの汁', 'エビの殻', 'マグロの日'])
    assert.deepEqual(extractEvents(t, at('15:06')), [], t);
  /* Eaten now, said on into a greeting (the account's real post of 15:14): the sentence ends before こんにちは, うましょうゆ says
     nothing to the reader, and どこかの asks nothing. */
  assert.equal(named('そういえば、どこかのSAで買ったエアリアル コクうましょうゆマヨ結局今食べていますこんにちは🥴ｳﾏｲ!', '15:14'),
    '15:14 どこかのSAで買ったエアリアル コクうましょうゆマヨ結局今食べています🥴 guess');
  assert.deepEqual(['どこかに行きませんか', 'どこか行こうよ？', '一緒に行きましょう'].map(t => extractEvents(t, at('15:06'))), [[], [], []]);
  /* A mark after が is no end of the sentence (the account's real post): 雪が降ってる, not 雪が. */
  assert.equal(named('雪が！降ってる！☃️', '00:00'), '00:00 雪が降ってる☃️ guess');
});

test('a lesson, a practice, a rehearsal: alone, or with going to it or meaning to do it well, at the minute of the post', () => {
  /* The owner asked for it (2026-12-03): 「レッスン、練習、リハーサル、リハ、ボイストレーニング、ボイトレ、ダンスレッスンなども
     予定に入るようにして。レッスンがんばる！、レッスン行ってくるなどの投稿で、その投稿の時刻から1時間予定に入るようにして」. */
  assert.deepEqual([plans('レッスンがんばる！', '15:20'), plans('レッスン行ってくる', '15:21'), plans('レッスン', '15:22')],
    [[['12-02', '15:20', 'レッスン', 'guess']], [['12-02', '15:21', 'レッスン', 'guess']], [['12-02', '15:22', 'レッスン', 'guess']]]);
  const named = (t, hm = '15:20') => plans(t, hm).map(p => p[2]).join();
  assert.deepEqual(['練習', '今日も練習頑張ります', 'リハーサル', 'リハ行ってきます', 'ボイストレーニング', 'ボイトレ', 'ダンスレッスン', 'ダンスレッスン頑張る', 'これからボイトレ！', 'ライブのリハがんばる', '歌の練習するぞー', 'レッスン中', 'リハなう', 'ゲネプロ', '朝練'].map(t => named(t)),
    ['練習', '練習', 'リハーサル', 'リハ', 'ボイストレーニング', 'ボイトレ', 'ダンスレッスン', 'ダンスレッスン', 'ボイトレ', 'ライブのリハ', '歌の練習', 'レッスン', 'リハ', 'ゲネプロ', '朝練']);
  /* The part of the day before it says when; 朝練 at 5:30 is 5:30; another day has no time but for such a word. */
  assert.deepEqual([plans('今日は夜からレッスン', '10:00'), plans('朝練', '05:30'), plans('明日は朝からリハ', '22:00'), plans('明日レッスン', '22:00')],
    [[['12-02', '19:00', 'レッスン', 'guess']], [['12-02', '05:30', '朝練', 'guess']], [['12-03', '07:00', 'リハ', 'guess']], [['12-03', '', 'レッスン', 'plan']]]);
  /* An hour long: over an hour after the minute of the post. */
  const [e] = extractEvents('レッスンがんばる！', at('15:20'));
  assert.deepEqual([e.end, over({ ...e, acts: [] }, Date.parse('2026-12-02T16:19:00+09:00')), over({ ...e, acts: [] }, Date.parse('2026-12-02T16:20:00+09:00'))], [undefined, false, true]);
  /* Over, wished, off, said of it, some other day, asked, or offered: no plan. */
  for (const t of ['レッスン終わり', 'レッスンでした', '今日はレッスンでした！たのしかった〜', '練習した', 'リハ終わった', 'レッスン行ってきた', 'レッスン受けたい', 'レッスン休み', 'レッスン楽しかった', 'レッスンの動画',
    '次のレッスン', '昨日のリハ', '毎日練習', 'リハ？', '練習しないと', 'レッスン生募集', '体験レッスン受付中']) assert.deepEqual(extractEvents(t, at('15:20')), [], t);
});

test('on the way to a practice, in kanji or in kana, is the practice; ^ᴗ.ᴗ^ is a face', () => {
  /* The owner, 2026-12-21, with a real post: 「これもイベントにはいるようにして。ボイトレなど予定に入るように」. It told nothing:
     むかっています was not read, nor its face. */
  assert.deepEqual(plans('ボイトレへむかっています^ᴗ.ᴗ^', '16:33'), [['12-02', '16:33', 'ボイトレ^ᴗ.ᴗ^', 'guess']]);
  const named = (t, hm = '16:33') => plans(t, hm).map(p => p[2]).join();
  /* 向かっています in kanji was a plan of going on, named as written; it is the practice now, as レッスン行ってきます is レッスン. */
  assert.deepEqual(['ボイトレへむかっています', 'ボイトレへ向かっています', 'ボイトレ向かってる', 'レッスンに向かってます', 'レッスンへ向かい中', 'リハにむかってます！', 'ダンスレッスンにむかいます^o^',
    'ボイトレへむかっています^^', 'ボイトレへむかってます^ω^', 'おはよう！レッスンむかってる^_^'].map(t => named(t)),
    ['ボイトレ', 'ボイトレ', 'ボイトレ', 'レッスン', 'レッスン', 'リハ', 'ダンスレッスン^o^', 'ボイトレ^^', 'ボイトレ^ω^', 'おはよう！レッスン^_^']);
  /* Somewhere else on the way is going on, as before. */
  assert.equal(named('会場向かってる'), '会場向かってる');
  /* Was, asked, or hung on more: no plan; ^ between numbers is no face. */
  for (const t of ['ボイトレむかってた', 'ボイトレへむかってる？', 'ボイトレむかってたけど', 'レッスンに向かってました', '2^3^4']) assert.deepEqual(extractEvents(t, at('16:33')), [], t);
});

test('replying to the replies is a plan named as it is written, at the minute of the post', () => {
  /* The owner asked for it (2026-12-03): 「リプ返信 / リプへん、りぷへん、リプ返 なども予定に入るようにして」. */
  assert.deepEqual([plans('リプ返信', '21:10'), plans('リプへん', '21:11'), plans('りぷへん', '21:12'), plans('リプ返', '21:13')],
    [[['12-02', '21:10', 'リプ返信', 'guess']], [['12-02', '21:11', 'リプへん', 'guess']], [['12-02', '21:12', 'りぷへん', 'guess']], [['12-02', '21:13', 'リプ返', 'guess']]]);
  const named = (t, hm = '21:10') => plans(t, hm).map(p => p[2]).join();
  assert.deepEqual(['リプ返します', 'リプ返する！', 'リプ返中', 'りぷへんがんばる', 'リプ返しまーす', 'リプ返していきます〜', 'リプ返しよ', 'リプ返しする', 'ちょっとだけリプ返します', 'みんなにリプ返する', 'リプ返タイム', '今からリプ返💌', 'ﾘﾌﾟ返', 'ライブ楽しみ！リプ返します'].map(t => named(t)),
    ['リプ返', 'リプ返', 'リプ返', 'りぷへん', 'リプ返', 'リプ返', 'リプ返', 'リプ返し', 'ちょっとだけリプ返', 'リプ返', 'リプ返タイム', 'リプ返💌', 'リプ返', 'リプ返']);
  /* The part of the day before it says when; another day has no time; with a greeting, one plan. */
  assert.deepEqual([plans('夜リプ返します', '10:00'), plans('明日リプ返します', '22:00'), plans('おはよう！リプ返します', '08:00')],
    [[['12-02', '19:00', 'リプ返', 'guess']], [['12-03', '', 'リプ返', 'plan']], [['12-02', '08:00', 'おはよう！リプ返', 'guess']]]);
  /* An hour long. */
  const [e] = extractEvents('リプ返します', at('21:10'));
  assert.deepEqual([e.end, over({ ...e, acts: [] }, Date.parse('2026-12-02T22:09:00+09:00')), over({ ...e, acts: [] }, Date.parse('2026-12-02T22:10:00+09:00'))], [undefined, false, true]);
  /* Over, thanked for, not done or wished, late, asked, of another day, said of it; 返信 alone: no plan. */
  for (const t of ['リプ返した', 'リプ返しました', 'リプ返終わり', 'リプ返ありがとう', 'リプ返できない', 'リプ返しないよ', 'リプ返したい', 'リプ返遅れてごめん', 'リプ返する？', '昨日のリプ返',
    'リプ返は明日', 'リプ返全部見てる', '返信遅れます', '返信します']) assert.deepEqual(extractEvents(t, at('21:10')), [], t);
});

test('a greeting of the morning or of the night is a plan named as it is written, at the minute of the post', () => {
  /* The owner asked for it (2026-12-03): 「おはよう、おはよー、起きた、おやすみ、寝るでー なども予定に入れて。同じく1時間。
     題目は、その挨拶そのままつけて」, 「おはようござらし」, 「おはちゅ」, 「おやすみちゅー」 as they are. */
  const greets = [['おはよう', '07:30'], ['おはよー', '07:31'], ['起きた', '07:32'], ['おやすみ', '23:40'], ['寝るでー', '23:41'], ['おはようござらし', '07:33'], ['おはちゅ', '07:34'], ['おやすみちゅー', '23:42'],
    ['おはようございます！', '08:00'], ['おはよう☀️ 今日もがんばる！', '08:01'], ['みなさんおはようございます', '08:02'], ['今起きた', '11:00'], ['起きたよ', '07:00'], ['おやすみなさい🌙', '23:55'], ['寝るね〜おやすみ', '23:50'], ['グッナイ', '23:59'], ['good morning', '07:00']];
  assert.deepEqual(greets.map(([t, hm]) => plans(t, hm)), greets.map(([t, hm]) => [['12-02', hm,
    { 'おはよう☀️ 今日もがんばる！': 'おはよう 今日もがんばる！☀️', 'みなさんおはようございます': 'おはようございます', '今起きた': '起きた' }[t] || t, 'guess']]));   // (what follows on its line, as written: since 2026-12-04, below)
  /* An hour long. */
  const [e] = extractEvents('おはようござらし', at('07:33'));
  assert.deepEqual([over({ ...e, acts: [] }, Date.parse('2026-12-02T08:32:00+09:00')), over({ ...e, acts: [] }, Date.parse('2026-12-02T08:33:00+09:00'))], [false, true]);
  /* With a plan of the post at the same minute, one plan, named by both: the greeting first, then what was
     written between them, then the plan (the owner, 2026-12-03, with 「おはよう！れっすんいってきます٩(`•ω•´)۶」:
     「おはよう！レッスンでまとめて一つの予定でいい。挨拶の中に予定あれば、挨拶つけて、予定つけて。おはよーおにぎり
     だと、題目、おはよーおにぎり」). A lesson in hiragana is named レッスン; a face drawn in marks at the end goes. */
  const one = (t, hm) => extractEvents(t, at(hm)).map(x => [x.start, x.title, x.n]);
  assert.deepEqual(one('おはよう！れっすんいってきます٩(`•ω•´)۶', '10:00'), [['10:00', 'おはよう！レッスン٩(`•ω•´)۶', undefined]]);  // its face too, since the faces (below)
  assert.deepEqual(one('おはよーおにぎり', '07:00'), [['07:00', 'おはよーおにぎり', undefined]]);
  assert.deepEqual(one('おはよう〜！🎶レッスン！がんばる〜！', '10:34'), [['10:34', 'おはよう〜！レッスン🎶', undefined]]);
  assert.deepEqual(one('おはよう！！☀️眠たいけど起きれた🔥レッスン頑張ってくるね🙂‍↕️✨', '09:19'), [['09:19', 'おはよう！！レッスン☀️🔥🙂‍↕️', undefined]]);
  assert.deepEqual([one('おはよう 今日もレッスン頑張る', '09:00'), one('おはよう☀️レッスン行ってくる', '09:00'), one('おはよう。うどん食べる', '07:00')],
    [[['09:00', 'おはよう レッスン', undefined]], [['09:00', 'おはよう レッスン☀️', undefined]], [['07:00', 'おはよう。うどん食べる', undefined]]]);
  /* A plan at another time stands by itself, and so does the greeting, after it (the other keeps its key). */
  assert.deepEqual(one('おはよう！19時から配信します', '08:10'), [['19:00', '配信します', undefined], ['08:10', 'おはよう', 1]]);
  assert.deepEqual([one('れっすんいってきます', '10:00'), one('レッスン行ってきます(^^)', '10:00')], [[['10:00', 'レッスン', undefined]], [['10:00', 'レッスン(^^)', undefined]]]);
  /* Not a greeting: asked, joined to more, of another day, a day off, a word that only begins as one. */
  for (const t of ['起きた？', '起きたら雨だった', '寝る前に', '今日はおやすみ', 'おやすみの日は家にいる', 'おやすみ中です', 'おはなし会', 'ねるねるねるね', '昨日は寝るの遅かった', '明日おはようツイートするね'])
    assert.deepEqual(extractEvents(t, at('09:00')), [], t);
  /* 寝坊した is no greeting (it told nothing before 2026-12-09; since then a slip: below). */
  assert.deepEqual(extractEvents('寝坊した', at('09:00')).map(e => [e.title, !!e.greet]), [['寝坊した', false]]);
});
test('おは and a name is a greeting: 「おはあず💙」', () => {
  /* (the owner asked for it, 2026-12-12, with a real post: 「おはあずとか、おはようではなく、おはの後に名前とか入れる挨拶も予定に入るようにして」) */
  const named = (t, hm = '07:30') => plans(t, hm).map(p => p[1] + ' ' + p[2]).join();
  /* The owner's words, written for the test as the post was: named as written, with its emoji, at the minute of the post,
     marked as a greeting (no word under its time). */
  assert.deepEqual(extractEvents('おはあず💙', at('07:30')).map(e => [e.date.slice(5), e.start, e.title, !!e.greet]), [['12-02', '07:30', 'おはあず💙', true]]);
  /* A name in hiragana, katakana or kanji, with ちゃん and its like, and the sounds and marks a greeting goes on with; みんな
     before it is no part of it; with a plan, one plan, as every greeting. */
  assert.deepEqual(['おはあずちゃん〜', 'おはりな', 'おはリナ！', 'おは杏', 'おはまい', 'みんなおはあず', 'おはあず〜！', 'おはあず！今日もレッスン'].map(t => named(t)),
    ['07:30 おはあずちゃん〜', '07:30 おはりな', '07:30 おはリナ！', '07:30 おは杏', '07:30 おはまい', '07:30 おはあず', '07:30 おはあず〜！', '07:30 おはあず！レッスン']);
  /* おはぎ is a food, as before. */
  assert.deepEqual(named('おはぎ'), '07:30 おはぎ');
  /* None: a word that begins with おは, more words after the name, asked, another day, said of it. */
  for (const t of ['おはし', 'おはな', 'おはなし', 'おはなし聞いて', 'おはしを使う', 'おはつ', 'おはこ', 'おはか', 'おはかまいり', 'おはなみ', 'おはずかしい',
    'おはじき', 'おはさみ', 'おはやく', 'おはらい', 'おはり', 'おはあず？', '昨日おはあず', 'おはあずって言った', 'おはあずの日', 'おはあず配信'])
    assert.deepEqual(extractEvents(t, at('07:30')), [], t);
});

test('what goes on now is a plan: なう, 〜中, 〜してる: 「ねこに進化なう🐱」', () => {
  /* (the owner asked for it, 2026-12-12, with a real post: 「これも予定に入るようにして。 なう など現在から未来が見える内容は予定に入れること」) */
  const named = (t, hm = '16:52') => plans(t, hm).map(p => p[1] + ' ' + p[2]).join();
  /* The owner's words, written for the test as the post was: named as written, with its emoji, at the minute of the post, a guess. */
  assert.deepEqual(plans('ねこに進化なう🐱', '16:52'), [['12-02', '16:52', 'ねこに進化なう🐱', 'guess']]);
  /* なう after anything; ナウ; 今, みんな, 今日は before it are no part of the name; the rest of its post on another sentence is not. */
  assert.deepEqual(['渋谷なう', 'おうちなう', 'お風呂なう', '電車なう', '会場なう', 'ライブ会場なう', '帰宅中なう', '渋谷ナウ', 'みんな、おうちなう',
    '今日はおうちなう', 'ねこに進化なう🐱 かわいい', 'あそこなうです'].map(t => named(t)),
    ['16:52 渋谷なう', '16:52 おうちなう', '16:52 お風呂なう', '16:52 電車なう', '16:52 会場なう', '16:52 ライブ会場なう', '16:52 帰宅中なう', '16:52 渋谷ナウ',
      '16:52 おうちなう', '16:52 おうちなう', '16:52 ねこに進化なう🐱', '16:52 あそこなうです']);
  /* What is being done now, of the doings listed (〜中, 〜してる) and of the verbs listed (〜てる, 〜でる), at the minute of the post,
     whatever the part of the day; a shop and a lesson keep their names, as before. */
  assert.deepEqual(['移動中', '電車移動中です', '作業中🔥', '作業中だよ〜', '撮影中📸', 'ただいま撮影中', '今ゲームしてる', 'ずっと作業してる', 'ラーメン食べてる',
    '会場向かってる', 'お風呂入ってます', '映画観てる', 'YouTube見てる', '友達と遊んでる', '待機中', '旅行中', 'スタバなう', 'レッスンなう', 'ドトールで作業中'].map(t => named(t)),
    ['16:52 移動中', '16:52 電車移動中です', '16:52 作業中🔥', '16:52 作業中だよ〜', '16:52 撮影中📸', '16:52 撮影中', '16:52 ゲームしてる', '16:52 ずっと作業してる',
      '16:52 ラーメン食べてる', '16:52 会場向かってる', '16:52 お風呂入ってます', '16:52 映画観てる', '16:52 YouTube見てる', '16:52 友達と遊んでる',
      '16:52 待機中', '16:52 旅行中', '16:52 スタバ', '16:52 レッスン', '16:52 ドトール']);
  assert.deepEqual([named('作業中', '09:10'), named('移動中', '23:40')], ['09:10 作業中', '23:40 移動中']);
  /* Eating or watching now was none before (ラーメン食べてる, もぐもぐ食べてる, TikTok見てます); it goes on now, and is a plan since. */
  assert.deepEqual(['ピザ食べてる', 'もぐもぐ食べてる', 'TikTok見てます', 'TikTokライブ見てる'].map(t => named(t)),
    ['16:52 ピザ食べてる', '16:52 もぐもぐ食べてる', '16:52 TikTok見てます', '16:52 TikTokライブ見てる']);
  /* With a greeting, one plan; in a post that names an event, it is told (it is now). */
  assert.deepEqual([named('おはよう！電車移動中', '08:00'), named('ライブ楽しみ！会場向かってる')], ['08:00 おはよう！電車移動中', '16:52 会場向かってる']);
  /* None: a verb that ends in なう (かなう …), なう alone, now in Latin letters (a laugh's w cannot be told from it), what is offered
     or sold (募集中, 発売中), a state that is no doing (ダイエット中, 入院中), not listed (見てる alone, 学校行ってる), what is not or
     was, asked, a habit or what is always so (全部, ちゃんと), unsure, on a condition, hung on more, said of somebody, or another day. */
  for (const t of ['夢がかなう', '願いが叶う', 'おこなう', '責任をともなう', '自信をうしなう', 'なう', '今なう', '渋谷now', 'right now', '募集中', '発売中',
    'グッズ販売中', '予約受付中', '好評公開中', '開催中', '営業中', 'ダイエット中', '入院中', '片思い中', '見てる', '学校行ってる', '作業してない', '作業してた',
    '作業中でした', '勉強してる？', '渋谷なう？', '毎日勉強してる', '最近ヨガしてる', 'いつも作業中', '作業中かも', '暇なら渋谷なう', '作業してるけど眠い',
    '勉強してる人', '明日は撮影中', '昨日渋谷なう', 'リプ返全部見てる', 'ちゃんと勉強してる'])
    assert.deepEqual(extractEvents(t, at('16:52')), [], t);
});

test('a greeting by itself is named by its line as written: what follows it, its marks, then the emoji', () => {
  /* The owner (2026-12-04), with a post 「おはよう！かわいい！☀️」: 「おはようの予定とりこみは、おはよう！かわいい！☀️になるようにして」
     (it was 「おはよう☀️」). */
  const named = (t, hm = '11:04') => plans(t, hm).map(p => p[2]);
  assert.deepEqual(plans('おはよう！かわいい！☀️', '11:04'), [['12-02', '11:04', 'おはよう！かわいい！☀️', 'guess']]);
  assert.deepEqual(['おはよう！', 'おはよう〜！', 'おはよう!', 'おはよう！起きてる？', 'みんなおはよう！今日も寒いね', 'おはよう☀️かわいい', 'おはよう☀️！', 'おはよう(^^)かわいい！'].map(t => named(t)),
    [['おはよう！'], ['おはよう〜！'], ['おはよう!'], ['おはよう！起きてる？'], ['おはよう！今日も寒いね'], ['おはよう かわいい☀️'], ['おはよう！☀️'], ['おはよう かわいい！(^^)']]);
  /* Its own line only; whole sentences while the name stays short (30 letters), else the greeting and its marks. */
  /* (今日は雨 was the line under it: since 2026-12-10 the weather is a plan, and one with the greeting: the weather's test) */
  assert.deepEqual(named('おはよう！かわいい！\n今日は寒い'), ['おはよう！かわいい！']);
  assert.deepEqual(named('おはよう！今日はとても長い文章が続いていて全然終わらない感じの文です'), ['おはよう！']);
  assert.deepEqual(named('おはよう！かわいい！今日はとても長い文章が続いていて全然終わらない'), ['おはよう！かわいい！']);
  /* A tag, an @name, an entertainer's name, a link, and a remark that only says it is a test, are no part of it. */
  assert.deepEqual(['おはよう #朝活', 'おはよう！@sample_idol', 'おはよう！バナナマンのラジオ聞いた', 'おはよう！かわいい！ https://t.co/abc', 'おはよう（テスト10）', 'おはよう！かわいい！(テスト)'].map(t => named(t)),
    [['おはよう'], ['おはよう！'], ['おはよう！'], ['おはよう！かわいい！'], ['おはよう'], ['おはよう！かわいい！']]);
  /* With a plan at the same minute it is the greeting and the plan, as before; with one at another time, by itself. */
  assert.deepEqual([named('おはよう！かわいい！ラーメン食べる'), named('おはよう！れっすんいってきます٩(`•ω•´)۶')], [['おはよう！ラーメン食べる'], ['おはよう！レッスン٩(`•ω•´)۶']]);
  assert.deepEqual(named('おはよう！かわいい！\n19時から配信します', '08:10'), ['配信します', 'おはよう！かわいい！']);
});

test('a greeting\'s time has no word under it: it is marked greet, and a calendar\'s description says the time alone', () => {
  /* The owner (2026-12-04): 「おはようなどの挨拶の投稿は、時刻のところ、推測と書かないで。何も記載なしでいい」. */
  const marks = (t, hm = '07:38') => extractEvents(t, at(hm)).map(e => [e.title, e.start, !!e.guess, !!e.greet]);
  assert.deepEqual(marks('おはよう！かわいい！☀️'), [['おはよう！かわいい！☀️', '07:38', true, true]]);
  assert.deepEqual(marks('おやすみなさい'), [['おやすみなさい', '07:38', true, true]]);
  assert.deepEqual(marks('寝るでー'), [['寝るでー', '07:38', true, true]]);
  /* A greeting and a plan as one is a greeting's; a plan at another time stands by itself, and is not. */
  assert.deepEqual(marks('おはよう！れっすんいってきます'), [['おはよう！レッスン', '07:38', true, true]]);
  assert.deepEqual(marks('おはよう！19時から配信します'), [['配信します', '19:00', false, false], ['おはよう', '07:38', true, true]]);
  /* Other plans told from the time of the post still say 「推測」. */
  assert.deepEqual(marks('うどん'), [['うどん', '07:38', true, false]]);
  assert.deepEqual(marks('お腹すいた。カップ麺食べる'), [['カップ麺食べる', '07:38', true, false]]);
  /* In the events, and to a calendar: 07:38 with no word; a time written by the reader is its start (開始). */
  const NOW = Date.parse(at('08:00')), post = (id, hm, text) => ({ id, at: at(hm), text, urls: [], sensitive: false, pics: [] });
  const list = announcements([post('800', '07:38', 'おはよう！かわいい！'), post('801', '07:40', 'うどん')], 'sample_idol', NOW);
  const events = (edits = {}) => mergeAll([list], '2026-12-02', edits, null);
  const said = e => describe(e, h => '@' + h, '').split('\n').find(l => /\d\d:\d\d/.test(l));
  assert.deepEqual(events().map(e => [e.title, !!e.guess, !!e.greet, said(e)]), [['おはよう！かわいい！', true, true, '07:38 ／ 終了 08:38'], ['うどん', true, false, '推測 07:40 ／ 終了 08:40']]);
  const e = events({ '800:2026-12-02': { start: '08:00', at: 1 } }).find(x => x.title === 'おはよう！かわいい！');
  assert.deepEqual([e.start, !!e.guess, said(e)], ['08:00', false, '開始 08:00 ／ 終了 09:00']);
});

test('an end time: a plan\'s written range gives it, and a plan with none ends an hour after its start, in the editing too', () => {
  /* The owner (2026-12-04): 「開始時刻 - 終了時刻のように、基本的に終了時刻の記載あれば、つけておいて。たべもの投稿の1時間も、
     編集画面に1時間後の時間を書き、添付の時刻の下に終了時刻を書いて」. */
  const ends = (t, hm = '15:00') => extractEvents(t, at(hm)).map(e => [e.start, e.end || '', e.title]);
  assert.deepEqual(ends('19時〜21時 配信します'), [['19:00', '21:00', '配信します']]);
  assert.deepEqual(ends('18:00-20:00 レッスン'), [['18:00', '20:00', 'レッスン']]);
  assert.deepEqual(ends('19時半〜20時半 歌枠'), [['19:30', '20:30', '歌枠']]);
  /* (of the same half of the day as its start; an end before the start is in the night after) */
  assert.deepEqual(ends('7時〜9時 ごはん'), [['19:00', '21:00', 'ごはん']]);
  assert.deepEqual(ends('夜8時〜10時 ゲーム'), [['20:00', '22:00', 'ゲーム']]);
  assert.deepEqual(ends('23時〜1時 作業'), [['23:00', '01:00', '作業']]);
  assert.deepEqual(ends('11時〜1時 ランチ', '09:00'), [['11:00', '13:00', 'ランチ']]);
  assert.deepEqual(ends('18時〜19時 美容院\n20時 ごはん'), [['18:00', '19:00', '美容院'], ['20:00', '', 'ごはん']]);
  /* A start alone has no end written: the screens say an hour on. */
  assert.deepEqual(ends('19:00〜 配信'), [['19:00', '', '配信']]);
  const plan = { plan: true, date: '2026-12-02', start: '07:39', end: '' };
  assert.deepEqual([endTime(plan), endTime({ ...plan, start: '23:30' }), endTime({ ...plan, end: '09:00' }), endTime({ ...plan, start: '' })], ['08:39', '00:30', '09:00', '']);
  /* An announcement with no end time is an hour long too, and says so (the owner, 2026-12-04: 「イベントなどは終了時刻も
     表示しておいて」): from its start, else its doors; over several days, or with no time, it has none. */
  assert.deepEqual([endTime({ date: '2026-12-02', start: '18:00', end: '' }), endTime({ date: '2026-12-02', start: '18:00', end: '21:00' }), endTime({ date: '2026-12-02', open: '17:30' }),
    endTime({ date: '2026-12-02', until: '2026-12-04', start: '11:00' }), endTime({ date: '2026-12-02', start: '' })], ['19:00', '21:00', '18:30', '', '']);
});

test('an announcement\'s end time is read: a range after its start, or a time with its word', () => {
  /* The owner asked for it (2026-12-04, with a post of the owner's own: 「日時：2026年12月4日15:00-17:00」): 「終了時刻も、
     読み取り、編集画面に記載して」. Made-up posts. */
  const ends = t => extractEvents(t, at('09:00')).map(e => [e.date.slice(5), e.open, e.start, e.end || '', e.title]);
  assert.deepEqual(ends('テスト\n\n第二回 サンプル試乗\n日時：2026年12月4日15:00-17:00\n場所：東京'), [['12-04', '', '15:00', '17:00', '第二回 サンプル試乗']]);
  assert.deepEqual(ends('12/20(日) サンプル展示会\n場所：渋谷サンプルホール\n時間：11:00〜19:00'), [['12-20', '', '11:00', '19:00', 'サンプル展示会']]);
  assert.deepEqual(ends('12/20(日) サンプル展示会 11時〜19時 渋谷サンプルホール'), [['12-20', '', '11:00', '19:00', 'サンプル展示会']]);
  assert.deepEqual(ends('12/20(日) ワンマンライブ\n会場：渋谷サンプルホール\nOPEN 18:00 / START 18:30\n終演 21:00予定'), [['12-20', '18:00', '18:30', '21:00', 'ワンマンライブ']]);
  assert.deepEqual(ends('12/20(日) ワンマンライブ @渋谷サンプルホール\n18:30開演 / 21:00終演'), [['12-20', '', '18:30', '21:00', 'ワンマンライブ']]);
  /* Each word goes with its own time, before or after it (before, 17:30開場／18:00開演 had its doors at 18:00, and
     18:30開演 / 21:00終演 started at 21:00). */
  assert.deepEqual(ends('12/20(日) ワンマンライブ @渋谷サンプルホール\n17:30開場／18:00開演'), [['12-20', '17:30', '18:00', '', 'ワンマンライブ']]);
  assert.deepEqual(ends('12/20(日) ワンマンライブ @渋谷サンプルホール\nOPEN 17:30 START 18:00 END 20:00'), [['12-20', '17:30', '18:00', '20:00', 'ワンマンライブ']]);
  assert.deepEqual(ends('12/20(日) ワンマンライブ @渋谷サンプルホール\n18:00 OPEN / 18:30 START'), [['12-20', '18:00', '18:30', '', 'ワンマンライブ']]);
  /* (an end before the start is in the night after) */
  assert.deepEqual(ends('12/20(日) オールナイト @渋谷サンプルホール\nOPEN 23:00\nEND 5:00'), [['12-20', '23:00', '', '05:00', 'オールナイト']]);
  /* No end: a timetable (more than one range), the doors and the start in one, an act's own time, what ends after
     the show (特典会終了), a time after it ends (終了後), and a start alone. */
  assert.deepEqual(ends('12/20(日) サンプルフェス @渋谷サンプルホール\n13:00-13:20 Aさん\n13:25-13:45 Bさん').map(e => e[3]), ['']);
  assert.deepEqual(ends('12/20(日) ワンマン @渋谷サンプルホール\nOPEN/START 18:00-18:30').map(e => e[3]), ['']);
  assert.deepEqual(ends('12/20(日) サンプルフェス\n@渋谷サンプルホール\nOPEN 11:00 / START 11:30\n出番 13:55-14:15').map(e => e[3]), ['']);
  assert.deepEqual(ends('12/20(日) ワンマン @渋谷サンプルホール\n開演 18:30 特典会終了 21:00').map(e => e[3]), ['']);
  assert.deepEqual(ends('12/20(日) ワンマン @渋谷サンプルホール 18:30〜\n終了後 20:30〜 特典会').map(e => e[3]), ['']);
  assert.deepEqual(ends('12/20(日) ワンマン @渋谷サンプルホール START 18:30').map(e => e[3]), ['']);
  /* It is the event's end: on the screens, in a calendar's description and in the editing (endTime). */
  const [e] = extractEvents('テスト\n\n第二回 サンプル試乗\n日時：2026年12月4日15:00-17:00\n場所：東京', at('09:00'));
  assert.equal(endTime(e), '17:00');
  assert.match(describe({ ...e, acts: [] }, () => '', ''), /開始 15:00 ／ 終了 17:00/);
});

test('not sleeping, said so, is a plan named as it is written, at the minute of the post', () => {
  /* The owner asked for it (2026-12-03): 「寝れない なども予定に入るようにして」. */
  const said = [['寝れない', '寝れない'], ['眠れない', '眠れない'], ['ねむれない', 'ねむれない'], ['寝られない', '寝られない'], ['寝付けない', '寝付けない'], ['寝れん', '寝れん'], ['寝れねぇ', '寝れねぇ'],
    ['全然寝れない', '全然寝れない'], ['寝れないよー', '寝れないよー'], ['寝れないんだけど', '寝れないんだけど'], ['今日も寝れない', '寝れない'], ['また眠れない', '眠れない'], ['もう寝れない', '寝れない'],
    ['寝れない…', '寝れない…'], ['寝れない😭', '寝れない😭'], ['寝れない(T_T)', '寝れない(T_T)'], ['寝れない。おやすみ', '寝れない。おやすみ'], ['寝れない…おやすみ', '寝れない…おやすみ']];   // (as written: since 2026-12-04)
  assert.deepEqual(said.map(([t]) => plans(t, '02:10')), said.map(([, name]) => [['12-02', '02:10', name, 'guess']]));
  /* With a plan at another minute, each stands by itself. */
  assert.deepEqual(extractEvents('寝れない。配信しよ', at('02:10')).map(x => [x.start, x.title, x.n]), [['02:13', '配信', undefined], ['02:10', '寝れない', 1]]);
  /* Not: over, unsure, of a time or of somebody, asked, of another day, a habit, joined to more. */
  for (const t of ['寝れなかった', '寝れないかも', '寝れないかな', '寝れない夜', '寝れない時は', '寝れない人いる？', '寝れないの？', '昨日は寝れない', '明日寝れないかも', 'いつも寝れない', '毎日寝れない', '最近寝れない', '寝れないから起きてる', '寝れなくて', '寝れる'])
    assert.deepEqual(extractEvents(t, at('02:10')), [], t);
});

test('not sleeping, with why before it, is a plan named by the reason and not sleeping: 「猫がのってて寝れない」', () => {
  /* (the owner asked for it, 2026-12-12, with a real post: 「寝れない という投稿も予定に入れること 猫がのってて寝れない と題目に入れて」) */
  const named = (t, hm = '16:55') => plans(t, hm).map(p => p[1] + ' ' + p[2]).join();
  /* The owner's words, written for the test as the post was: the place before what is so (太ももの上に) is no part of the name; the
     other lines say nothing of a plan. At the minute of the post, as not sleeping alone; a greeting's (no word under its time). */
  const post = '太ももの上に猫がのってて寝れない\n重い、、、暖かいけど、、、\n\n重い...\n\n暖かいけど...';
  assert.deepEqual(plans(post, '16:55'), [['12-02', '16:55', '猫がのってて寝れない', 'guess']]);
  assert.equal(extractEvents(post, at('16:55'))[0].greet, true);
  /* A reason in its て or で form; what says whose stays (隣の部屋が), a place or a time before what is so goes (部屋で, 膝の上に);
     今日も and また before it are no part of the name, as before; with a greeting, one plan. */
  assert.deepEqual(['猫がのってて寝れない', '寒くて寝れない', '隣の部屋がうるさくて寝れない', '膝の上にねこがのってて全然寝れない', '雷で寝れない', '緊張で寝れない',
    'コーヒー飲みすぎて眠れない😭', '今日も猫がのってて寝れない', 'また寒くて寝れない', '部屋で猫が鳴いてて寝れない', '緊張して寝れないんだけど', 'おはよう！猫がのってて寝れない'].map(t => named(t)),
    ['16:55 猫がのってて寝れない', '16:55 寒くて寝れない', '16:55 隣の部屋がうるさくて寝れない', '16:55 ねこがのってて全然寝れない', '16:55 雷で寝れない', '16:55 緊張で寝れない',
      '16:55 コーヒー飲みすぎて眠れない😭', '16:55 猫がのってて寝れない', '16:55 寒くて寝れない', '16:55 猫が鳴いてて寝れない', '16:55 緊張して寝れないんだけど',
      '16:55 おはよう！猫がのってて寝れない']);
  /* A long reason: the part after its last comma. */
  assert.equal(named('昨日の夜から隣の家の工事の音がずっと響いてて、うるさくて寝れない'), '');
  assert.equal(named('隣の家の工事の音が朝からずっと響いてて、それにうるさくて寝れない'), '16:55 それにうるさくて寝れない');
  /* None: unsure, over, on a condition, of a time, asked, a habit, another day, where or how it is slept (ひとりで, ソファで). */
  for (const t of ['猫がのってて寝れないかも', '猫がのってて寝れなかった', '猫がのってたら寝れない', '猫がのってて寝れない夜', '猫がのってて寝れない？', 'いつも猫がのってて寝れない',
    '昨日は猫がのってて寝れない', 'ひとりで寝れない', '子供がひとりで寝れない', 'ソファで寝れない', '寒くて寝れなくて'])
    assert.deepEqual(extractEvents(t, at('16:55')), [], t);
});

test('what is worn and how the hair is, told, is a plan named as written: ポニーテール, 手編みのセーター着てます, 前髪切った', () => {
  /* (the owner asked for it, 2026-12-12: 「髪型、ポニーテールやツインテール、ちょんまげ、ボブなども予定に入るようにして 服装も、コーデ、ワンピース、
     ジーンズ、セーター、手編みのセーター、パジャマ、スウェット、クロックス、マーチン靴など 着てますとか、コーデにしましたとか、過去だけど、身につけている
     ものは未来も続くので予定に入れて」, 「前髪切ったも入れて」) */
  const named = (t, hm = '17:30') => plans(t, hm).map(p => p[1] + ' ' + p[2]).join();
  assert.deepEqual(plans('ポニーテール', '17:30'), [['12-02', '17:30', 'ポニーテール', 'guess']]);
  /* The owner's words: the hairstyles, the clothes, alone or worn, said as done too (it goes on); at the minute of the post,
     whatever the part of the day; with the emoji of the post. */
  assert.deepEqual(['ツインテール🎀', 'ちょんまげ', 'ボブ', 'ボブにしました', 'コーデにしました', 'ワンピース', 'ジーンズ', 'セーター', '手編みのセーター着てます🧶',
    'パジャマ', 'パジャマなう', 'スウェット', 'クロックス', 'クロックス履いてる', 'マーチン靴', '前髪切った', '前髪切りすぎた', '髪ばっさり切った', '髪染めました'].map(t => named(t)),
    ['17:30 ツインテール🎀', '17:30 ちょんまげ', '17:30 ボブ', '17:30 ボブにしました', '17:30 コーデにしました', '17:30 ワンピース', '17:30 ジーンズ', '17:30 セーター',
      '17:30 手編みのセーター着てます🧶', '17:30 パジャマ', '17:30 パジャマなう', '17:30 スウェット', '17:30 クロックス', '17:30 クロックス履いてる', '17:30 マーチン靴',
      '17:30 前髪切った', '17:30 前髪切りすぎた', '17:30 髪ばっさり切った', '17:30 髪染めました']);
  assert.deepEqual([named('パジャマ', '07:10'), named('前髪切った', '23:40')], ['07:10 パジャマ', '23:40 前髪切った']);
  /* What it is before it stays; a kind in katakana (ニット, ロング, サンタ) too, and any word before コーデ; 今日は, みんな、 and さっき or
     今朝 before it are no part of the name (今日のコーデ is コーデ: the day is taken out of a plan, as everywhere); with a greeting, one plan;
     in a post that names an event it is told (it is now). */
  assert.deepEqual(['黒のワンピース', '白いセーター', 'もこもこパジャマ', 'ニットワンピース', 'ロングスカート履いてる', 'サンタコーデにしました🎅', '冬コーデ', '双子コーデしました',
    '今日はボブ', '今日のコーデはこちら👗', 'みんな、ツインテールにしたよ', 'さっき前髪切った✂️', '今朝前髪切った', '新しい靴履いてる', 'ドレス着ました👗', 'コート着てきた',
    'おはよう！今日はポニーテール', 'ライブ楽しみ！今日はツインテール'].map(t => named(t)),
    ['17:30 黒のワンピース', '17:30 白いセーター', '17:30 もこもこパジャマ', '17:30 ニットワンピース', '17:30 ロングスカート履いてる', '17:30 サンタコーデにしました🎅',
      '17:30 冬コーデ', '17:30 双子コーデしました', '17:30 ボブ', '17:30 コーデはこちら👗', '17:30 ツインテールにしたよ', '17:30 前髪切った✂️', '17:30 前髪切った',
      '17:30 新しい靴履いてる', '17:30 ドレス着ました👗', '17:30 コート着てきた', '17:30 おはよう！ポニーテール', '17:30 ツインテール']);
  /* None: wished, asked, not, was, another day, a habit, said to the reader, said of it or of somebody, a tag alone, a word that says
     nothing alone (髪, 前髪, 靴, ストレート), a word in katakana that only ends as one (ユニット, アドレス, テニスコート, スーパーマーケット). */
  for (const t of ['ポニーテールにしたい', 'ポニーテール似合う？', 'ワンピース着てない', 'ツインテールでした', '昨日ポニーテールだった', '明日はツインテール', '明日はツインテールにする',
    'いつもポニーテール', '毎日ジーンズ', 'ツインテールにしてね', 'みんなもポニーテールにしよう', 'ポニーテール好き', 'ポニーテールの子', '妹がツインテール', 'ワンピース買った',
    'パジャマパーティー', 'ワンピース最新話', '#今日のコーデ', '髪', '前髪', '靴', 'ストレート', 'ユニット', 'アドレス', 'テニスコート', 'スーパーマーケット', 'ボブにしようかな'])
    assert.deepEqual(extractEvents(t, at('17:30')), [], t);
});

test('a post of faces alone is a plan named by them, at the minute of the post', () => {
  /* The owner asked for it (2026-12-03), with a post 「(ˆ.  ̫ . ˆ)」: 「顔文字だけでも予定にいれて」. */
  const alone = [['(ˆ.  ̫ . ˆ)', '(ˆ.  ̫ . ˆ)'], ['꒰՞ ܸ. .ܸ՞꒱', '꒰՞ ܸ. .ܸ՞꒱'], ['꒰ ᐢ. ̫ .ᐢ ꒱', '꒰ ᐢ. ̫ .ᐢ ꒱'], ['( ˶ˆ꒳ˆ˵ )', '( ˶ˆ꒳ˆ˵ )'], ['( ›⩊‹ )', '( ›⩊‹ )'], ['(ᵕᴗᵕ)', '(ᵕᴗᵕ)'],
    ['(^^)', '(^^)'], ['^^', '^^'], ['m(_ _)m', 'm(_ _)m'], ['(^^)♡', '(^^)'], ['(*´ω`*)🍙', '(*´ω`*)🍙'], ['(^^)(^^)(T_T)😋✨', '(^^)(T_T)😋'], ['(^^) https://t.co/abc', '(^^)']];
  assert.deepEqual(alone.map(([t]) => plans(t, '17:38')), alone.map(([, name]) => [['12-02', '17:38', name, 'guess']]));
  /* An hour long. */
  const [e] = extractEvents('(ˆ.  ̫ . ˆ)', at('17:38'));
  assert.deepEqual([over({ ...e, acts: [] }, Date.parse('2026-12-02T18:37:00+09:00')), over({ ...e, acts: [] }, Date.parse('2026-12-02T18:38:00+09:00'))], [false, true]);
  /* The faces seen on real posts go on a name too. */
  assert.deepEqual(plans('おやすみ💤💤いつもありがとう꒰՞ ܸ. .ܸ՞꒱꒰՞ ܸ. .ܸ՞꒱', '00:25'), [['12-02', '00:25', 'おやすみ いつもありがとう💤꒰՞ ܸ. .ܸ՞꒱', 'guess']]);
  /* Not: a word, a letter or a number beside the face, a question, emoji with no face, brackets that are no face. */
  for (const t of ['(^^)w', '(^^)おいしい', '(^^)?', '#tag (^^)', '(^^)2', '🍜', '😭😭', '(笑)', '(土)', '(テスト9)', '(OPEN 18:00)', '(VIP)', '(※)', '( )', '꒰ ꒱', '꒰あ꒱', '(ᴗ)', 'T ^ T'])
    assert.deepEqual(extractEvents(t, at('17:38')), [], t);
});

test('a plan carries the emoji of its post after its name: each once, three at most', () => {
  /* The owner asked for it (2026-12-03): 「絵文字付きの投稿はその絵文字を題目にもつけて。長くならない程度に、最大3個まで」. */
  assert.deepEqual([plans('うどん🍜', '12:00'), plans('🍣寿司', '19:00'), plans('うどん🍜🍜🍜✨😋🔥', '12:01')],
    [[['12-02', '12:00', 'うどん🍜', 'guess']], [['12-02', '19:00', '寿司🍣', 'guess']], [['12-02', '12:01', 'うどん🍜✨😋', 'guess']]]);
  /* As they were written (☀️, 🙂‍↕️, 👍🏻, 🇯🇵); a ！ or a ？ drawn large is none, nor ♡ and the like. */
  const one = (t, hm = '09:00') => plans(t, hm).map(p => p[2]).join();
  assert.deepEqual(['おはよう☀️', 'おはよう🙂‍↕️', 'うどん👍🏻🇯🇵', 'おはよう‼️', 'おはよう❕☀️', 'おはよう♡', 'おやすみなさい✩.ᐟ˖⁺‧₊˚☪︎', 'おはよう⭐️⭐'].map(t => one(t)),
    ['おはよう☀️', 'おはよう🙂‍↕️', 'うどん👍🏻🇯🇵', 'おはよう', 'おはよう☀️', 'おはよう♡', 'おやすみなさい✩.ᐟ˖⁺‧₊˚☪︎', 'おはよう⭐️']);   // (♡ and ✩.ᐟ˖⁺‧₊˚☪︎ are letters: a greeting's name has them as written, since 2026-12-04)
  /* A post that tells several: each plan the emoji of its own line. A greeting and a plan as one: the post's. */
  assert.deepEqual(plans('18時 美容院💇\n20時 ごはん🍚', '12:00').map(p => p[2]), ['美容院💇', 'ごはん🍚']);
  assert.deepEqual(plans('おはよう☀️\n19時から歌枠🎤', '09:00').map(p => p[2]), ['歌枠🎤', 'おはよう☀️']);
  assert.deepEqual(one('おはよう☀️レッスン行ってくる💪'), 'おはよう レッスン☀️💪');
  /* A shop's food first, then the others. */
  assert.deepEqual(one('スタバなう😊😊🥰✨☕', '15:00'), 'スタバ☕😊🥰');
  /* The faces drawn in marks go with them (the owner, 2026-12-03: 「顔文字も入るようにして」), among the three, and end a sentence as an emoji does. */
  assert.deepEqual(['レッスン行ってくる(*´ω`*)', 'うどん(^^)🍜', 'おやすみなさい(´-ω-`)', 'うどん(^^)(^^)(T_T)😋🍜', '寝る m(_ _)m', 'ありがとう^^ リプ返します', 'マックなう(๑•̀ㅂ•́)و✧🍔', '＼(^o^)／うどん', 'ヽ(*´∀｀)ノランチ'].map(t => one(t, '12:00')),
    ['レッスン(*´ω`*)', 'うどん(^^)🍜', 'おやすみなさい(´-ω-`)', 'うどん(^^)(T_T)😋', '寝るm(_ _)m', 'リプ返^^', 'マック🍔(๑•̀ㅂ•́)و✧', 'うどん＼(^o^)／', 'ランチヽ(*´∀｀)ノ']);
  assert.deepEqual(one('おはよう(^^)レッスン行ってくる'), 'おはよう レッスン(^^)');
  /* Brackets with kanji, kana or a word in them are no face: (笑), (テスト9), (VIP), (※). */
  assert.deepEqual(['うどん(笑)', 'ラーメン（テスト8）', 'うどん(VIP)', 'うどん(※)'].map(t => one(t, '12:00')), ['うどん', 'ラーメン', 'うどん', 'うどん']);
  /* An announcement's name carries none. */
  assert.deepEqual(extractEvents('ワンマンライブ開催🎉\n12/20(土) 渋谷 OPEN 18:00 START 18:30 🎫', at('12:00')).map(e => e.title), ['ワンマンライブ開催']);
});

test('a shop of food or drink, named, is a plan under its name with the food drawn in the post', () => {
  /* The owner asked for it (2026-12-03), with 「マックうまあああ…‼️🤩🍔⭐️」: 「マック、マクド、ミスド、スタバ、ドトール、サンマルク、
     鎌倉パスタ、星乃珈琲店、なども予定に入れて。…マック🍔など絵文字も入れて題目つけて」. (A letter written over and over counts once
     where a post of many words is told: the 'あ' of that post.) */
  const big = 'マックうま' + 'あ'.repeat(140) + '‼️‼️‼️‼️‼️‼️‼️‼️' + '🤩'.repeat(17) + '🍔'.repeat(12) + '⭐️'.repeat(9);
  assert.deepEqual(plans(big, '13:38'), [['12-02', '13:38', 'マック🍔🤩⭐️', 'guess']]);
  const named = (t, hm = '15:00') => plans(t, hm).map(p => p[1] + ' ' + p[2]).join();
  assert.deepEqual([['マック', '12:00'], ['マクドなう', '12:00'], ['ミスド行ってくる🍩'], ['スタバ☕'], ['ドトールで作業中', '10:00'], ['サンマルクきた'], ['鎌倉パスタ美味しい🍝', '12:30'], ['星乃珈琲店', '14:00'], ['お昼はマック🍔🍟', '10:00'], ['今からコメダ']].map(([t, hm]) => named(t, hm)),
    ['12:00 マック', '12:00 マクド', '15:00 ミスド🍩', '15:00 スタバ☕', '10:00 ドトール', '15:00 サンマルク', '12:30 鎌倉パスタ🍝', '14:00 星乃珈琲店', '12:00 マック🍔🍟', '15:00 コメダ']);
  /* With a greeting, one plan. */
  assert.deepEqual(plans('おはよう！スタバ寄ってく☕', '08:00'), [['12-02', '08:00', 'おはよう！スタバ☕', 'guess']]);
  /* Over, wished, asked, of another day, said of it, or only beginning as a shop's name: none. */
  for (const t of ['マック美味しかった', 'スタバ行きたい', 'マック行ってきた', 'マック？', '今度スタバ行こう', '昨日マック', 'マック好き', 'マックのポテト値上がり', 'スタバの新作出るらしい', 'マックス', 'モスクワ', 'ビッグマック', '31'])
    assert.deepEqual(extractEvents(t, at('15:00')), [], t);
});

test('what is eaten one after another, or at a shop, is a plan named as written', () => {
  /* The owner asked for it (2026-12-09), with a post 「ロウリーズプライムリブの後、ケンタッキーで鶏肉」: 「これも食べる予定になる。
     イベントになるようにして。クリスマスシーズンは、ケンタッキーやステーキなど増える」. (These posts are made up.) */
  assert.deepEqual(plans('ロウリーズプライムリブの後、ケンタッキーで鶏肉🍗🎄', '18:12'), [['12-02', '18:12', 'ロウリーズプライムリブの後、ケンタッキーで鶏肉🍗🎄', 'guess']]);
  const named = (t, hm = '18:00') => plans(t, hm).map(p => p[1] + ' ' + p[2]).join();
  assert.deepEqual(['ケンタッキーで鶏肉', 'スタバでコーヒー☕', '焼肉の後、ケーキ', 'ステーキからのケーキ', 'マックの後にスタバ', 'ケンタッキーでフライドチキン食べる', 'ロウリーズの後、ケンタッキーで鶏肉食べに行く'].map(t => named(t)),
    ['18:00 ケンタッキーで鶏肉', '18:00 スタバでコーヒー☕', '18:00 焼肉の後、ケーキ', '18:00 ステーキからのケーキ', '18:00 マックの後にスタバ', '18:00 ケンタッキーでフライドチキン食べる', '18:00 ロウリーズの後、ケンタッキーで鶏肉食べに行く']);
  /* Another day's has no time, as any plan's; with a greeting, one plan. */
  assert.deepEqual(plans('明日はケンタッキーで鶏肉', '18:00'), [['12-03', '', 'ケンタッキーで鶏肉', 'plan']]);
  assert.deepEqual(plans('おはよう！ケンタッキーで鶏肉🍗', '08:00').map(p => p[2]), ['おはよう！ケンタッキーで鶏肉🍗']);
  /* What is eaten at Christmas, and the steak houses, alone: a food, and a shop, as before. */
  assert.deepEqual(['プライムリブ', '鶏肉', 'ローストチキン', 'ターキー', 'サーロインステーキ', 'ブッシュドノエル', 'シュトーレン', '夜はステーキ', 'KFC', 'ケンタッキーフライドチキン', 'いきなりステーキ', 'ロウリーズプライムリブ', 'ロウリーズ行ってくる'].map(t => named(t)),
    ['18:00 プライムリブ', '18:00 鶏肉', '18:00 ローストチキン', '18:00 ターキー', '18:00 サーロインステーキ', '18:00 ブッシュドノエル', '18:00 シュトーレン', '19:00 夜はステーキ', '18:00 KFC', '18:00 ケンタッキーフライドチキン', '18:00 いきなりステーキ', '18:00 ロウリーズプライムリブ', '18:00 ロウリーズ']);
  /* A shop with anything else is the shop, as before. */
  assert.deepEqual(named('ドトールで作業中'), '18:00 ドトール');
  /* Eaten, wished, asked, of another day, said of it, or after something that is not eaten: none. */
  for (const t of ['ケンタッキーで鶏肉。美味しかった', 'ケンタッキーで鶏肉食べた', 'ケンタッキーで鶏肉食べたい', 'ケンタッキーで鶏肉？', '昨日ケンタッキーで鶏肉', '今度ケンタッキーで鶏肉', 'ケンタッキーで鶏肉買った', 'ケンタッキーの鶏肉美味しい', 'ステーキの後', '仕事の後、ステーキ', '筋肉', 'お肉食べたい'])
    assert.deepEqual(extractEvents(t, at('18:00')), [], t);
});

test('赤から, a shop\'s food alone, and the fillings of a rice ball as a cartoon\'s watchwords: 「みんな、そろそろツナマヨでいくよ」', () => {
  /* (the owner asked for it, 2026-12-12, with a real post: 「これは予定ではないが、一風堂の赤からなど、イベントに入るようにして。
     呪術廻戦の合言葉で、おにぎりの具を言うけど、それを意識して、「みんな、そろそろツナマヨでいくよ」とか言う発言もイベントに入れるようにして」) */
  const named = (t, hm = '12:22') => plans(t, hm).map(p => p[1] + ' ' + p[2]).join();
  /* The owner's words: the choice made, as うどんにする, the ones it is said to at its head no part of the name, and what is said
     after it part of it, as written (the owner, the same day, with a post 「そろそろ、ツナマヨで行くぞ」: 「題目は、ツナマヨで行くぞ と、
     ぞまでつけて。中途半端に切らないように」; ツナマヨ before). */
  assert.deepEqual(plans('そろそろ、ツナマヨで行くぞ', '12:25'), [['12-02', '12:25', 'ツナマヨで行くぞ', 'guess']]);
  assert.deepEqual(plans('みんな、そろそろツナマヨでいくよ', '12:22'), [['12-02', '12:22', 'ツナマヨでいくよ', 'guess']]);
  assert.deepEqual(['みんなそろそろツナマヨでいくよ', 'そろそろツナマヨでいくよ🍙', 'ツナマヨでいく', 'ツナマヨで行こう', 'ツナマヨで行こうかな', 'ツナマヨにするよ', '皆さん、今日はしゃけでいきます', 'ツナマヨで行くぞー！'].map(t => named(t)),
    ['12:22 ツナマヨでいくよ', '12:22 ツナマヨでいくよ🍙', '12:22 ツナマヨでいく', '12:22 ツナマヨで行こう', '12:22 ツナマヨで行こうかな', '12:22 ツナマヨにするよ', '12:22 しゃけでいきます', '12:22 ツナマヨで行くぞー']);
  /* (a word that is no food is a plan of doing, named as written too: ツママヨで行くぞ; and so is every plan of doing: ラーメン食べるぞ,
     散歩行ってくるね; what only says it is, うどんです, is no part of the name) */
  assert.deepEqual(['そろそろ、ツママヨで行くぞ', 'ラーメン食べるぞ', '散歩行ってくるね', 'カラオケ行くよー', 'ケンタッキーで鶏肉食べるぞ', 'おはよう！ラーメン食べるぞ', 'うどんです', 'ケンタッキーで鶏肉だな', '散歩する予定だよ'].map(t => named(t)),
    ['12:22 ツママヨで行くぞ', '12:22 ラーメン食べるぞ', '12:22 散歩行ってくるね', '12:22 カラオケ行くよー', '12:22 ケンタッキーで鶏肉食べるぞ', '12:22 おはよう！ラーメン食べるぞ', '12:22 うどん', '12:22 ケンタッキーで鶏肉', '12:22 散歩']);
  /* The fillings, alone or one after another, and a rice ball of them. */
  assert.deepEqual(['しゃけ', 'おかか', 'ツナマヨ', 'こんぶ', 'すじこ', '明太子', 'いくら', '高菜', 'ツナ', '昆布', 'しゃけ、おかか、ツナマヨ', 'ツナマヨおにぎり🍙'].map(t => named(t)),
    ['12:22 しゃけ', '12:22 おかか', '12:22 ツナマヨ', '12:22 こんぶ', '12:22 すじこ', '12:22 明太子', '12:22 いくら', '12:22 高菜', '12:22 ツナ', '12:22 昆布', '12:22 しゃけ、おかか、ツナマヨ', '12:22 ツナマヨおにぎり🍙']);
  /* 赤から: the shop, and its pot; a shop's food alone, named as written, with the food drawn in the post. */
  assert.deepEqual(['赤から', '赤から鍋', '赤からなう', '今日は赤から', '一風堂の赤から', '一風堂の赤丸新味', 'からか麺', 'ケンタッキーの鶏肉🍗', 'みんな、一風堂の赤からでいくよ', '赤から🌶️'].map(t => named(t)),
    ['12:22 赤から', '12:22 赤から鍋', '12:22 赤から', '12:22 赤から', '12:22 一風堂の赤から', '12:22 一風堂の赤丸新味', '12:22 からか麺', '12:22 ケンタッキーの鶏肉🍗', '12:22 一風堂の赤からでいくよ', '12:22 赤から🌶️']);
  /* (a food drawn with the mark that makes it a picture is taken once, as drawn: 赤から🌶️ was 赤から🌶🌶️) */
  assert.deepEqual(named('マック🌶️'), '12:22 マック🌶️');
  /* What is over, wished, asked, of another day or said of it; red that is a colour; going by train: none. The post the
     owner showed with the words is none, as the owner said (「これは予定ではない」). */
  for (const t of ['昨日久しぶりに赤からを食べて幸せ感じた\nまたすぐにでも食べたいです', '赤から食べたい', '赤から？', '明日は赤から行きたい', '赤から美味しかった',
    '一風堂の赤から美味しい', 'マックのポテト値上がり', 'スタバの新作', 'いくら？', 'ツナマヨでいくよ。美味しかった', 'ツナマヨ好き', '赤から青に変わった', '信号が赤から青',
    '真っ赤から', '電車でいくよ', 'みんな、ありがとう', 'みんなの赤から', 'みんな、ツナマヨ食べてね'])
    assert.deepEqual(extractEvents(t, at('12:22')), [], t);
  /* Of another day, that day, with no time. */
  assert.deepEqual(plans('明日はツナマヨでいく', '12:22'), [['12-03', '', 'ツナマヨでいく', 'plan']]);
});

test('who it is eaten with, and 麻辣湯: 「ねるちまと麻辣湯꒰ᐡ⸝⸝ᴗ ̫ ᴗ⸝⸝ᐡ꒱」', () => {
  /* (the owner asked for it, 2026-12-12, with a real post: 「これも、予定に入るようにして。麻辣湯ブームきてるから、麻辣湯はヒットするように」) */
  const named = (t, hm = '14:05') => plans(t, hm).map(p => p[1] + ' ' + p[2]).join();
  /* The owner's words, written for the test as the post was: named as written, with its face, at the minute of the post.
     (Its face has ɞ, a Latin letter, with three marks drawn over it: the face was none, and so was the post, until the owner
     said, the same day, 「入ってない。確認して修正して」.) */
  assert.deepEqual(plans('ねるちまと麻辣湯꒰ᐡ⸝ɞ̴̶̷ ·̮ ɞ̴̶̷⸝ᐡ꒱', '13:34'), [['12-02', '13:34', 'ねるちまと麻辣湯꒰ᐡ⸝ɞ̴̶̷ ·̮ ɞ̴̶̷⸝ᐡ꒱', 'guess']]);
  assert.deepEqual(plans('ねるちまと麻辣湯꒰ᐡ⸝⸝ᴗ ̫ ᴗ⸝⸝ᐡ꒱', '14:05'), [['12-02', '14:05', 'ねるちまと麻辣湯꒰ᐡ⸝⸝ᴗ ̫ ᴗ⸝⸝ᐡ꒱', 'guess']]);
  /* (so are the faces with ʚ ɞ, ʘ, ᵔ for eyes or wings, alone and after a food; a Latin word in brackets is still none) */
  assert.deepEqual(['꒰ᐡ⸝ɞ̴̶̷ ·̮ ɞ̴̶̷⸝ᐡ꒱', 'ʚ(｡˃ ᵕ ˂ )ɞ', 'うどん(ʘᴗʘ)', 'ラーメン(ᵔᴥᵔ)', 'ラーメン(abc)'].map(t => named(t)),
    ['14:05 ꒰ᐡ⸝ɞ̴̶̷ ·̮ ɞ̴̶̷⸝ᐡ꒱', '14:05 ʚ(｡˃ ᵕ ˂ )ɞ', '14:05 うどん(ʘᴗʘ)', '14:05 ラーメン(ᵔᴥᵔ)', '14:05 ラーメン']);
  /* 麻辣湯, as it is written, alone; and its shops, as they write themselves in full. */
  assert.deepEqual(['麻辣湯', 'マーラータン🍲', 'まーらーたん', '麻辣烫', '激辛麻辣湯', '麻辣香鍋', '七宝麻辣湯なう', '楊國福麻辣湯', '張亮麻辣湯行ってくる'].map(t => named(t)),
    ['14:05 麻辣湯', '14:05 マーラータン🍲', '14:05 まーらーたん', '14:05 麻辣烫', '14:05 激辛麻辣湯', '14:05 麻辣香鍋', '14:05 七宝麻辣湯', '14:05 楊國福麻辣湯', '14:05 張亮麻辣湯']);
  /* Who it is eaten with: a name or a word for somebody, several, with 一緒に; with a shop too, and a shop's food. Two foods
     are two foods, as before; a greeting and the day before it as for any food; another day has no time. */
  assert.deepEqual(['友達と麻辣湯', 'ママとさやちゃんと一緒にラーメン', 'ねるちま、さやとラーメン🍜', 'さとみと麻辣湯', 'ももとマーラータン(^^)', '友達とスタバ☕', '推しと一風堂の赤から',
    'ねるちまと七宝麻辣湯', 'ラーメンと餃子', 'おはよう！ねるちまと麻辣湯', '今日はねるちまと麻辣湯', 'みんな、そろそろねるちまと麻辣湯でいくよ', 'ねるちまと麻辣湯食べる'].map(t => named(t)),
    ['14:05 友達と麻辣湯', '14:05 ママとさやちゃんと一緒にラーメン', '14:05 ねるちま、さやとラーメン🍜', '14:05 さとみと麻辣湯', '14:05 ももとマーラータン(^^)', '14:05 友達とスタバ☕', '14:05 推しと一風堂の赤から',
      '14:05 ねるちまと七宝麻辣湯', '14:05 ラーメンと餃子', '14:05 おはよう！ねるちまと麻辣湯', '14:05 ねるちまと麻辣湯', '14:05 ねるちまと麻辣湯でいくよ', '14:05 ねるちまと麻辣湯食べる']);
  assert.deepEqual(plans('夜はねるちまと麻辣湯', '10:00'), [['12-02', '19:00', '夜はねるちまと麻辣湯', 'guess']]);
  assert.deepEqual(plans('明日はねるちまと麻辣湯', '14:05'), [['12-03', '', 'ねるちまと麻辣湯', 'plan']]);
  /* A word before と that says how, when or what follows, or a condition, a question, another day, a habit; what is over,
     wished, asked; and a post that names an event with no word of now: none. */
  for (const t of ['ちょっと麻辣湯', 'ずっと麻辣湯', 'もっと麻辣湯', 'きっと麻辣湯', 'あと麻辣湯', 'それと麻辣湯', 'なんと麻辣湯', 'ちゃんと麻辣湯', 'ゆっくりと麻辣湯',
    'もぐもぐと麻辣湯', 'すると麻辣湯', '家に帰ると麻辣湯', '寒いと麻辣湯', '雨だと麻辣湯', '食べると麻辣湯', '仕事の後、ねるちまと麻辣湯', '今日と明日は麻辣湯', '誰と麻辣湯',
    '暇ならねるちまと麻辣湯', '昨日はねるちまと麻辣湯', '昨日ねるちまと麻辣湯', '今度ねるちまと麻辣湯', 'いつもねるちまと麻辣湯', 'ねるちまと麻辣湯食べた', 'ねるちまと麻辣湯美味しかった',
    'ねるちまと麻辣湯食べたい', 'ねるちまと麻辣湯？', 'ねるちまとの麻辣湯', '麻辣湯好き', '麻辣湯ブーム', 'ライブ終わりにねるちまと麻辣湯'])
    assert.deepEqual(extractEvents(t, at('14:05')), [], t);
});

test('a stream written in hiragana, and a live stream of TikTok\'s: 「TikTokはいしんにしまつ」, 「てぃっくとっくらいぶしてます」', () => {
  /* (the owner asked for it, 2026-12-12, with two real posts: 「これも予定に入るようにして」) */
  const named = (t, hm = '14:57') => plans(t, hm).map(p => p[1] + ' ' + p[2]).join();
  /* The owner's words, written for the test as the posts were: a stream chosen, three minutes after the post; a stream
     going on, at the minute of the post. Each is named up to the streaming word, as written. */
  assert.deepEqual(plans('TikTokはいしんにしまつ', '14:57'), [['12-02', '15:00', 'TikTokはいしん', 'guess']]);
  assert.deepEqual(plans('てぃっくとっくらいぶしてます', '19:06'), [['12-02', '19:06', 'てぃっくとっくらいぶ', 'guess']]);
  /* はいしん is 配信, also at the head of a sentence (はい was taken for "yes"); a stream chosen (配信にします), said in baby
     talk (しまつ), or said to be going on (配信してます, TikTokライブ中); TikTokライブ as it is written. */
  assert.deepEqual(['はいしんします', '今からはいしん！', '今日ははいしんします', 'ちょっとだけはいしんしよかな', '配信にします', '配信しまーす',
    'はいしんしてます', '配信してるよ', 'TikTokライブします', 'TikTok LIVEやります', 'TikTokらいぶ中', 'ティックトックライブ中'].map(t => named(t)),
    ['15:00 はいしん', '14:57 はいしん', '15:00 はいしん', '15:00 ちょっとだけはいしん', '15:00 配信', '15:00 配信',
      '14:57 はいしん', '14:57 配信', '15:00 TikTokライブ', '15:00 TikTok LIVE', '14:57 TikTokらいぶ', '14:57 ティックトックライブ']);
  /* A time written, or another day, is as for 配信; はい that is "yes" is let go as before. */
  assert.deepEqual(named('21時からはいしんします'), '21:00 はいしんします');
  assert.deepEqual(plans('明日はいしんします', '14:57'), [['12-03', '', 'はいしんします', 'plan']]);
  assert.deepEqual(['はい、配信します', 'はい、ラーメン食べる'].map(t => named(t)), ['15:00 配信', '14:57 ラーメン食べる']);
  /* None: はいしん alone (as 配信 alone), a word that only begins so (はいしんどい: はい、しんどい), TikTok alone, what is over,
     wished, asked, a habit, said of somebody, or thanked for. */
  for (const t of ['はいしん', 'はいしんどい', 'はいしんぱいです', 'TikTokします', 'TikTokライブ見に来てね',
    'はいしんした', 'はいしんしたい', 'はいしんする？', '配信してますか？', '毎日はいしんしてます', 'いつも配信してる', '昨日配信してた',
    'TikTokライブしてました', 'TikTokライブしてた', 'TikTokライブしてる人', 'TikTokライブありがとう'])
    assert.deepEqual(extractEvents(t, at('14:57')), [], t);
});

test('a long sentence is named by its last part, and attending by what is attended: 「G20マイアミ・サミットに出席してまいります」', () => {
  /* (the owner, 2026-12-13, with two real posts: 「コンパクトに題目に入るように これなら マイアミへと向かいます。 くらいでいい」, and 「この内容も
     予定に入るようにして G20マイアミ・サミット くらいで土地名と出席内容がわかるところ切り出すだけでいい」) */
  const named = (t, hm = '18:10') => plans(t, hm).map(p => p[1] + ' ' + p[2]).join();
  /* Written for the test as the posts were. A sentence longer than thirty letters is named by its last part, after a comma, when
     that says what is done or where to; at the minute of the post, as before. */
  assert.deepEqual(plans('国際会議に出席するため、代表団は、雨の降る羽田空港を発ち、パリへと向かいます。', '18:10'), [['12-02', '18:10', 'パリへと向かいます', 'guess']]);
  assert.equal(named('朝からずっと準備していた資料をやっと全部まとめ終わったので、今日は、カフェでゆっくり本読む'), '');
  assert.equal(named('朝からずっと準備していた資料をやっと全部まとめ終わって、カフェでゆっくり本読む'), '18:10 カフェでゆっくり本読む');
  /* The last part that says no more than the verb is no name: the parts before it go with it while they are short, else the
     whole sentence, as before. A short sentence is named whole, as before. */
  assert.equal(named('駅前の新しくできたパン屋さんで限定のクロワッサンを買って、食べる'), '18:10 駅前の新しくできたパン屋さんで限定のクロワッサンを買って、食べる');
  assert.equal(named('駅前で友達と待ち合わせて、ラーメン食べに行く'), '18:10 駅前で友達と待ち合わせて、ラーメン食べに行く');
  /* Attending: named by what is attended, a place visited on the way left out. */
  assert.deepEqual(plans('これより、フランスを訪問し、サンプル国際会議に出席してまいります。', '19:22'), [['12-02', '19:22', 'サンプル国際会議', 'guess']]);
  assert.deepEqual(['首脳会談に出席します', '友人の結婚式に出席してきます🎉', '式典に出席いたします', '総会に出席する予定です'].map(t => named(t)),
    ['18:10 首脳会談', '18:10 友人の結婚式🎉', '18:10 式典', '18:10 総会']);
  assert.deepEqual(plans('明日、首脳会談に出席します', '18:10'), [['12-03', '', '首脳会談', 'plan']]);
  for (const t of ['式典に出席した', '会議に出席しました', '会議に出席したい', '会議に出席しない', '会議に出席する？', 'ぜひご出席ください',
    '暇なら会議に出席する', '昨日の会議に出席します', 'サミットに出席するため、羽田を発ちます'])
    assert.deepEqual(extractEvents(t, at('18:10')), [], t);
  /* A post of many words: only its first sentence, when it begins with setting out now (これより, これから, 今から). */
  const long = '\n\n今回の会議は、\n・経済、\n・環境、\n・技術\nの3つが主なテーマです。\n\n各国が責任を共有し、国際社会が直面する課題の解決に取り組むことの大切さを強調し、'
    + 'こちらの立場と取組をしっかりと伝えます。\n\nその上で、協力の方向性を確かめます。\n\n首脳会談も予定しています。\n\n協力を強める機会にしてまいります。';
  assert.deepEqual(plans('これより、フランスを訪問し、サンプル国際会議に出席してまいります。' + long, '19:22'), [['12-02', '19:22', 'サンプル国際会議', 'guess']]);
  assert.deepEqual(plans('これから首脳会談に出席します🇫🇷' + long + '🎉', '19:22'), [['12-02', '19:22', '首脳会談🇫🇷', 'guess']]);
  for (const t of ['サンプル国際会議に出席してまいります。' + long, '本日、サンプル国際会議に出席しました。' + long, 'これからも、サンプル国際会議に出席してまいります。' + long])
    assert.deepEqual(extractEvents(t, at('19:22')), [], t);
});

test('the morning post of @reply_news123 lasts until midnight; nothing else does', () => {
  /* (the owner asked for it, 2026-12-04: the account posts it every morning at six, and a reader who opens
     the page for the first time is to see it all day) */
  const morning = '2026-12-03T21:00:00.000Z', NOW = Date.parse(morning) + 60e3;
  const post = (id, text) => ({ id, at: morning, text, urls: [], sensitive: false, pics: [] });
  const found = (h, text) => announcements([post('700', text)], h, NOW).map(it => [it.found.title, it.found.start, it.found.end || '']);
  assert.deepEqual(found('reply_news123', 'おはよう！かわいい！☀️'), [['おはよう！かわいい！☀️', '06:00', '00:00']]);
  assert.deepEqual(found('Reply_News123', 'おはよう!かわいい!☀️').map(x => x[2]), ['00:00']);
  /* Another post of the account, and the same words of another account, are an hour long. */
  assert.deepEqual(found('reply_news123', 'おはよう☀️'), [['おはよう☀️', '06:00', '']]);
  assert.deepEqual(found('reply_news123', '2026年12月4日（金）\n早朝ニュース速報'), []);
  assert.deepEqual(found('sample_idol', 'おはよう！かわいい！☀️'), [['おはよう！かわいい！☀️', '06:00', '']]);
  /* Its end is 00:00, the midnight after (a time field holds it, and it can be changed: the owner, the same day),
     said as 24:00. On the screens it is still to come at 23:59, and over at midnight; a calendar gets it from six
     to midnight. */
  const merged = (edits = {}) => mergeAll([announcements([post('700', 'おはよう！かわいい！☀️')], 'reply_news123', NOW)], '2026-12-04', edits, null);
  const [e] = merged();
  assert.deepEqual([e.date, e.start, e.end, e.guess], ['2026-12-04', '06:00', '00:00', true]);
  assert.equal(describe(e, h => '@' + h, '').split('\n').find(l => /終了/.test(l)), '06:00 ／ 終了 24:00');
  assert.deepEqual([endShown('00:00'), endShown('21:00'), endShown('')], ['24:00', '21:00', '']);
  assert.equal(over(e, Date.parse('2026-12-04T14:59:00Z')), false);
  assert.equal(over(e, Date.parse('2026-12-04T15:00:00Z')), true);
  /* An end time written by the reader wins. */
  assert.equal(merged({ '700:2026-12-04': { end: '09:00', at: 1 } })[0].end, '09:00');
});

test("@reply_news123's news: 「〇〇ニュース速報」 in the first line is one plan named 〇〇, its memo that line alone", () => {
  /* (the owner asked for it, 2026-12-17, with a post of the account's: 「タイトルに〇〇ニュース速報と書くので、イベント予定の題目は○○と
     書くだけでいい 添付の場合は、おはようだけでいい。メモには、おはようニュース速報だけにして。」; posts written for the test) */
  const NOW = Date.parse('2026-12-17T04:10:00Z');
  const post = (id, at, text, more = {}) => ({ id, h: 'reply_news123', at, text, urls: [], sensitive: false, pics: [], ...more });
  const hello = post('801', '2026-12-17T03:58:01.000Z', 'おはようニュース速報\n@sample_idol さんから、うさぎさん🐰といっしょに元気な「おはようございます」が届きました☀️ みなさんも今日一日、笑顔でいきましょう！ x.com/sample_idol/status/1');
  const told = (posts, h = 'reply_news123') => announcements(posts, h, NOW).map(it => [it.found.date, it.found.start, it.found.title, !!it.found.plan, !!it.found.guess, it.found.end || '', it.src.text]);
  assert.deepEqual(told([hello]), [['2026-12-17', '12:58', 'おはよう', true, false, '', 'おはようニュース速報']]);
  /* The name as written, marks and emoji too, with no emoji of the post after it; one event a post; a video's post too
     (its video is not read: FIRST_CUT is empty). */
  const many = [post('802', '2026-12-17T03:54:07.000Z', '繋がる瞬間初めて見た‼️‼️‼️ニュース速報\n@sample_b さんが「電車の連結？？」と興奮ぎみに報告🚃'),
    post('803', '2026-12-17T03:53:56.000Z', 'こたつで食べるアイス ニュース速報\nお昼のコール🍨 明日も19時から配信します'),
    post('804', '2026-12-17T04:00:01.000Z', 'まーらーたんニュース速報', { cut: 'https://pbs.twimg.com/amplify_video_thumb/804/img/Sample.jpg' })];
  assert.deepEqual(told(many).map(x => [x[1], x[2], x[6]]), [['12:53', 'こたつで食べるアイス', 'こたつで食べるアイス ニュース速報'], ['12:54', '繋がる瞬間初めて見た‼️‼️‼️', '繋がる瞬間初めて見た‼️‼️‼️ニュース速報'], ['13:00', 'まーらーたん', 'まーらーたんニュース速報']]);
  /* A line of 「ニュース速報」 alone under the day (its videos of the days before) tells nothing; the morning post is as before. */
  assert.deepEqual(told([post('805', '2026-12-16T22:00:00.000Z', '2026年12月17日（木）\nニュース速報', { cut: 'https://pbs.twimg.com/amplify_video_thumb/805/img/Sample.jpg' }), post('806', '2026-12-17T03:00:00.000Z', 'ニュース速報')]), []);
  assert.deepEqual(told([post('807', '2026-12-16T21:06:42.000Z', 'おはよう！かわいい！☀️')]).map(x => [x[1], x[2], x[5]]), [['06:06', 'おはよう！かわいい！☀️', '00:00']]);
  /* As events: each news post its own, two of the same name too; the memo is the first line alone; an hour long. */
  const again = post('808', '2026-12-17T00:30:00.000Z', 'おはようニュース速報\n@sample_c さんの「おはよう」');
  const events = mergeAll([announcements([hello, again, ...many], 'reply_news123', NOW)], '2026-12-17', {}, null);
  assert.deepEqual(events.map(e => [e.start, e.title, memoOf(e)]), [['09:30', 'おはよう', 'おはようニュース速報'], ['12:53', 'こたつで食べるアイス', 'こたつで食べるアイス ニュース速報'],
    ['12:54', '繋がる瞬間初めて見た‼️‼️‼️', '繋がる瞬間初めて見た‼️‼️‼️ニュース速報'], ['12:58', 'おはよう', 'おはようニュース速報'], ['13:00', 'まーらーたん', 'まーらーたんニュース速報']]);
  assert.equal(new Set(events.map(e => e.id)).size, 5);
  assert.deepEqual([endTime(events[3]), describe(events[3], h => '@' + h, memoOf(events[3])).split('\n').find(l => /終了/.test(l))], ['13:58', '開始 12:58 ／ 終了 13:58']);
  /* No picture of such a post is read, and it tells no change of anything. */
  const flyer = post('809', '2026-12-17T03:40:00.000Z', 'ライブ中止ニュース速報\n12月20日のライブが延期に', { pics: [{ url: 'https://pbs.twimg.com/media/GabcDEF123?format=jpg&name=small', alt: '' }] });
  assert.deepEqual(picturePosts([flyer, hello], 'reply_news123', NOW).ask, []);
  assert.deepEqual(noticesOf([flyer]), []);
  assert.deepEqual(told([flyer]).map(x => x[2]), ['ライブ中止']);
  /* Another account's 「…ニュース速報」 is read as before. */
  assert.deepEqual(told([{ ...hello, h: 'sample_idol' }], 'sample_idol').map(x => x[2]), ['おはようニュース速報🐰☀️']);
});

test('small things', () => {
  assert.deepEqual(tagsOf('#サンプルフェス ＃アイドル #a'), ['サンプルフェス', 'アイドル']);
  assert.equal(tidy('１２／５（土）ＯＰＥＮ １８：００'), '12/5(土)OPEN 18:00');
  assert.equal(jstDay('2026-11-29T15:30:00Z'), '2026-11-30');
});

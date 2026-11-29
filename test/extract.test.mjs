/* The posts here are written for the test, in the way such announcements are usually written.
   The groups and events are not real. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { extractEvents, tagsOf, tidy, jstDay } from '../lib/extract.mjs';
import { prefOf, venueIn } from '../lib/places.mjs';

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
  assert.equal(e.title, 'さくら生誕祭 ~Happy Birthday~');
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
    'おはよう☀️ 今日もがんばろうね',
    '今日のお昼は18:00から食べました笑',
    '明日は雨みたい。傘わすれずにね☔',
    '新曲のMV、12/1(火) 20:00 公開です！お楽しみに',
    'チェキ帳 1/2 サイズが出ました',
    '明日 21:00〜 配信するよ〜',
  ]) assert.deepEqual(extractEvents(t, POSTED), [], t);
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
  assert.equal(f.title, 'ライブ');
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
    ['ライブ', true, '心斎橋VARON', '大阪府'],
    ['ライブ', true, '名古屋 今池GROW', '愛知県'],
    ['ワンマンライブ', false, 'Spotify O-WEST', '東京都'],
    ['ライブ', true, '札幌 SPiCE', '北海道'],
  ]);
});

test('"after the show" is not looking back', () => {
  const e = one('＼本日／\n「テストアイドルまつり」\n会場：新宿BLAZE\n出番 14:00〜14:25\nOPEN 11:30\n物販は終演後！');
  assert.deepEqual([e.date, e.title, e.venue, e.turn, e.open], ['2026-11-29', 'テストアイドルまつり', '新宿BLAZE', '14:00', '11:30']);
});

test('places', () => {
  assert.equal(prefOf('新横浜NEW SIDE BEACH!!'), '神奈川県');
  assert.equal(prefOf('心斎橋VARON'), '大阪府');
  assert.equal(prefOf('Zepp Fukuoka'), '福岡県');
  assert.equal(prefOf('どこかのライブハウス'), '');
  assert.equal(prefOf('光栄です'), '');
  assert.equal(venueIn('会場は新宿BLAZEです'), '新宿BLAZE');
  assert.equal(venueIn('日比谷野音でワンマン'), '日比谷野音');
});

test('small things', () => {
  assert.deepEqual(tagsOf('#サンプルフェス ＃アイドル #a'), ['サンプルフェス', 'アイドル']);
  assert.equal(tidy('１２／５（土）ＯＰＥＮ １８：００'), '12/5(土)OPEN 18:00');
  assert.equal(jstDay('2026-11-29T15:30:00Z'), '2026-11-30');
});

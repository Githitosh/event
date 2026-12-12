/* Days and times as Japanese, English and French write them, and the month as each calendar shows it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { writer, clock, monthGrid, addMonths, weekStartOf, weekOrder, regionOf, monthFlick, pageFlick } from '../lib/dates.mjs';

test('a day, in Japanese and in English', () => {
  const ja = writer('ja'), en = writer('en');
  assert.deepEqual([ja.md('2026-12-05'), ja.mdw('2026-12-05'), ja.long('2026-12-05')], ['12月5日', '12月5日(土)', '2026年12月5日(土)']);
  assert.deepEqual([en.md('2026-12-05'), en.mdw('2026-12-05'), en.long('2026-12-05')], ['Dec 5', 'Sat, Dec 5', 'Saturday, December 5, 2026']);
  assert.equal(ja.span('2026-12-05', '2026-12-14'), '12月5日(土)〜12月14日(月)');
  assert.equal(en.span('2026-12-05', '2026-12-14'), 'Sat, Dec 5 – Mon, Dec 14');
  assert.deepEqual([ja.monthTitle(2026, 12), en.monthTitle(2026, 12)], ['2026年12月', 'December 2026']);
  assert.deepEqual([ja.wdName(0), en.wdName(0), ja.wdLong(6), en.wdLong(6)], ['日', 'Sun', '土曜日', 'Saturday']);
});

test('a day in French (the owner, 2026-12-12): the day before the month, 1er for the first, the month in small letters', () => {
  const fr = writer('fr');
  assert.deepEqual([fr.md('2026-12-05'), fr.mdw('2026-12-05'), fr.long('2026-12-05'), fr.md('2026-08-01'), fr.long('2026-12-01')],
    ['5 déc.', 'sam. 5 déc.', 'samedi 5 décembre 2026', '1er août', 'mardi 1er décembre 2026']);
  assert.equal(fr.span('2026-12-05', '2026-12-14'), 'sam. 5 déc. – lun. 14 déc.');
  assert.deepEqual([fr.monthTitle(2026, 12), fr.monthName(2), fr.wdName(1), fr.wdLong(0)], ['Décembre 2026', 'févr.', 'lun.', 'dimanche']);
  /* the clock is 24 hours, a night's small hours of a Japanese notice are of the next day */
  assert.deepEqual(['18:30', '00:00', '09:05', '25:00'].map(x => clock(x, 'fr')), ['18:30', '00:00', '09:05', '01:00 (+1)']);
  assert.deepEqual([15, 60, 90, 1440].map(fr.minutes), ['15 min', '1 h', '1 h 30', '24 h']);
  const at = Date.parse('2026-12-05T09:30:00Z');   // 18:30 in Japan
  assert.deepEqual([fr.stamp(at, '2026-12-05'), fr.stamp(at, '2026-12-06')], ['18:30', '5 déc. 18:30']);
  /* a language that is not one of the three is Japanese */
  assert.equal(writer('de').md('2026-12-05'), '12月5日');
});

test('the time: 24 hours in Japanese, am and pm in English', () => {
  assert.deepEqual(['18:30', '00:00', '12:00', '09:05'].map(x => clock(x, 'ja')), ['18:30', '00:00', '12:00', '09:05']);
  assert.deepEqual(['18:30', '00:00', '12:00', '09:05', '23:59'].map(x => clock(x, 'en')), ['6:30 PM', '12:00 AM', '12:00 PM', '9:05 AM', '11:59 PM']);
  /* 25:00, as Japanese notices write one in the night */
  assert.deepEqual([clock('25:00', 'ja'), clock('25:00', 'en')], ['25:00', '1:00 AM (+1)']);
  assert.deepEqual([clock('', 'en'), clock('夕方', 'en')], ['', '夕方']);
});

test('when something was read: the time today, the day too otherwise (Japan time)', () => {
  const at = Date.parse('2026-12-05T09:30:00Z');   // 18:30 in Japan
  assert.deepEqual([writer('ja').stamp(at, '2026-12-05'), writer('ja').stamp(at, '2026-12-06')], ['18:30', '12/5 18:30']);
  assert.deepEqual([writer('en').stamp(at, '2026-12-05'), writer('en').stamp(at, '2026-12-06')], ['6:30 PM', 'Dec 5, 6:30 PM']);
});

test("the calendar is the reader's choice: Monday and Japan until chosen, and no \"auto\" that goes with the language", () => {
  assert.deepEqual([weekStartOf(), weekStartOf('mon'), weekStartOf('sun'), weekStartOf('auto'), weekStartOf('xx')], [1, 1, 0, 1, 1]);
  assert.deepEqual([regionOf(), regionOf('jp'), regionOf('us'), regionOf('none'), regionOf('auto'), regionOf('moon')], ['jp', 'jp', 'us', 'none', 'jp', 'jp']);
  assert.deepEqual([weekOrder(1), weekOrder(0)], [[1, 2, 3, 4, 5, 6, 0], [0, 1, 2, 3, 4, 5, 6]]);
});

test('a month as whole weeks, from Monday or from Sunday', () => {
  const mon = monthGrid(2026, 12, 1), sun = monthGrid(2026, 12, 0);
  assert.deepEqual([mon.length, mon[0][0].day, mon[0][0].inMonth, mon[0][1].day, mon[0][1].inMonth, mon.at(-1).at(-1).day], [5, '2026-11-30', false, '2026-12-01', true, '2027-01-03']);
  assert.deepEqual([sun.length, sun[0][0].day, sun[0][2].day, sun.at(-1).at(-1).day], [5, '2026-11-29', '2026-12-01', '2027-01-02']);
  assert.ok([...mon, ...sun].every(w => w.length === 7));
  /* February 2026 begins on a Sunday and has 28 days: four weeks from Sunday, five from Monday */
  assert.deepEqual([monthGrid(2026, 2, 0).length, monthGrid(2026, 2, 1).length], [4, 5]);
  assert.deepEqual([monthGrid(2026, 8, 1).length, monthGrid(2028, 2, 0).flat().filter(c => c.inMonth).length], [6, 29]);
  assert.deepEqual([addMonths('2026-12', 1), addMonths('2026-01', -1), addMonths('2026-06', 18)], ['2027-01', '2025-12', '2027-12']);
});

test('a slide sideways on the calendar turns the month when it went far, or was a flick', () => {
  /* (a phone's calendar, 358 dots wide: a fifth of it is 71.6 dots) */
  assert.deepEqual([monthFlick(-72, 800, 358), monthFlick(72, 800, 358)], [1, -1]);         // to the left: the month after; to the right: the month before
  assert.deepEqual([monthFlick(-71, 800, 358), monthFlick(71, 800, 358), monthFlick(0, 0, 358)], [0, 0, 0]);   // not far enough, and slow: the weeks go back
  assert.deepEqual([monthFlick(-40, 60, 358), monthFlick(40, 60, 358)], [1, -1]);           // a flick: a short way, fast
  assert.deepEqual([monthFlick(-40, 130, 358), monthFlick(-40, 140, 358), monthFlick(-23, 10, 358)], [1, 0, 0]);   // fast enough; not fast enough; a twitch is no flick
  assert.deepEqual([monthFlick(-90, 2000, 1200), monthFlick(-89, 2000, 1200)], [1, 0]);     // on a wide screen 90 dots are enough
  assert.equal(monthFlick(-30, 0, 358), 1);                                                  // (no time told: as fast as can be)
});

test('a flick across the screen turns the tabs: far enough or quick, and much more sideways than up or down', () => {
  /* (a phone's screen, 390 dots wide: a quarter of it is 97.5, so 90 dots are enough) */
  assert.deepEqual([pageFlick(-90, 5, 600, 390), pageFlick(-89, 5, 600, 390), pageFlick(90, 5, 600, 390)], [1, 0, -1]);
  /* quick: 60 dots at least, faster than half a dot in a thousandth of a second */
  assert.deepEqual([pageFlick(-60, 0, 100, 390), pageFlick(-59, 0, 50, 390), pageFlick(-60, 0, 130, 390)], [1, 0, 0]);
  /* twice as far sideways as up or down, else it is the page being scrolled */
  assert.deepEqual([pageFlick(-120, 60, 300, 390), pageFlick(-120, 61, 300, 390), pageFlick(0, 0, 100, 390)], [1, 0, 0]);
  /* on a narrow screen a quarter of its width is enough */
  assert.equal(pageFlick(-80, 0, 800, 320), 1);
});

/* The month as the calendar shows it (taken, with its test, from the app: Githitosh/app_event). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { monthGrid, addMonths, weekOrder, WEEK_START, dow, addDays } from '../lib/dates.mjs';

test('a week of the calendar begins on Monday', () => {
  assert.equal(WEEK_START, 1);
  assert.deepEqual([weekOrder(1), weekOrder(0)], [[1, 2, 3, 4, 5, 6, 0], [0, 1, 2, 3, 4, 5, 6]]);
  assert.deepEqual([dow('2026-12-01'), addDays('2026-12-31', 1), addDays('2026-03-01', -1)], [2, '2027-01-01', '2026-02-28']);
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

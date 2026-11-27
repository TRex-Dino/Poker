import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lessons, diagnostics } from '../src/course/catalog.js';
import { tracks } from '../src/course/tracks.js';
import { previousCourse } from '../src/course/legacy-report.js';
import { drawAnswers, odds } from '../src/exercises/draw-math.js';
import { universe } from '../src/table/cards.js';
import { defaultHand } from '../src/table/felt.js';
import { outputPath, renderIndex } from './build.mjs';

const ids = new Set();
const deck = new Set(universe);

function checkCards(label, cards) {
  for (const card of cards) assert(deck.has(card), label + ' — неизвестная карта ' + card);
  assert.equal(new Set(cards).size, cards.length, label + ' — карта повторяется');
}

function checkScene(label, scene) {
  // A seat can display a shown hand, e.g. "K♣ K♦", in its action.
  const shown = Object.values(scene.actions || {}).flatMap(action =>
    [...action.matchAll(/(?<![\p{L}\d])([\p{L}\d]+[♠♥♦♣])/gu)].map(match => match[1])
  );
  checkCards(label, [...(scene.hand ?? defaultHand), ...(scene.boardCards || []), ...shown]);
}

function checkId(id) {
  assert.match(id, /^[A-Za-z][A-Za-z0-9_-]*$/, 'Некорректный ID упражнения');
  assert(!ids.has(id), 'Повторяется ID упражнения ' + id);
  ids.add(id);
}

function checkQuestion({ id, options, answer, why }) {
  assert(options.length >= 2 && options.every(text => typeof text === 'string' && text.trim()), id + ' — варианты ответа');
  assert(Number.isInteger(answer) && answer >= 0 && answer < options.length, id + ' — индекс правильного ответа');
  assert.equal(why.length, options.length, id + ' — нужно объяснение для каждого варианта');
  assert(why.every(text => typeof text === 'string' && text.trim()), id + ' — пустое объяснение');
}

let scenes = 0;
let exercises = 0;
for (const [index, chapter] of lessons.entries()) {
  const { n, quick, lab, tests, worked } = chapter;
  assert.equal(n, index + 1, 'Нарушен порядок номеров глав');
  assert.equal(tracks.filter(track => n >= track.start && n <= track.end).length, 1, 'Глава ' + n + ' должна быть в одной ступени');
  assert.equal(quick.frames.length, 2, 'Глава ' + n + ' должна иметь две сцены');
  assert(tests.length > 0, 'Глава ' + n + ' без практики');
  if (chapter.stepLabels) assert.equal(chapter.stepLabels.length, tests.length, 'Глава ' + n + ' — подписи шагов');

  for (const { label, scene, cue } of quick.frames) {
    const where = 'Глава ' + n + ' / ' + label;
    checkScene(where, scene);
    if (!cue) continue;
    if (cue.cards) checkCards(where, [...scene.hand, ...scene.boardCards, ...cue.cards]);
    else if (cue.call !== undefined) assert(cue.call > 0 && Number.isFinite(scene.pot), where);
    else if (cue.units !== undefined) assert(Number.isInteger(cue.units) && Number.isInteger(cue.total) && cue.total > 0 && cue.units >= 0 && cue.units <= cue.total, where);
    else assert(Number.isFinite(cue.percent) && cue.percent >= 0 && cue.percent <= 100, where);
  }
  scenes += quick.frames.length;
  if (lab.variants) {
    assert(lab.variants.length > 0, 'Глава ' + n + ' без вариантов разбора');
    for (const variant of lab.variants) checkScene('Разбор ' + n + ' / ' + variant.label, variant.scene);
  } else {
    assert.equal(typeof lab.render, 'function', 'Глава ' + n + ' без разбора');
  }
  checkCards('Самопроверка ' + n, [...(worked.hand || []), ...(worked.board || [])]);

  for (const task of tests) {
    checkId(task.id);
    assert(lessons[task.topic - 1], task.id + ' — неизвестная тема отчёта');
    if (task.scene) checkScene(task.id, task.scene);
    if (task.draw) {
      const d = task.draw;
      checkCards(task.id, [...d.hand, ...d.flop]);
      assert.equal(drawAnswers(d).length, d.outs, task.id + ' — число аутов');
      assert(odds(d).every(value => value >= 0 && value <= 100), task.id + ' — проценты');
      assert.equal(typeof d.call, 'boolean', task.id + ' — правильный ход');
    } else {
      checkQuestion(task);
      if (task.chips) assert.equal(task.chips.length, task.options.length, task.id + ' — фишки для каждого варианта');
    }
    exercises++;
  }
}

for (const [id, topic, , options, answer, explanation] of diagnostics) {
  checkId(id);
  assert(lessons[topic - 1], id + ' — неизвестная тема диагностики');
  checkQuestion({ id, options, answer, why: options.map(() => explanation) });
}

const archive = JSON.stringify({
  answers: { d4: { ok: true, first: false, value: 0 } },
  mistakes: { d4: 4 },
  draws: { flush: { selected: ['2♥'], numbers: ['19', '', ''], move: '' } },
  notes: { d4: 'Мой старый расчёт' }
});
const archivedReport = previousCourse({
  getItem: key => key === 'read-the-hand.course.v1' ? archive : null
});
assert.match(archivedReport, /Входная диагностика — сейчас верно 1 из 7/);
assert.match(archivedReport, /До обновления: последняя запись/);
assert.match(archivedReport, /Заметка: Мой старый расчёт/);
assert.match(archivedReport, /Незавершённый расчёт: карты 2♥/);

console.log(`Проверено глав: ${lessons.length}, наглядных сцен: ${scenes}, заданий: ${exercises}, вопросов диагностики: ${diagnostics.length}`);
const current = readFileSync(outputPath, 'utf8');
assert(current === renderIndex(), 'Сборка устарела. Выполните npm run build');
console.log('Архивный отчёт читается. Корневой index.html соответствует исходникам');

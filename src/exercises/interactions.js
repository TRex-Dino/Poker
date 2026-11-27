import { diagnostics, lessons, questions, tasks } from "../course/catalog.js";
import { recordAnswer, clearQuestions, isRight } from "../course/progress.js";
import { record, save } from "../course/storage.js";
import { buildReport } from "../course/report.js";
import { drawEvaluation, getForm } from "./draw.js";

function invalidateDraw(main, id) {
  delete record.answers[id];
  const feedback = main.querySelector('#q-' + id + ' .feedback');
  if (feedback) feedback.textContent = '';
}

function bindExercises(main, { route, sidebar, render, focusControl }) {
  main.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { quiz: id, i, suit, card, draw: drawId, check, cleardraw, reset } = button.dataset;

    if (id) {
      const question = questions[id];
      const choice = Number(i);
      recordAnswer(id, question.topic, choice === question.answer, choice);
      focusControl(`[data-quiz="${id}"][data-i="${i}"]`);
    } else if (suit) {
      getForm(drawId).suit = suit;
      save();
      focusControl(`[data-draw="${drawId}"][data-suit="${suit}"]`);
    } else if (card) {
      const form = getForm(drawId);
      form.selected = form.selected.includes(card) ? form.selected.filter(c => c !== card) : [...form.selected, card];
      invalidateDraw(main, drawId);
      save();
      focusControl(`[data-draw="${drawId}"][data-card="${card}"]`);
    } else if (check) {
      const form = getForm(check);
      const feedback = button.closest('.draw').querySelector('.feedback');
      if (!form.move || form.numbers.some(v => !/^\d{1,3}([.,]\d+)?$/.test(v.trim()) || Number(v.replace(',', '.')) > 100)) {
        feedback.className = 'feedback err';
        feedback.textContent = 'Заполните три поля числами от 0 до 100 и выберите ход.';
        return;
      }
      recordAnswer(check, tasks.get(check).task.topic, drawEvaluation(check).ok, null);
      focusControl(`[data-check="${check}"]`);
    } else if (cleardraw) {
      clearQuestions([cleardraw]);
      render();
      main.querySelector('#q-' + cleardraw).scrollIntoView();
    } else if (reset) {
      const ids = reset === 'diagnosis' ? diagnostics.map(d => d[0]) : lessons[Number(reset) - 1].keys;
      clearQuestions(ids);
      if (reset !== 'diagnosis' && route().step !== 1) {
        location.hash = 'lesson-' + reset + '/practice/1';
        return;
      }
      render();
      const target = reset === 'diagnosis' ? main : main.querySelector('.work');
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      target.scrollIntoView();
    }
  });

  main.addEventListener('input', event => {
    const control = event.target;
    const id = control.dataset.draw;
    if (control.dataset.reason) {
      record.notes[control.dataset.reason] = control.value;
      save();
      const preview = main.querySelector('.report-preview');
      if (preview) preview.value = buildReport();
      return;
    }
    if (!id) return;
    const form = getForm(id);
    if (control.dataset.num !== undefined) form.numbers[Number(control.dataset.num)] = control.value;
    else if (control.dataset.move) form.move = control.dataset.move;
    else return;

    invalidateDraw(main, id);
    save();
    const r = route();
    if (r.page === 'lesson' && r.mode === 'practice') {
      const active = main.querySelector('.steps [aria-current="step"]');
      if (active) active.textContent = r.step;
      main.querySelector('.after .primary')?.remove();
      const sidebarEl = main.querySelector('.side');
      if (sidebarEl) sidebarEl.outerHTML = sidebar(r.n);
    }
    const { keys } = tasks.get(id).chapter;
    const status = main.querySelector('.goal-check');
    if (status) status.textContent = 'Верных решений: ' + keys.filter(isRight).length + ' из ' + keys.length + '.';
  });
}

export { bindExercises };

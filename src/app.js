import { library } from "./course/books.js";
import { initJournal } from "./course/progress.js";
import { reviewPage, bindReport } from "./course/report.js";
import { diagnosis } from "./exercises/diagnosis.js";
import { bindExercises } from "./exercises/interactions.js";
import { bindTraining, training } from "./exercises/training.js";
import { bindGlossary, markWords } from "./ui/glossary.js";
import { bindLabSettings } from "./ui/lab.js";
import { lesson } from "./ui/lesson.js";
import { home, route, sidebar } from "./ui/navigation.js";
import { rangeAtlasClick } from "./ui/range-atlas.js";
import { bindVisualStory } from "./ui/visual-story.js";

const main = document.getElementById('content');
const views = { home, library, review: reviewPage, diagnosis, training };

function render(navigate = false) {
  const r = route();
  const content = r.page === 'lesson' ? lesson(r.n, r.mode, r.step) : views[r.page]();
  main.innerHTML = sidebar(r.n) + '<div class="lesson-body">' + content + '</div>';
  markWords(main);
  observeTables();
  document.title = (main.querySelector('h1')?.textContent || 'Учебный стол') + ' · Учебный стол';
  document.querySelectorAll('.mast nav a').forEach(a => {
    if (a.hash === '#' + (r.page === 'lesson' ? 'lesson-1' : r.page)) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (navigate) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function focusControl(selector) {
  const top = main.querySelector(selector)?.getBoundingClientRect().top;
  render();
  const control = main.querySelector(selector);
  if (!control) return;
  control.focus({ preventScroll: true });
  if (top !== undefined) window.scrollBy(0, control.getBoundingClientRect().top - top);
}

initJournal();
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});
bindReport(main);
bindExercises(main, { route, sidebar, render, focusControl });
bindLabSettings(main, route, focusControl);
main.addEventListener('click', event => rangeAtlasClick(event, main));
bindTraining(main, render, focusControl);
bindGlossary();
const observeTables=bindVisualStory(main);
window.addEventListener('hashchange', () => render(true));
render();

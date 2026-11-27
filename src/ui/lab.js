import { record, save } from "../course/storage.js";
import { felt } from "../table/felt.js";

function createLabControls(defaults) {
  const cfg = () => ({ ...defaults, ...record.lab });
  function select(label, key, items) {
    const selected = cfg()[key];
    const options = items.map(([value, text]) =>
      `<option value="${value}" ${String(value) === selected ? 'selected' : ''}>${text}</option>`
    ).join('');
    return `<label class="control">${label}<select data-setting="${key}">${options}</select></label>`;
  }
  return { cfg, select };
}

function panel(title, controls, formula, text, extra = '') {
  return `<aside class="console"><h3>${title}</h3>${controls}<div class="verdict" aria-live="polite"><strong>${formula}</strong><p>${text}</p></div>${extra}</aside>`;
}

const pair = (value, label) => [value, label];

function renderLab(chapter) {
  const { lab, n } = chapter;
  if (lab.render) return lab.render();
  const key = 'spot' + n;
  const { cfg, select } = createLabControls({});
  const index = Number(cfg()[key]) || 0;
  const active = lab.variants[index] || lab.variants[0];
  const options = lab.variants.map((variant, i) => [String(i), variant.label]);
  return felt(active.scene) + panel(
    'Измените условие', select(lab.label, key, options), active.headline, active.explanation
  );
}

function bindLabSettings(main, route, focusControl) {
  main.addEventListener('change', event => {
    const field = event.target;
    const key = field.dataset.setting;
    if (!key) return;

    const n = route().n || 1;
    record.lab ??= {};
    record.lab[key] = field.value;

    const explored = record.explored ??= {};
    const values = explored[n] ??= {};
    const observation = field.closest('label').firstChild.textContent + ' — ' + field.selectedOptions[0].textContent;
    values[key] = observation;

    const explorations = record.explorations ??= {};
    const history = explorations[n] ??= [];
    if (!history.includes(observation)) history.push(observation);
    save();
    focusControl('[data-setting="' + key + '"]');
  });
}

export { createLabControls, pair, panel, renderLab, bindLabSettings };

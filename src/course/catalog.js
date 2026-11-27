import { chapters } from "../chapters/index.js";

const lessons = chapters.map(chapter => ({
  ...chapter,
  keys: chapter.tests.map(task => task.id)
}));
const diagnostics = chapters.flatMap(chapter => chapter.diagnostic ? [chapter.diagnostic] : []);
const tasks = new Map(lessons.flatMap(chapter => chapter.tests.map(task => [task.id, { chapter, task }])));
const questions = Object.fromEntries([
  ...[...tasks].filter(([, { task }]) => !task.draw).map(([id, { task }]) => [id, task]),
  ...diagnostics.map(([id, topic, prompt, options, answer, explanation]) => [
    id, { topic, prompt, options, answer, why: options.map(() => explanation) }
  ])
]);
const draws = Object.fromEntries(
  [...tasks].filter(([, { task }]) => task.draw).map(([id, { task }]) => [id, task.draw])
);
const lessonLink = (n, label) => `<a href="#lesson-${n}">${label || lessons[n - 1].title}</a>`;

export { lessons, diagnostics, tasks, questions, draws, lessonLink };

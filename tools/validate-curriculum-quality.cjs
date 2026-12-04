'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const dataRoot = fs.existsSync(path.join(root, 'data'))
  ? path.join(root, 'data')
  : path.join(root, 'web', 'data');
const appRoot = fs.existsSync(path.join(root, 'js')) ? root : path.join(root, 'web');
const dataFiles = [
  locale => `curriculum-${locale}.js`,
  () => 'curriculum-languages-2026.js',
  () => 'curriculum-depth-2026.js',
  () => 'curriculum-audit-2026.js',
  () => 'curriculum-corrections-2026.js',
  () => 'curriculum-order-2026.js'
];

function load(locale) {
  const context = { window: {} };
  vm.createContext(context);
  dataFiles.forEach(getFilename => {
    const filename = path.join(dataRoot, getFilename(locale));
    vm.runInContext(fs.readFileSync(filename, 'utf8'), context, { filename });
  });
  return context.window.WebDevGymCurriculumData;
}

function allLessons(data) {
  return data.sections.flatMap(section => (
    section.lessons.map(lesson => ({ ...lesson, sectionId: section.id }))
  ));
}

const errors = [];
const curricula = { ru: load('ru'), en: load('en') };
const requiredReviewedIds = [
  'block-git-init',
  'block-git-status',
  'block-git-commit',
  'block-git-undo-workflow-2026',
  'block-git-gitignore',
  'block-git-branches',
  'block-git-remote',
  'block-git-sync-workflow-2026',
  'block-git-push',
  'block-git-stash',
  'block-git-conflicts',
  'block-git-pull-conflict',
  'block-git-viz',
  'block-git-scenarios',
  'block-git-github-create',
  'block-git-github-upload',
  'mistakes-lesson-1',
  'mistakes-lesson-2'
];

const requiredGitFragments = [
  'git rev-parse --show-toplevel',
  'git status --short',
  'git diff --cached --check',
  '.gitignore',
  'git switch -c',
  'git fetch origin',
  'git pull --ff-only',
  'gh auth login',
  'gh auth status',
  'gh repo create',
  '--private',
  '--visibility public',
  '--accept-visibility-change-consequences'
];

const forbiddenRenderedFragments = [
  'ghp_xxxxxxxxx',
  'githubCreateRepo()',
  'githubUpload()',
  'Создал Personal Access Token',
  'Uploaded a file through the GitHub API',
  'Один h1 на страницу!',
  'One h1 per page!',
  'MAIN content (one per page!)',
  'Ветка — это независимая копия кода',
  'A branch is an independent copy of the code'
  , 'browser loads the image, only when it enters the viewport.'
  , 'loading="lazy" — map and video load only on scroll'
  , 'box-sizing: border-box — the first line of any CSS'
  , 'Always use === (strict), not == (loose)'
  , '// await works only inside async functions!'
  , 'Never use the array index as a key.'
  , 'apt update — always run before install'
  , 'Commercial React code is almost always in TypeScript.'
  , 'I ALWAYS write WHERE in UPDATE/DELETE'
  , 'httpOnly cookie unavailable to JS/XSS'
  , 'a computer that is always on and responds to requests'
];

for (const [locale, data] of Object.entries(curricula)) {
  const lessons = allLessons(data);
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const rendered = lessons.map(lesson => `${lesson.title}\n${lesson.html}`).join('\n');

  requiredReviewedIds.forEach(id => {
    const lesson = byId.get(id);
    if (!lesson) {
      errors.push(`${locale}: missing reviewed lesson ${id}`);
      return;
    }
    const requiredParts = [
      'wdg-fact-checked-lesson',
      'class="code"',
      'class="explain"',
      'wdg-depth-practice',
      'wdg-depth-docs',
      'prog-cb',
      'https://'
    ];
    requiredParts.forEach(part => {
      if (!lesson.html.includes(part)) errors.push(`${locale}:${id}: missing ${part}`);
    });
    const checklistItems = (lesson.html.match(/class="prog-cb"/g) || []).length;
    if (checklistItems < 3) errors.push(`${locale}:${id}: expected at least three checks`);
  });

  requiredGitFragments.forEach(fragment => {
    if (!rendered.includes(fragment)) errors.push(`${locale}: Git route is missing ${fragment}`);
  });

  forbiddenRenderedFragments.forEach(fragment => {
    if (rendered.includes(fragment)) errors.push(`${locale}: outdated or unsafe fragment remains: ${fragment}`);
  });

  if (locale === 'en' && /[А-Яа-яЁё]/.test(rendered)) {
    errors.push('en: Cyrillic text remains in the final rendered curriculum');
  }
}

const ruIds = allLessons(curricula.ru).map(lesson => lesson.id);
const enIds = allLessons(curricula.en).map(lesson => lesson.id);
if (ruIds.join('\n') !== enIds.join('\n')) {
  errors.push('RU and EN lesson IDs or order differ');
}

const learningWorkspace = fs.readFileSync(
  path.join(appRoot, 'js', 'webdevgym-learning-workspace.js'),
  'utf8'
);
if (!learningWorkspace.includes(".wdg-depth-docs a[href]")) {
  errors.push('lesson workspace does not read sources from the current lesson');
}
['MDN Web Docs', 'web.dev Learn', 'https://developer.mozilla.org/', 'https://web.dev/learn/']
  .forEach(fragment => {
    if (learningWorkspace.includes(fragment)) {
      errors.push(`lesson workspace still contains a generic material fallback: ${fragment}`);
    }
  });

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(
  `Curriculum quality OK: ${ruIds.length} RU and ${enIds.length} EN lessons; ` +
  `${requiredReviewedIds.length} reviewed lesson IDs are protected.`
);

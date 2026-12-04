(function applyCurriculumCorrections() {
  'use strict';

  const data = window.WebDevGymCurriculumData;
  if (!data || !Array.isArray(data.sections)) return;

  const locale = data.locale === 'en' ? 'en' : 'ru';
  const t = value => typeof value === 'string' ? value : value[locale];
  const escapeHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  function patchLesson(definition) {
    let lesson;
    for (const section of data.sections) {
      lesson = section.lessons.find(item => item.id === definition.id);
      if (lesson) break;
    }
    if (!lesson || typeof lesson.html !== 'string') return;

    const codeBlock = '<div class="code">' + escapeHtml(t(definition.code)) + '</div>';
    const explainBlock = '<div class="explain">' + t(definition.explain) + '</div>';
    lesson.html = lesson.html.replace(/<div class="code"[^>]*>[\s\S]*?<\/div>/, codeBlock);

    if (/<div class="explain"[^>]*>/.test(lesson.html)) {
      lesson.html = lesson.html.replace(/<div class="explain"[^>]*>[\s\S]*?<\/div>/, explainBlock);
    } else {
      lesson.html = lesson.html.replace(codeBlock, codeBlock + explainBlock);
    }

    let checklistIndex = 0;
    lesson.html = lesson.html.replace(
      /(<label class="item"><input[\s\S]*?<span>)[\s\S]*?(<\/span><\/label>)/g,
      (match, start, end) => {
        const item = definition.checklist[checklistIndex++];
        return item ? start + escapeHtml(t(item)) + end : match;
      }
    );

    const docs = definition.docs.map(item => (
      '<a href="' + item.url + '" target="_blank" rel="noopener noreferrer">' +
      escapeHtml(item.label) + '</a>'
    )).join(' &middot; ');
    const docsBlock = '<div class="wdg-depth-docs"><strong>' +
      (locale === 'en' ? 'Official sources' : 'Официальные источники') +
      ':</strong> ' + docs + '</div>';

    if (!lesson.html.includes('class="wdg-depth-docs"')) {
      lesson.html = lesson.html.replace('<div class="items">', docsBlock + '<div class="items">');
    }
    lesson.html = lesson.html.replace('class="block"', 'class="block wdg-fact-checked-lesson"');
  }

  [
    {
      id: 'block-headings',
      code: {
        ru: '<h1>Название страницы</h1>\n<section>\n  <h2>Доставка</h2>\n  <h3>Самовывоз</h3>\n  <p>Условия получения заказа.</p>\n</section>',
        en: '<h1>Page title</h1>\n<section>\n  <h2>Delivery</h2>\n  <h3>Pickup</h3>\n  <p>How to receive the order.</p>\n</section>'
      },
      explain: {
        ru: '<p><strong>Уровни заголовков описывают иерархию, а не размер текста.</strong> Один ясный <code>h1</code> для страницы — надёжный вариант для обучения и доступной навигации. HTML допускает несколько <code>h1</code> в некоторых структурах, но один главный заголовок обычно понятнее.</p><p>Не выбирай <code>h3</code> только потому, что он выглядит меньше <code>h2</code>: размер меняется CSS. Уровни должны отражать вложенность. Для абзацев используй <code>p</code>, для важности — <code>strong</code>, для смыслового ударения — <code>em</code>.</p>',
        en: '<p><strong>Heading levels describe hierarchy, not visual size.</strong> One clear <code>h1</code> for the page is a robust learning and accessibility default. HTML permits multiple <code>h1</code> elements in some structures, but one page heading is usually clearer.</p><p>Do not choose <code>h3</code> merely because it looks smaller than <code>h2</code>; use CSS for size. Levels should reflect nesting. Use <code>p</code> for paragraphs, <code>strong</code> for importance, and <code>em</code> for stress emphasis.</p>'
      },
      checklist: [
        { ru: 'Есть ясный главный заголовок и логичная иерархия h2/h3', en: 'There is a clear page heading and logical h2/h3 hierarchy' },
        { ru: 'Использую p для абзацев', en: 'I use p for paragraphs' },
        { ru: 'Не выбираю уровень заголовка ради размера', en: 'I do not choose a heading level for its size' }
      ],
      docs: [
        { label: 'MDN — Headings', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/Heading_Elements' },
        { label: 'W3C WAI — Headings', url: 'https://www.w3.org/WAI/tutorials/page-structure/headings/' }
      ]
    },
    {
      id: 'block-semantic',
      code: '<header>...</header>\n<nav aria-label="Основная навигация">...</nav>\n<main id="main-content">\n  <article>...</article>\n</main>\n<footer>...</footer>',
      explain: {
        ru: '<p>Семантические элементы описывают назначение областей страницы, но сами по себе не гарантируют доступность.</p><p>В обычном документе нужен <strong>один видимый основной landmark <code>main</code></strong>. Несколько <code>main</code> допустимы, только если неактивные варианты скрыты. <code>section</code> — тематический раздел, обычно с заголовком; <code>article</code> — самостоятельный материал.</p>',
        en: '<p>Semantic elements describe the purpose of page regions, but semantics alone do not guarantee accessibility.</p><p>A normal document needs <strong>one visible primary <code>main</code> landmark</strong>. Multiple <code>main</code> elements are valid only when inactive alternatives are hidden. A <code>section</code> is a thematic region, usually with a heading; an <code>article</code> is self-contained content.</p>'
      },
      checklist: [
        { ru: 'На экране один видимый основной main', en: 'Only one primary main landmark is visible' },
        { ru: 'Выбираю section и article по смыслу', en: 'I choose section and article by meaning' },
        { ru: 'У областей есть понятные имена и заголовки', en: 'Regions have clear names and headings' }
      ],
      docs: [
        { label: 'MDN — main', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/main' },
        { label: 'W3C WAI — Page structure', url: 'https://www.w3.org/WAI/tutorials/page-structure/' }
      ]
    },
    {
      id: 'mistakes-lesson-3',
      code: {
        ru: 'let score = 0;\n\nif (score = 5) {\n  console.log("Это присваивание");\n}\n\nif (score === 5) {\n  console.log("Это строгое сравнение");\n}\n\nconst total = Number("5") + 3; // 8',
        en: 'let score = 0;\n\nif (score = 5) {\n  console.log("This is assignment");\n}\n\nif (score === 5) {\n  console.log("This is strict equality");\n}\n\nconst total = Number("5") + 3; // 8'
      },
      explain: {
        ru: '<p><code>=</code> присваивает значение, а <code>===</code> сравнивает значение и тип без неявного преобразования. Ввод пользователя преобразуй явно.</p><p>Консоль показывает синтаксические и runtime-ошибки, предупреждения и сетевые сообщения, но <strong>не находит все логические ошибки</strong>. Для неверного результата нужны breakpoint, проверка значений и тесты.</p>',
        en: '<p><code>=</code> assigns, while <code>===</code> compares value and type without implicit coercion. Convert user input explicitly.</p><p>The console shows syntax and runtime errors, warnings, and network messages, but it <strong>does not find every logic bug</strong>. Wrong results require breakpoints, value inspection, and tests.</p>'
      },
      checklist: [
        { ru: 'Различаю = и ===', en: 'I distinguish = and ===' },
        { ru: 'Явно преобразую строки из input', en: 'I explicitly convert input strings' },
        { ru: 'Для логики использую debugger и тесты', en: 'I use the debugger and tests for logic' }
      ],
      docs: [
        { label: 'MDN — Strict equality', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality' },
        { label: 'Chrome DevTools — Debugging', url: 'https://developer.chrome.com/docs/devtools/javascript/' }
      ]
    },
    {
      id: 'block-mistakes-scope',
      code: '.tooltip { position: relative; z-index: 10; }\n.grid-item { z-index: 2; /* flex/grid item */ }\n.card { overflow: hidden; /* может обрезать tooltip */ }',
      explain: {
        ru: '<p><code>z-index</code> применяется к позиционированным элементам, а также к flex- и grid-элементам. Большое число не выводит дочерний элемент из его stacking context.</p><p>Если слой не поднимается, проверь родителей на <code>transform</code>, <code>opacity</code>, <code>filter</code>, <code>isolation</code>, позиционирование и <code>overflow</code>. Сначала найди stacking context в DevTools.</p>',
        en: '<p><code>z-index</code> applies to positioned elements and also to flex and grid items. A large value cannot escape its stacking context.</p><p>If a layer does not rise, inspect ancestors for <code>transform</code>, <code>opacity</code>, <code>filter</code>, <code>isolation</code>, positioning, and <code>overflow</code>. Find the stacking context in DevTools first.</p>'
      },
      checklist: [
        { ru: 'Знаю, где z-index работает без position', en: 'I know where z-index works without position' },
        { ru: 'Проверяю stacking context родителей', en: 'I inspect ancestor stacking contexts' },
        { ru: 'Проверяю overflow при обрезании', en: 'I inspect overflow when content is clipped' }
      ],
      docs: [
        { label: 'MDN — z-index', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/z-index' },
        { label: 'MDN — Stacking context', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_positioned_layout/Stacking_context' }
      ]
    },
    {
      id: 'block-mistakes-events',
      code: 'const handleClick = event => {\n  console.log(event.currentTarget);\n};\n\nbutton.addEventListener("click", handleClick);\nbutton.removeEventListener("click", handleClick);\n\n// Другая функция — обработчик не снимется:\nbutton.removeEventListener("click", () => {});',
      explain: {
        ru: '<p><code>removeEventListener</code> требует тот же тип события, <strong>тот же объект-функцию</strong> и совпадающий параметр <code>capture</code>. Две одинаково написанные стрелки — разные функции, поэтому сохраняй ссылку.</p><p>Для динамических списков используй делегирование на стабильном родителе и <code>event.target.closest()</code>. При удалении компонента очищай также таймеры и observers.</p>',
        en: '<p><code>removeEventListener</code> requires the same event type, <strong>the same function object</strong>, and a matching <code>capture</code> option. Two identical-looking arrows are different functions, so keep the reference.</p><p>For dynamic lists, delegate on a stable parent and use <code>event.target.closest()</code>. Also clean up timers and observers when removing a component.</p>'
      },
      checklist: [
        { ru: 'Сохраняю ссылку на снимаемый обработчик', en: 'I retain a removable listener reference' },
        { ru: 'Различаю target и currentTarget', en: 'I distinguish target and currentTarget' },
        { ru: 'Использую делегирование для списков', en: 'I use delegation for lists' }
      ],
      docs: [
        { label: 'MDN — removeEventListener', url: 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/removeEventListener' },
        { label: 'MDN — Event bubbling', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling' }
      ]
    },
    {
      id: 'block-mistakes-async',
      code: 'async function loadUser() {\n  try {\n    const response = await fetch("/api/user");\n    if (!response.ok) throw new Error(`HTTP ${response.status}`);\n    return await response.json();\n  } catch (error) {\n    console.error("Request failed", error);\n    throw error;\n  }\n}\n\nfetch("/api/user").then(response => response.json());',
      explain: {
        ru: '<p><code>fetch</code> возвращает Promise. Его можно обработать через <code>await</code> или <code>.then()</code>; <code>await</code> удобен, но не обязателен. Необработанный rejection распространяется по цепочке.</p><p><code>fetch</code> отклоняется при сетевой ошибке, но HTTP 404 и 500 остаются полученными ответами, поэтому проверяй <code>response.ok</code>. Лови ошибку там, где можешь добавить контекст, показать состояние UI или восстановиться.</p>',
        en: '<p><code>fetch</code> returns a Promise. Handle it with <code>await</code> or <code>.then()</code>; <code>await</code> is convenient, not mandatory. An unhandled rejection propagates through the chain.</p><p><code>fetch</code> rejects on network failure, while HTTP 404 and 500 remain fulfilled responses, so check <code>response.ok</code>. Catch errors where you can add context, update the UI, or recover.</p>'
      },
      checklist: [
        { ru: 'Понимаю, что fetch возвращает Promise', en: 'I understand that fetch returns a Promise' },
        { ru: 'Осознанно выбираю await или then', en: 'I deliberately choose await or then' },
        { ru: 'Проверяю response.ok и сетевые ошибки', en: 'I check response.ok and network failures' }
      ],
      docs: [
        { label: 'MDN — Fetch API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch' },
        { label: 'MDN — await', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await' }
      ]
    }
  ].forEach(patchLesson);

  window.WebDevGymCurriculumCorrections = {
    version: '2026.08.11',
    correctedLessonIds: [
      'block-headings', 'block-semantic', 'mistakes-lesson-3',
      'block-mistakes-scope', 'block-mistakes-events', 'block-mistakes-async'
    ]
  };
})();

(function applyGitAndFoundationsReview() {
  'use strict';

  const data = window.WebDevGymCurriculumData;
  if (!data || !Array.isArray(data.sections)) return;

  const locale = data.locale === 'en' ? 'en' : 'ru';
  const t = value => typeof value === 'string' ? value : value[locale];
  const escapeHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  function replaceLesson(sectionId, definition) {
    const section = data.sections.find(item => item.id === sectionId);
    const lesson = section && section.lessons.find(item => item.id === definition.id);
    if (!lesson) return;

    const docs = definition.docs.map(item => (
      '<a href="' + item.url + '" target="_blank" rel="noopener noreferrer">' +
      escapeHtml(item.label) + '</a>'
    )).join(' &middot; ');
    const checklist = definition.checklist.map((item, index) => (
      '<label class="item"><input type="checkbox" class="prog-cb" ' +
      'data-pid="review-' + definition.id + '-' + (index + 1) + '" ' +
      'onchange="updateProgress(this)"><span>' + escapeHtml(t(item)) + '</span></label>'
    )).join('');

    lesson.title = t(definition.title) + ' ' + t(definition.badge) + ' #';
    lesson.html = '<div class="block wdg-fact-checked-lesson" id="' + definition.id + '">' +
      '<div class="block-title" onclick="scrollToBlock(\'' + definition.id + '\')">' +
      escapeHtml(t(definition.title)) + ' <span class="badge ' + (definition.badgeClass || 'good') + '">' +
      escapeHtml(t(definition.badge)) + '</span><span class="anchor-icon">#</span></div>' +
      '<div class="tip">' + t(definition.tip) + '</div>' +
      '<div class="code">' + escapeHtml(t(definition.code)) + '</div>' +
      '<div class="explain">' + t(definition.explain) + '</div>' +
      '<div class="wdg-depth-practice"><strong>' +
      (locale === 'en' ? 'Practice before marking complete' : 'Практика до отметки «готово»') +
      ':</strong> ' + t(definition.practice) + '</div>' +
      '<div class="wdg-depth-docs"><strong>' +
      (locale === 'en' ? 'Official sources' : 'Официальные источники') +
      ':</strong> ' + docs + '</div>' +
      '<div class="items">' + checklist + '</div></div>';
  }

  function replaceCode(lessonId, localizedCode) {
    let lesson;
    for (const section of data.sections) {
      lesson = section.lessons.find(item => item.id === lessonId);
      if (lesson) break;
    }
    if (!lesson || typeof lesson.html !== 'string') return;
    lesson.html = lesson.html.replace(
      /<div class="code"[^>]*>[\s\S]*?<\/div>/,
      '<div class="code">' + escapeHtml(t(localizedCode)) + '</div>'
    );
  }

  function replaceCopy(lessonId, replacements) {
    let lesson;
    for (const section of data.sections) {
      lesson = section.lessons.find(item => item.id === lessonId);
      if (lesson) break;
    }
    if (!lesson || typeof lesson.html !== 'string') return;
    replacements.forEach(([from, to]) => {
      lesson.html = lesson.html.replaceAll(t(from), t(to));
    });
  }

  const gitDocs = {
    book: { label: 'Pro Git', url: 'https://git-scm.com/book/en/v2' },
    status: { label: 'git status', url: 'https://git-scm.com/docs/git-status' },
    diff: { label: 'git diff', url: 'https://git-scm.com/docs/git-diff' },
    add: { label: 'git add', url: 'https://git-scm.com/docs/git-add' },
    commit: { label: 'git commit', url: 'https://git-scm.com/docs/git-commit' },
    restore: { label: 'git restore', url: 'https://git-scm.com/docs/git-restore' },
    revert: { label: 'git revert', url: 'https://git-scm.com/docs/git-revert' },
    ignore: { label: 'gitignore', url: 'https://git-scm.com/docs/gitignore' },
    branch: { label: 'git switch', url: 'https://git-scm.com/docs/git-switch' },
    remote: { label: 'git remote', url: 'https://git-scm.com/docs/git-remote' },
    fetch: { label: 'git fetch', url: 'https://git-scm.com/docs/git-fetch' },
    pull: { label: 'git pull', url: 'https://git-scm.com/docs/git-pull' },
    push: { label: 'git push', url: 'https://git-scm.com/docs/git-push' },
    stash: { label: 'git stash', url: 'https://git-scm.com/docs/git-stash' },
    merge: { label: 'git merge', url: 'https://git-scm.com/docs/git-merge' },
    log: { label: 'git log', url: 'https://git-scm.com/docs/git-log' }
  };

  const gitLessons = [
    {
      id: 'block-git-init',
      title: { ru: 'Терминал, корень репозитория и настройка Git', en: 'Terminal, repository root, and Git setup' },
      badge: { ru: 'СТАРТ', en: 'START' },
      tip: {
        ru: 'Сначала убедись, в какой папке ты находишься. Имя автора коммита и вход в GitHub — разные настройки.',
        en: 'First confirm which folder you are in. Commit author identity and GitHub authentication are separate settings.'
      },
      code: 'git --version\nGet-Location                 # PowerShell\ngit rev-parse --show-toplevel\n\ngit config --global user.name "Your Name"\ngit config --global user.email "you@example.com"\n\ngit init\ngit branch -M main',
      explain: {
        ru: '<p><code>git rev-parse --show-toplevel</code> показывает корень текущего репозитория. Если команда сообщает, что репозитория нет, проверь папку или выполни <code>git init</code> именно в корне проекта.</p><p><code>user.name</code> и <code>user.email</code> записываются в коммиты. Они не выполняют вход в GitHub и не дают доступ к удалённому репозиторию.</p>',
        en: '<p><code>git rev-parse --show-toplevel</code> prints the current repository root. If Git reports that no repository exists, check the folder or run <code>git init</code> in the project root.</p><p><code>user.name</code> and <code>user.email</code> are stored in commits. They do not sign you in to GitHub or grant remote access.</p>'
      },
      practice: {
        ru: 'Открой терминал в проекте, выведи текущую папку и корень репозитория. Объясни, почему эти пути могут отличаться.',
        en: 'Open a terminal in a project and print both the current folder and repository root. Explain why the paths may differ.'
      },
      checklist: [
        { ru: 'Проверил версию Git и текущую папку', en: 'I checked the Git version and current folder' },
        { ru: 'Могу найти корень репозитория', en: 'I can find the repository root' },
        { ru: 'Различаю автора коммита и авторизацию GitHub', en: 'I distinguish commit identity from GitHub authentication' }
      ],
      docs: [gitDocs.book, { label: 'git config', url: 'https://git-scm.com/docs/git-config' }]
    },
    {
      id: 'block-git-status',
      title: { ru: 'Рабочая папка, staging и короткий status', en: 'Working tree, staging area, and short status' },
      badge: { ru: 'ОСНОВА', en: 'CORE' },
      tip: {
        ru: 'Перед каждой изменяющей командой читай <code>git status</code>. Два столбца короткого статуса показывают staging и рабочую папку.',
        en: 'Read <code>git status</code> before every changing command. The two short-status columns represent the index and working tree.'
      },
      code: 'git status\ngit status --short\n\n?? notes.md   # untracked\n M app.js     # changed only in working tree\nM  index.html # staged modification\nA  styles.css # staged new file\n\ngit diff\ngit diff --cached',
      explain: {
        ru: '<p>Git сравнивает три состояния: последний commit, staging area (index) и рабочую папку. В <code>git status --short</code> левый столбец относится к staging, правый — к рабочей папке; <code>??</code> означает неотслеживаемый файл.</p><p><code>git diff</code> показывает незастейдженные изменения, а <code>git diff --cached</code> — то, что попадёт в следующий commit.</p>',
        en: '<p>Git compares three states: the last commit, the staging area (index), and the working tree. In <code>git status --short</code>, the left column describes the index, the right column the working tree, and <code>??</code> means untracked.</p><p><code>git diff</code> shows unstaged changes; <code>git diff --cached</code> shows the next commit.</p>'
      },
      practice: {
        ru: 'Измени один отслеживаемый файл и создай новый. Сравни status до и после <code>git add</code>.',
        en: 'Modify one tracked file and create one new file. Compare status before and after <code>git add</code>.'
      },
      checklist: [
        { ru: 'Понимаю значения ??, M и A', en: 'I understand ??, M, and A' },
        { ru: 'Различаю рабочую папку и staging', en: 'I distinguish the working tree from staging' },
        { ru: 'Проверяю оба diff перед коммитом', en: 'I inspect both kinds of diff before committing' }
      ],
      docs: [gitDocs.status, gitDocs.diff]
    },
    {
      id: 'block-git-commit',
      title: { ru: 'Подготовка и проверка коммита', en: 'Preparing and reviewing a commit' },
      badge: { ru: 'ЕЖЕДНЕВНО', en: 'DAILY' },
      tip: {
        ru: 'Коммит должен быть осмысленным снимком, а не случайным содержимым всей папки.',
        en: 'A commit should be an intentional snapshot, not an accidental copy of the whole folder.'
      },
      code: 'git add index.html assets/styles.css\ngit diff --cached --stat\ngit diff --cached --check\ngit diff --cached\ngit commit -m "feat: add responsive navigation"\ngit log --oneline -5',
      explain: {
        ru: '<p><code>git add</code> переносит выбранную версию файла в staging. После следующего редактирования одного файла его staged- и working-tree версии могут отличаться.</p><p><code>git diff --cached --check</code> ловит некоторые пробельные ошибки. <code>git add .</code> допустим, но только после проверки status и ignore-файла.</p>',
        en: '<p><code>git add</code> copies the selected file version into staging. If you edit the file again, its staged and working-tree versions can differ.</p><p><code>git diff --cached --check</code> catches some whitespace errors. <code>git add .</code> is fine only after reviewing status and ignore rules.</p>'
      },
      practice: {
        ru: 'Собери один маленький commit из двух связанных файлов и до commit своими словами опиши staged diff.',
        en: 'Prepare one small commit from two related files and describe the staged diff in your own words before committing.'
      },
      checklist: [
        { ru: 'Добавляю в commit только связанные изменения', en: 'I stage only related changes' },
        { ru: 'Проверяю stat, check и содержимое diff', en: 'I review stat, check, and diff content' },
        { ru: 'Пишу сообщение о результате изменения', en: 'My message describes the result of the change' }
      ],
      docs: [gitDocs.add, gitDocs.commit, gitDocs.diff]
    },
    {
      id: 'block-git-undo-workflow-2026',
      title: { ru: 'Безопасная отмена: restore, revert и reset', en: 'Safe undo: restore, revert, and reset' },
      badge: { ru: 'БЕЗОПАСНОСТЬ', en: 'SAFETY' },
      tip: {
        ru: 'Сначала определи, где находится изменение. Не используй <code>reset --hard</code> как универсальную кнопку отмены.',
        en: 'First identify where the change lives. Do not treat <code>reset --hard</code> as a universal undo button.'
      },
      code: 'git restore app.js                 # discard unstaged change\ngit restore --staged app.js        # unstage, keep file change\ngit revert <commit>                 # new commit that reverses history\n\ngit reset --soft HEAD~1            # move local branch, keep staged work\n# git reset --hard ... can destroy uncommitted work',
      explain: {
        ru: '<p><code>restore</code> работает с файлами, <code>revert</code> безопасно отменяет опубликованный commit новым commit, а <code>reset</code> передвигает ссылку ветки и требует понимания режима.</p><p>Перед отменой снова запусти <code>git status</code> и при сомнении сохрани копию или создай временную ветку.</p>',
        en: '<p><code>restore</code> works with files, <code>revert</code> safely reverses a published commit with a new commit, and <code>reset</code> moves a branch reference and requires understanding its mode.</p><p>Run <code>git status</code> again before undoing. If unsure, make a backup or temporary branch.</p>'
      },
      practice: {
        ru: 'В учебном репозитории отдельно отмени незастейдженный файл, убери файл из staging и отмени commit через revert.',
        en: 'In a practice repository, discard an unstaged edit, unstage a file, and reverse a commit with revert.'
      },
      checklist: [
        { ru: 'Сначала определяю состояние изменения', en: 'I identify the change state first' },
        { ru: 'Для опубликованной истории выбираю revert', en: 'I choose revert for published history' },
        { ru: 'Не запускаю destructive reset без проверки', en: 'I do not run destructive reset without inspection' }
      ],
      docs: [gitDocs.restore, gitDocs.revert, { label: 'git reset', url: 'https://git-scm.com/docs/git-reset' }]
    },
    {
      id: 'block-git-gitignore',
      title: { ru: '.gitignore до первого git add', en: '.gitignore before the first git add' },
      badge: { ru: 'ВАЖНО', en: 'IMPORTANT' },
      tip: {
        ru: '<code>.gitignore</code> предотвращает добавление неотслеживаемых файлов. Он не удаляет из истории уже отслеживаемые файлы.',
        en: '<code>.gitignore</code> prevents untracked files from being added. It does not remove already tracked files from history.'
      },
      code: '# .gitignore\nnode_modules/\ndist/\n.env\n.env.*\n!.env.example\n*.log\n.DS_Store\n\n# Diagnose a rule\ngit check-ignore -v .env\n# Stop tracking without deleting locally\ngit rm --cached .env',
      explain: {
        ru: '<p>Создай ignore-файл до массового <code>git add .</code>. Секрет, который уже попал в commit, нужно считать раскрытым: удалить его из текущего состояния недостаточно, ключ следует отозвать и заменить.</p><p>Не игнорируй lock-файл приложения автоматически: обычно он фиксирует воспроизводимые версии зависимостей.</p>',
        en: '<p>Create ignore rules before a broad <code>git add .</code>. Treat a secret that reached a commit as exposed: deleting the current copy is not enough; revoke and replace it.</p><p>Do not automatically ignore an application lockfile; it usually records reproducible dependency versions.</p>'
      },
      practice: {
        ru: 'Добавь временный .env, проверь его через check-ignore и убедись, что status его не показывает.',
        en: 'Create a temporary .env, inspect its rule with check-ignore, and confirm status does not list it.'
      },
      checklist: [
        { ru: 'Создаю .gitignore до массового add', en: 'I create .gitignore before broad staging' },
        { ru: 'Не коммичу секреты и зависимости', en: 'I do not commit secrets or dependencies' },
        { ru: 'Понимаю разницу ignored и tracked', en: 'I understand ignored versus tracked' }
      ],
      docs: [gitDocs.ignore, { label: 'GitHub — removing sensitive data', url: 'https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository' }]
    },
    {
      id: 'block-git-branches',
      title: { ru: 'Ветки и переключение контекста', en: 'Branches and switching context' },
      badge: { ru: 'ОСНОВА', en: 'CORE' },
      tip: {
        ru: 'Ветка — лёгкая перемещаемая ссылка на commit, а не полная копия папки.',
        en: 'A branch is a lightweight movable reference to a commit, not a full directory copy.'
      },
      code: 'git branch\ngit switch -c feature/login\n# edit, add, commit\ngit switch main\ngit merge feature/login\ngit branch -d feature/login',
      explain: {
        ru: '<p><code>git switch -c</code> создаёт ветку от текущего commit и переключает HEAD. Незакоммиченные правки могут перейти вместе с тобой или помешать переключению.</p><p>Перед switch проверь status. Имя ветки описывает задачу, а main остаётся понятной интеграционной линией.</p>',
        en: '<p><code>git switch -c</code> creates a branch at the current commit and moves HEAD to it. Uncommitted edits may follow you or block switching.</p><p>Check status before switching. Name the branch after the task and keep main as a clear integration line.</p>'
      },
      practice: {
        ru: 'Создай feature-ветку, сделай один commit, вернись в main и объедини её.',
        en: 'Create a feature branch, make one commit, return to main, and merge it.'
      },
      checklist: [
        { ru: 'Понимаю, что ветка указывает на commit', en: 'I understand that a branch points to a commit' },
        { ru: 'Проверяю status перед switch', en: 'I check status before switching' },
        { ru: 'Могу создать, объединить и удалить ветку', en: 'I can create, merge, and delete a branch' }
      ],
      docs: [gitDocs.branch, { label: 'git branch', url: 'https://git-scm.com/docs/git-branch' }, gitDocs.merge]
    },
    {
      id: 'block-git-remote',
      title: { ru: 'Remote и upstream: адрес не равен файлам', en: 'Remote and upstream: an address is not your files' },
      badge: { ru: 'GITHUB', en: 'GITHUB' },
      tip: {
        ru: 'Remote хранит адрес другого репозитория. Добавление <code>origin</code> само по себе ничего не загружает.',
        en: 'A remote stores another repository address. Adding <code>origin</code> does not upload anything by itself.'
      },
      code: 'git remote -v\ngit remote add origin https://github.com/user/project.git\ngit remote get-url origin\ngit push -u origin main\ngit branch -vv',
      explain: {
        ru: '<p><code>origin</code> — обычное имя remote. <code>-u</code> связывает локальную ветку с upstream, после чего обычно достаточно <code>git push</code> и <code>git pull</code>.</p><p>GitHub-репозиторий должен существовать, а учётные данные должны иметь доступ. Проверь URL перед первым push.</p>',
        en: '<p><code>origin</code> is only a conventional remote name. <code>-u</code> records the upstream branch, after which plain <code>git push</code> and <code>git pull</code> usually suffice.</p><p>The GitHub repository must exist and your credentials need access. Verify the URL before the first push.</p>'
      },
      practice: {
        ru: 'Добавь remote в учебный проект, выведи его URL и проверь upstream через branch -vv.',
        en: 'Add a remote to a practice project, print its URL, and inspect upstream with branch -vv.'
      },
      checklist: [
        { ru: 'Знаю, что remote — это имя и URL', en: 'I know a remote is a name and URL' },
        { ru: 'Понимаю назначение upstream', en: 'I understand upstream tracking' },
        { ru: 'Проверяю remote перед push', en: 'I verify the remote before pushing' }
      ],
      docs: [gitDocs.remote, gitDocs.push]
    },
    {
      id: 'block-git-sync-workflow-2026',
      title: { ru: 'clone, fetch, pull, merge и rebase', en: 'clone, fetch, pull, merge, and rebase' },
      badge: { ru: 'СИНХРОНИЗАЦИЯ', en: 'SYNC' },
      tip: {
        ru: '<code>fetch</code> загружает ссылки и объекты без изменения твоей рабочей ветки. <code>pull</code> выполняет fetch и затем интеграцию.',
        en: '<code>fetch</code> downloads references and objects without changing your working branch. <code>pull</code> fetches and then integrates.'
      },
      code: 'git clone https://github.com/user/project.git\ngit fetch origin\ngit log --oneline --graph --decorate --all\ngit diff main..origin/main\n\n# Choose the policy deliberately\ngit pull --ff-only\n# or, when the team uses it:\ngit pull --rebase',
      explain: {
        ru: '<p><code>origin/main</code> — локально сохранённое представление удалённой ветки после fetch. <code>pull --ff-only</code> отказывается создавать merge commit, если история разошлась.</p><p>Merge сохраняет развилку истории, rebase переписывает локальные commits поверх новой базы. Не rebase опубликованные общие commits без договорённости.</p>',
        en: '<p><code>origin/main</code> is your locally stored view of the remote branch after fetch. <code>pull --ff-only</code> refuses to create a merge commit when histories diverge.</p><p>Merge preserves the branch shape; rebase rewrites local commits onto a new base. Do not rebase shared published commits without agreement.</p>'
      },
      practice: {
        ru: 'Сделай fetch, сравни main с origin/main и только потом выбери способ интеграции.',
        en: 'Fetch, compare main with origin/main, and only then choose an integration method.'
      },
      checklist: [
        { ru: 'Различаю fetch и pull', en: 'I distinguish fetch from pull' },
        { ru: 'Сравниваю ветки до интеграции', en: 'I compare branches before integration' },
        { ru: 'Понимаю разницу merge и rebase', en: 'I understand merge versus rebase' }
      ],
      docs: [gitDocs.fetch, gitDocs.pull, gitDocs.merge, { label: 'git rebase', url: 'https://git-scm.com/docs/git-rebase' }]
    },
    {
      id: 'block-git-push',
      title: { ru: 'Ежедневный цикл: review, commit, push', en: 'Daily loop: review, commit, push' },
      badge: { ru: 'ПРАКТИКА', en: 'PRACTICE' },
      tip: {
        ru: 'Push отправляет commits, а не просто текущие файлы. Незаписанные изменения не попадут на GitHub.',
        en: 'Push sends commits, not merely current files. Uncommitted changes do not reach GitHub.'
      },
      code: 'git status --short\ngit diff\ngit add <paths>\ngit diff --cached --stat\ngit diff --cached --check\ngit commit -m "fix: center mobile navigation"\ngit push\ngit status',
      explain: {
        ru: '<p>Рабочий цикл состоит из проверки, осознанного staging, commit и push. Если push отклонён из-за новых remote commits, не добавляй <code>--force</code> автоматически: сначала fetch и разберись с расхождением.</p><p><code>git status</code> после push подтверждает состояние только локальной рабочей папки; remote можно дополнительно проверить через GitHub или <code>git log</code>.</p>',
        en: '<p>The daily loop is review, intentional staging, commit, and push. If push is rejected because the remote has newer commits, do not add <code>--force</code> automatically: fetch and inspect the divergence first.</p><p><code>git status</code> after push confirms only the local working tree; verify the remote through GitHub or the log when needed.</p>'
      },
      practice: {
        ru: 'Пройди весь цикл на одном маленьком изменении и перед commit объясни каждую строку status.',
        en: 'Run the full loop for one small change and explain every status line before committing.'
      },
      checklist: [
        { ru: 'Проверяю изменения до add', en: 'I review changes before staging' },
        { ru: 'Проверяю staged snapshot до commit', en: 'I review the staged snapshot before committing' },
        { ru: 'Не использую force при непонятном отказе', en: 'I do not force-push when a rejection is unclear' }
      ],
      docs: [gitDocs.status, gitDocs.diff, gitDocs.push]
    },
    {
      id: 'block-git-stash',
      title: { ru: 'Stash и cherry-pick без потери работы', en: 'Stash and cherry-pick without losing work' },
      badge: { ru: 'ДОПОЛНИТЕЛЬНО', en: 'OPTIONAL' },
      tip: {
        ru: 'Stash — временное хранилище, а не замена commit. По умолчанию новые untracked-файлы в него не входят.',
        en: 'Stash is temporary storage, not a replacement for commits. New untracked files are excluded by default.'
      },
      code: 'git stash push -u -m "wip: login form"\ngit stash list\ngit stash show -p stash@{0}\ngit stash apply stash@{0}\n# drop only after checking the restored work\ngit stash drop stash@{0}\n\ngit cherry-pick <commit>',
      explain: {
        ru: '<p>Флаг <code>-u</code> включает untracked-файлы, но ignored-файлы всё равно не добавляются. <code>apply</code> оставляет запись stash, а <code>pop</code> пытается применить и удалить её.</p><p><code>cherry-pick</code> создаёт новый commit с изменениями выбранного commit; это не перенос ветки целиком.</p>',
        en: '<p><code>-u</code> includes untracked files, but ignored files remain excluded. <code>apply</code> keeps the stash entry; <code>pop</code> attempts to apply and remove it.</p><p><code>cherry-pick</code> creates a new commit from the selected commit changes; it does not move an entire branch.</p>'
      },
      practice: {
        ru: 'Спрячь tracked и untracked изменения, восстанови их через apply, проверь status и только потом удали stash.',
        en: 'Stash tracked and untracked work, restore it with apply, inspect status, and only then drop the stash.'
      },
      checklist: [
        { ru: 'Понимаю, что входит в stash', en: 'I understand what stash includes' },
        { ru: 'Проверяю результат до drop', en: 'I verify the result before dropping' },
        { ru: 'Использую cherry-pick для выбранного commit', en: 'I use cherry-pick for one selected commit' }
      ],
      docs: [gitDocs.stash, { label: 'git cherry-pick', url: 'https://git-scm.com/docs/git-cherry-pick' }]
    },
    {
      id: 'block-git-conflicts',
      title: { ru: 'Конфликт: прочитать, исправить, проверить', en: 'Conflict: inspect, resolve, verify' },
      badge: { ru: 'ВАЖНО', en: 'IMPORTANT' },
      tip: {
        ru: 'Конфликт означает, что Git не смог безопасно объединить изменения. Победителя выбирает человек по смыслу кода.',
        en: 'A conflict means Git could not combine changes safely. A person resolves it according to the intended code.'
      },
      code: '<<<<<<< HEAD\nconst theme = "dark";\n=======\nconst theme = "system";\n>>>>>>> feature/settings\n\n# After editing out the markers:\ngit add settings.js\ngit status\ngit commit            # merge\n# or: git rebase --continue',
      explain: {
        ru: '<p>Маркеры показывают две стороны, но правильный результат может включать обе или отличаться от обеих. Удали маркеры, проверь синтаксис и поведение, затем stage разрешённый файл.</p><p>Для отмены операции используй соответствующую команду: <code>git merge --abort</code>, <code>git rebase --abort</code> или <code>git cherry-pick --abort</code>.</p>',
        en: '<p>Markers show two sides, but the correct result may include both or differ from both. Remove markers, test syntax and behavior, then stage the resolved file.</p><p>Abort with the matching command: <code>git merge --abort</code>, <code>git rebase --abort</code>, or <code>git cherry-pick --abort</code>.</p>'
      },
      practice: {
        ru: 'Создай учебный конфликт в двух ветках, разреши его, запусти проверку проекта и заверши merge.',
        en: 'Create a practice conflict in two branches, resolve it, run the project checks, and finish the merge.'
      },
      checklist: [
        { ru: 'Не выбираю сторону вслепую', en: 'I do not choose a side blindly' },
        { ru: 'Удаляю маркеры и проверяю код', en: 'I remove markers and test the code' },
        { ru: 'Знаю команду abort для операции', en: 'I know the abort command for the operation' }
      ],
      docs: [gitDocs.merge, { label: 'GitHub — resolving conflicts', url: 'https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/addressing-merge-conflicts/resolving-a-merge-conflict-using-the-command-line' }]
    },
    {
      id: 'block-git-pull-conflict',
      title: { ru: 'Почему pull остановился', en: 'Why pull stopped' },
      badge: { ru: 'ДИАГНОСТИКА', en: 'DIAGNOSIS' },
      tip: {
        ru: 'Незакоммиченные изменения, расходящаяся история и настоящий merge conflict — разные ситуации с разными решениями.',
        en: 'Uncommitted edits, diverged history, and a real merge conflict are different situations with different fixes.'
      },
      code: 'git status\ngit fetch origin\ngit log --oneline --graph --decorate --all -12\ngit diff main..origin/main\n\n# Save local work first: commit or stash\ngit pull --ff-only\n# If a merge/rebase conflict starts, resolve it or abort it.',
      explain: {
        ru: '<p>Git может отказаться от pull, чтобы не перезаписать локальные файлы. Это ещё не конфликт с маркерами. Сначала сохрани работу commit или stash.</p><p>Если локальная и удалённая ветки разошлись, выбери merge или rebase по правилам проекта. Если уже началась операция и появились unmerged-файлы, разреши их или выполни abort.</p>',
        en: '<p>Git may refuse pull to avoid overwriting local files. That is not yet a marker conflict. Save the work with a commit or stash first.</p><p>If local and remote branches diverged, choose merge or rebase according to the project policy. If an operation has started and files are unmerged, resolve them or abort.</p>'
      },
      practice: {
        ru: 'По трём сообщениям Git определи: мешает рабочая папка, разошлась история или уже идёт конфликт.',
        en: 'Given three Git messages, identify whether the working tree blocks the pull, history diverged, or a conflict is active.'
      },
      checklist: [
        { ru: 'Не называю любой отказ pull конфликтом', en: 'I do not call every pull rejection a conflict' },
        { ru: 'Использую fetch для диагностики', en: 'I use fetch for diagnosis' },
        { ru: 'Сохраняю локальную работу перед интеграцией', en: 'I save local work before integration' }
      ],
      docs: [gitDocs.pull, gitDocs.fetch, gitDocs.status]
    },
    {
      id: 'block-git-viz',
      title: { ru: 'Чтение графа истории', en: 'Reading the history graph' },
      badge: { ru: 'СХЕМА', en: 'DIAGRAM' },
      tip: {
        ru: 'Граф показывает commits и ссылки на них. Он помогает понять расхождение раньше, чем ты начнёшь merge или rebase.',
        en: 'The graph shows commits and references to them. It reveals divergence before you start merging or rebasing.'
      },
      code: 'git log --oneline --graph --decorate --all\n\n*   a12f9c0 (HEAD -> main) Merge feature/search\n|\\\n| * 3d9b540 (feature/search) Add search input\n* | 2e18a71 Update navigation\n|/\n* 81c72bc Initial commit',
      explain: {
        ru: '<p><code>HEAD</code> показывает текущую позицию, имена веток и tags — ссылки на commits, а линии — родительские связи. Стрелка ветки двигается после нового commit.</p><p><code>--all</code> показывает доступные локальные ссылки, включая remote-tracking branches после fetch.</p>',
        en: '<p><code>HEAD</code> marks the current position; branch names and tags are commit references, while lines show parent relationships. A branch reference moves after a new commit.</p><p><code>--all</code> includes available local references, including remote-tracking branches after fetch.</p>'
      },
      practice: {
        ru: 'Нарисуй от руки граф своего репозитория и сверь его с log --graph.',
        en: 'Sketch your repository graph by hand and compare it with log --graph.'
      },
      checklist: [
        { ru: 'Нахожу HEAD и текущую ветку', en: 'I can locate HEAD and the current branch' },
        { ru: 'Вижу точку расхождения веток', en: 'I can see where branches diverged' },
        { ru: 'Различаю локальную и remote-tracking ветку', en: 'I distinguish local and remote-tracking branches' }
      ],
      docs: [gitDocs.log, gitDocs.book]
    },
    {
      id: 'block-git-scenarios',
      title: { ru: 'Три безопасных рабочих сценария', en: 'Three safe working scenarios' },
      badge: { ru: 'ШПАРГАЛКА', en: 'PLAYBOOK' },
      tip: {
        ru: 'Команды зависят от состояния. Не копируй сценарий, пока status и remote не совпадают с его предпосылками.',
        en: 'Commands depend on state. Do not copy a playbook until status and remote match its assumptions.'
      },
      code: '# New local project\ngit init\n# create .gitignore, then:\ngit add .\ngit diff --cached --check\ngit commit -m "feat: initial project"\n\n# Existing project\ngit status --short\ngit diff\ngit add <paths>\ngit commit -m "fix: describe the result"\ngit push\n\n# Before integrating remote work\ngit fetch origin\ngit log --oneline --graph --decorate --all\ngit pull --ff-only',
      explain: {
        ru: '<p>Новый проект сначала получает ignore-файл и локальный commit. Существующий проект начинается с status и diff. Синхронизация начинается с fetch и чтения графа.</p><p>Если предпосылка не выполнена — например, нет upstream или история разошлась — остановись и диагностируй, а не добавляй случайный флаг.</p>',
        en: '<p>A new project starts with ignore rules and a local commit. Existing work starts with status and diff. Synchronization starts with fetch and reading the graph.</p><p>If an assumption is false—there is no upstream or history diverged—stop and diagnose instead of adding a random flag.</p>'
      },
      practice: {
        ru: 'Для каждого сценария запиши его предпосылки и ожидаемый status после завершения.',
        en: 'For each playbook, write its assumptions and expected final status.'
      },
      checklist: [
        { ru: 'Начинаю с проверки состояния', en: 'I start by inspecting state' },
        { ru: 'Не смешиваю создание, commit и публикацию', en: 'I distinguish creation, commits, and publishing' },
        { ru: 'Останавливаюсь при неожиданном выводе', en: 'I stop when output is unexpected' }
      ],
      docs: [gitDocs.book, gitDocs.status]
    }
  ];

  gitLessons.forEach(definition => replaceLesson('sec-git', definition));

  [
    {
      id: 'block-git-github-create',
      title: { ru: 'GitHub CLI: вход и публикация приватного репозитория', en: 'GitHub CLI: sign in and publish a private repository' },
      badge: { ru: 'ТЕРМИНАЛ', en: 'TERMINAL' },
      tip: {
        ru: 'Не вставляй Personal Access Token в учебную веб-форму. Для интерактивной работы используй официальный GitHub CLI и вход через браузер.',
        en: 'Do not paste a Personal Access Token into a learning webpage. For interactive work, use the official GitHub CLI and browser sign-in.'
      },
      code: 'gh --version\ngh auth login\ngh auth status\ngh auth setup-git\n\n# Run from the existing local repository root\ngit status\ngh repo create my-project --private --source=. --remote=origin --push',
      explain: {
        ru: '<p><code>gh auth login</code> по умолчанию предлагает безопасный интерактивный поток через браузер. <code>gh auth status</code> проверяет текущий аккаунт, а <code>gh auth setup-git</code> настраивает Git на использование учётных данных GitHub CLI.</p><p><code>gh repo create ... --source=. --remote=origin --push</code> создаёт GitHub-репозиторий из текущего локального проекта, добавляет remote и отправляет commits. Команда не заменяет локальный commit.</p>',
        en: '<p><code>gh auth login</code> defaults to an interactive browser flow. <code>gh auth status</code> verifies the current account, while <code>gh auth setup-git</code> configures Git to use GitHub CLI credentials.</p><p><code>gh repo create ... --source=. --remote=origin --push</code> creates a GitHub repository from the current local project, adds a remote, and pushes commits. It does not replace a local commit.</p>'
      },
      practice: {
        ru: 'Проверь status и log, войди через gh, создай приватный учебный репозиторий и сверь origin.',
        en: 'Review status and log, sign in with gh, create a private practice repository, and verify origin.'
      },
      checklist: [
        { ru: 'Проверил gh auth status', en: 'I checked gh auth status' },
        { ru: 'Создал private-репозиторий из текущей папки', en: 'I created a private repository from the current folder' },
        { ru: 'Проверил origin и первый push', en: 'I verified origin and the first push' }
      ],
      docs: [
        { label: 'GitHub CLI — auth login', url: 'https://cli.github.com/manual/gh_auth_login' },
        { label: 'GitHub CLI — repo create', url: 'https://cli.github.com/manual/gh_repo_create' },
        { label: 'GitHub Docs — create repository', url: 'https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository' }
      ]
    },
    {
      id: 'block-git-github-upload',
      title: { ru: 'Проверка публикации и изменение видимости', en: 'Verify publishing and change visibility' },
      badge: { ru: 'GITHUB', en: 'GITHUB' },
      tip: {
        ru: 'Приватный репозиторий можно сделать публичным позже. Перед изменением видимости проверь секреты, историю и последствия.',
        en: 'A private repository can be made public later. Review secrets, history, and consequences before changing visibility.'
      },
      code: 'git remote -v\ngit branch -vv\ngit status\ngh repo view\ngh repo view --web\n\n# Only after reviewing the repository\ngh repo edit --visibility public --accept-visibility-change-consequences',
      explain: {
        ru: '<p><code>git remote -v</code> проверяет адрес, <code>git branch -vv</code> — upstream, а <code>gh repo view</code> — GitHub-репозиторий, связанный с текущей папкой.</p><p>Изменение видимости может раскрыть весь доступный код и историю и повлиять на forks, Actions и настройки защиты. Сначала убери секреты правильно и прочитай предупреждение CLI. Публичность не делает рабочую папку автоматически актуальной: на GitHub видны только отправленные commits.</p>',
        en: '<p><code>git remote -v</code> verifies the URL, <code>git branch -vv</code> the upstream, and <code>gh repo view</code> the GitHub repository associated with the current folder.</p><p>A visibility change can expose available code and history and affect forks, Actions, and protection settings. Remove secrets correctly and read the CLI warning first. Public visibility does not upload your working tree; GitHub shows pushed commits.</p>'
      },
      practice: {
        ru: 'Проверь связку local → origin → upstream → GitHub и объясни, какие данные станут видимы после публикации.',
        en: 'Verify local → origin → upstream → GitHub and explain what becomes visible after publication.'
      },
      checklist: [
        { ru: 'Проверил remote, upstream и GitHub-страницу', en: 'I verified the remote, upstream, and GitHub page' },
        { ru: 'Понимаю, что private можно изменить позже', en: 'I understand that private can be changed later' },
        { ru: 'Проверил историю на секреты до public', en: 'I checked history for secrets before going public' }
      ],
      docs: [
        { label: 'GitHub CLI — repo view', url: 'https://cli.github.com/manual/gh_repo_view' },
        { label: 'GitHub CLI — repo edit', url: 'https://cli.github.com/manual/gh_repo_edit' },
        { label: 'GitHub Docs — repository visibility', url: 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility' }
      ]
    }
  ].forEach(definition => replaceLesson('sec-github', definition));

  [
    {
      id: 'mistakes-lesson-1',
      title: { ru: 'HTML: опасные упрощения новичка', en: 'HTML: beginner shortcuts that cause problems' },
      badge: { ru: 'ПРОВЕРКА', en: 'REVIEW' },
      tip: {
        ru: 'HTML выбирают по смыслу и поведению. Абсолютное правило обычно хуже понятного критерия.',
        en: 'Choose HTML by meaning and behavior. A clear criterion is usually better than an absolute slogan.'
      },
      code: '<button type="button">Save</button>\n<img src="chart.png" alt="Sales rose from 12 to 18">\n<h1>Account settings</h1>\n<h2>Notifications</h2>',
      explain: {
        ru: '<p>Используй нативную <code>button</code> для действия, осмысленный <code>alt</code> для информативного изображения и CSS для отступов. Декоративному изображению нужен пустой <code>alt=""</code>.</p><p>Один ясный <code>h1</code> — хороший практический default, но проверяй прежде всего логичную иерархию заголовков, а не запоминай запрет без контекста.</p>',
        en: '<p>Use a native <code>button</code> for actions, meaningful <code>alt</code> for informative images, and CSS for spacing. A decorative image needs empty <code>alt=""</code>.</p><p>One clear <code>h1</code> is a useful practical default, but verify the heading hierarchy rather than memorizing a context-free prohibition.</p>'
      },
      practice: {
        ru: 'Проверь одну страницу клавиатурой и по очереди объясни назначение button, alt и каждого заголовка.',
        en: 'Test one page with the keyboard and explain the purpose of each button, alt text, and heading.'
      },
      checklist: [
        { ru: 'Использую нативные интерактивные элементы', en: 'I use native interactive elements' },
        { ru: 'Различаю информативные и декоративные изображения', en: 'I distinguish informative and decorative images' },
        { ru: 'Строю логичную иерархию заголовков', en: 'I build a logical heading hierarchy' }
      ],
      docs: [
        { label: 'MDN — button', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button' },
        { label: 'W3C WAI — images', url: 'https://www.w3.org/WAI/tutorials/images/' },
        { label: 'W3C WAI — headings', url: 'https://www.w3.org/WAI/tutorials/page-structure/headings/' }
      ]
    },
    {
      id: 'mistakes-lesson-2',
      title: { ru: 'CSS: box model, cascade и positioning', en: 'CSS: box model, cascade, and positioning' },
      badge: { ru: 'ПРОВЕРКА', en: 'REVIEW' },
      tip: {
        ru: 'Не лечи CSS магическими строками. Сначала выясни, какая модель и какой containing block реально используются.',
        en: 'Do not fix CSS with magic lines. First identify the actual box model and containing block.'
      },
      code: '*, *::before, *::after { box-sizing: border-box; }\n\n.card { width: 18rem; padding: 1rem; }\n.dialog { position: fixed; inset: 0; }\n.badge { position: absolute; inset: 0.5rem 0.5rem auto auto; }',
      explain: {
        ru: '<p><code>border-box</code> часто удобно задавать всему документу, но это осознанная базовая настройка, а не обязательная «первая строка CSS». <code>!important</code> иногда нужен для контролируемых override-слоёв, но не должен скрывать непонятную каскадную причину.</p><p>Абсолютно позиционированный элемент ищет containing block по правилам CSS; ближайший <code>position: relative</code> — распространённый способ его задать, но не единственный.</p>',
        en: '<p>Applying <code>border-box</code> document-wide is often useful, but it is a deliberate baseline rather than a mandatory “first line of CSS.” <code>!important</code> can serve controlled override layers, but should not hide an unexplained cascade problem.</p><p>An absolutely positioned element finds its containing block according to CSS rules; a nearby <code>position: relative</code> is common, not the only possibility.</p>'
      },
      practice: {
        ru: 'В DevTools найди computed box model и containing block двух позиционированных элементов.',
        en: 'Use DevTools to identify the computed box model and containing block for two positioned elements.'
      },
      checklist: [
        { ru: 'Понимаю content-box и border-box', en: 'I understand content-box and border-box' },
        { ru: 'Ищу причину в каскаде до !important', en: 'I inspect the cascade before using !important' },
        { ru: 'Могу найти containing block', en: 'I can identify the containing block' }
      ],
      docs: [
        { label: 'MDN — box-sizing', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/box-sizing' },
        { label: 'MDN — containing block', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_display/Containing_block' },
        { label: 'MDN — cascade', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Cascade' }
      ]
    }
  ].forEach(definition => replaceLesson('sec-mistakes', definition));

  [
    {
      id: 'block-semantic',
      code: {
        ru: '<header>...</header>\n<nav aria-label="Основная навигация">...</nav>\n<main id="main-content">\n  <article>...</article>\n</main>\n<footer>...</footer>',
        en: '<header>...</header>\n<nav aria-label="Primary navigation">...</nav>\n<main id="main-content">\n  <article>...</article>\n</main>\n<footer>...</footer>'
      }
    },
    {
      id: 'block-html-a11y-foundations-2026',
      code: {
        ru: '<button type="button" aria-label="Закрыть диалог">×</button>\n\n<a href="/settings">Настройки</a>\n\n<nav aria-label="Главная навигация">...</nav>',
        en: '<button type="button" aria-label="Close dialog">×</button>\n\n<a href="/settings">Settings</a>\n\n<nav aria-label="Primary navigation">...</nav>'
      }
    },
    {
      id: 'block-html-a11y-forms-2026',
      code: {
        ru: '<label for="email">Email</label>\n<input id="email" name="email" type="email"\n  required aria-describedby="email-help email-error">\n<p id="email-help">Нужен для ответа на заявку.</p>\n<p id="email-error" role="alert">Введите корректный email.</p>',
        en: '<label for="email">Email</label>\n<input id="email" name="email" type="email"\n  required aria-describedby="email-help email-error">\n<p id="email-help">We use this to reply to your request.</p>\n<p id="email-error" role="alert">Enter a valid email address.</p>'
      }
    },
    {
      id: 'block-js-values-operators-2026',
      code: {
        ru: 'Number("42")        // 42\nString(42)          // "42"\nBoolean(0)          // false\n\n5 === "5"          // false: разные типы\n5 == "5"           // true: неявное приведение\nnull ?? "fallback" // "fallback"\n0 || 10             // 10\n0 ?? 10             // 0',
        en: 'Number("42")        // 42\nString(42)          // "42"\nBoolean(0)          // false\n\n5 === "5"          // false: different types\n5 == "5"           // true: implicit coercion\nnull ?? "fallback" // "fallback"\n0 || 10             // 10\n0 ?? 10             // 0'
      }
    },
    {
      id: 'block-js-security-2026',
      code: {
        ru: 'const message = document.createElement("p");\nmessage.textContent = userInput; // текст, не HTML\ncontainer.replaceChildren(message);\n\n// Опасно для недоверенных строк:\n// container.innerHTML = userInput;',
        en: 'const message = document.createElement("p");\nmessage.textContent = userInput; // text, not HTML\ncontainer.replaceChildren(message);\n\n// Dangerous for untrusted strings:\n// container.innerHTML = userInput;'
      }
    },
    {
      id: 'block-js-browser-apis-2026',
      code: {
        ru: 'const url = new URL(location.href);\nconst page = Number(url.searchParams.get("page") ?? 1);\n\nif ("IntersectionObserver" in window) {\n  const observer = new IntersectionObserver(entries => {\n    // Реагируем на видимость, а не на каждый scroll\n  });\n}',
        en: 'const url = new URL(location.href);\nconst page = Number(url.searchParams.get("page") ?? 1);\n\nif ("IntersectionObserver" in window) {\n  const observer = new IntersectionObserver(entries => {\n    // React to visibility instead of every scroll event\n  });\n}'
      }
    },
    {
      id: 'block-ts-declarations-2026',
      code: {
        ru: '// legacy-lib.d.ts\ndeclare module "legacy-lib" {\n  export interface Options { verbose?: boolean; }\n  export function run(input: string, options?: Options): Promise<number>;\n}\n\n// Если пакет уже имеет типы, этот файл не нужен.',
        en: '// legacy-lib.d.ts\ndeclare module "legacy-lib" {\n  export interface Options { verbose?: boolean; }\n  export function run(input: string, options?: Options): Promise<number>;\n}\n\n// This file is unnecessary when the package already ships types.'
      }
    },
    {
      id: 'block-react-state-structure-2026',
      code: {
        ru: 'function Cart({ items }) {\n  const [discount, setDiscount] = useState(0);\n  const subtotal = items.reduce((sum, item) => sum + item.price, 0);\n  const total = subtotal - discount; // вычисляем, не синхронизируем effect-ом\n\n  return <output>{total}</output>;\n}',
        en: 'function Cart({ items }) {\n  const [discount, setDiscount] = useState(0);\n  const subtotal = items.reduce((sum, item) => sum + item.price, 0);\n  const total = subtotal - discount; // derive; do not synchronize with an Effect\n\n  return <output>{total}</output>;\n}'
      }
    },
    {
      id: 'block-react-effects-guidance-2026',
      code: {
        ru: 'function Search({ products, query }) {\n  const visible = products.filter(product =>\n    product.name.toLowerCase().includes(query.toLowerCase())\n  ); // вычисление во время render\n\n  return <ProductList products={visible} />;\n}\n\n// Effect уместен для подписки, таймера, сети или browser API.',
        en: 'function Search({ products, query }) {\n  const visible = products.filter(product =>\n    product.name.toLowerCase().includes(query.toLowerCase())\n  ); // calculate during render\n\n  return <ProductList products={visible} />;\n}\n\n// An Effect fits a subscription, timer, network, or browser API.'
      }
    },
    {
      id: 'block-react-state-reset-2026',
      code: {
        ru: 'function Messenger({ contact }) {\n  return <Chat key={contact.id} contact={contact} />;\n}\n\n// При смене contact.id React создаст новый Chat\n// и сбросит его локальный state.',
        en: 'function Messenger({ contact }) {\n  return <Chat key={contact.id} contact={contact} />;\n}\n\n// When contact.id changes, React creates a new Chat\n// and resets its local state.'
      }
    },
    {
      id: 'block-mistakes-scope',
      code: {
        ru: '.tooltip { position: relative; z-index: 10; }\n.grid-item { z-index: 2; /* flex/grid item */ }\n.card { overflow: hidden; /* может обрезать tooltip */ }',
        en: '.tooltip { position: relative; z-index: 10; }\n.grid-item { z-index: 2; /* flex/grid item */ }\n.card { overflow: hidden; /* may clip the tooltip */ }'
      }
    },
    {
      id: 'block-mistakes-events',
      code: {
        ru: 'const handleClick = event => {\n  console.log(event.currentTarget);\n};\n\nbutton.addEventListener("click", handleClick);\nbutton.removeEventListener("click", handleClick);\n\n// Другая функция — обработчик не снимется:\nbutton.removeEventListener("click", () => {});',
        en: 'const handleClick = event => {\n  console.log(event.currentTarget);\n};\n\nbutton.addEventListener("click", handleClick);\nbutton.removeEventListener("click", handleClick);\n\n// A different function object does not remove the listener:\nbutton.removeEventListener("click", () => {});'
      }
    },
    {
      id: 'block-devops-web-foundations-2026',
      code: {
        ru: 'browser\n  │ DNS: app.example.com → 203.0.113.10\n  │ TLS: проверка сертификата и шифрование\n  ▼\nreverse proxy :443\n  │ Host / path / headers\n  ▼\napplication :3000\n  │\n  ▼\ndatabase (не открыта в интернет)',
        en: 'browser\n  │ DNS: app.example.com → 203.0.113.10\n  │ TLS: certificate verification and encryption\n  ▼\nreverse proxy :443\n  │ Host / path / headers\n  ▼\napplication :3000\n  │\n  ▼\ndatabase (not exposed to the internet)'
      }
    },
    {
      id: 'block-devops-observability-release-2026',
      code: {
        ru: 'GET /live   → процесс отвечает\nGET /ready  → приложение готово принимать трафик\n\nLogs    → что произошло в конкретном запросе\nMetrics → сколько и насколько часто\nTraces  → где прошло время между сервисами\n\nDeploy → smoke test → gradual traffic → monitor → rollback if needed',
        en: 'GET /live   → the process responds\nGET /ready  → the application is ready for traffic\n\nLogs    → what happened in one request\nMetrics → how much and how often\nTraces  → where time was spent across services\n\nDeploy → smoke test → gradual traffic → monitor → rollback if needed'
      }
    }
  ].forEach(item => replaceCode(item.id, item.code));

  [
    {
      id: 'block-images',
      replacements: [
        [
          { ru: 'браузер загрузит картинку, только когда она появится в зоне видимости.', en: 'browser loads the image, only when it enters the viewport.' },
          { ru: 'браузер сам решает момент загрузки и обычно откладывает ресурс, пока он не приблизится к области просмотра.', en: 'the browser decides when to fetch and usually defers the resource until it approaches the viewport.' }
        ],
        [
          { ru: 'loading="lazy" — для всех картинок ниже первого экрана', en: 'loading="lazy" — for all images below the first screen' },
          { ru: 'loading="lazy" — для подходящих картинок вне первого экрана', en: 'loading="lazy" — for suitable images outside the first screen' }
        ]
      ]
    },
    {
      id: 'block-details-dialog',
      replacements: [[
        { ru: 'Любая её кнопка автоматически закрывает диалог', en: 'Any button inside it automatically closes the dialog' },
        { ru: 'Submit-кнопка этой формы закрывает диалог', en: 'A submit button in this form closes the dialog' }
      ]]
    },
    {
      id: 'block-iframe',
      replacements: [[
        { ru: 'loading="lazy" — карта и видео грузятся только при скролле', en: 'loading="lazy" — map and video load only on scroll' },
        { ru: 'loading="lazy" — браузер может отложить тяжёлый iframe до приближения к экрану', en: 'loading="lazy" — the browser may defer a heavy iframe until it approaches the viewport' }
      ]]
    },
    {
      id: 'block-boxmodel',
      replacements: [
        [
          { ru: '— ставь всегда!', en: '— always use it.' },
          { ru: '— часто удобная базовая настройка.', en: '— often a useful baseline.' }
        ],
        [
          { ru: 'box-sizing: border-box — первая строка любого CSS', en: 'box-sizing: border-box — the first line of any CSS' },
          { ru: 'box-sizing: border-box — осознанно задаю для проекта', en: 'box-sizing: border-box — a deliberate project baseline' }
        ]
      ]
    },
    {
      id: 'block-conditions',
      replacements: [[
        { ru: 'Всегда используй === (строгое), а не == (нестрогое)', en: 'Always use === (strict), not == (loose)' },
        { ru: 'По умолчанию используй ===; == оставляй только для осознанного приведения типов', en: 'Use === by default; reserve == for intentional coercion' }
      ]]
    },
    {
      id: 'block-async',
      replacements: [
        [
          { ru: '// await работает только внутри async функции!', en: '// await works only inside async functions!' },
          { ru: '// await работает в async-функции и на верхнем уровне ES-модуля', en: '// await works in an async function and at the top level of an ES module' }
        ],
        [
          { ru: 'await — только внутри async функции!', en: 'await — only inside async functions!' },
          { ru: 'await — внутри async-функции или на верхнем уровне ES-модуля', en: 'await — inside an async function or at the top level of an ES module' }
        ]
      ]
    },
    {
      id: 'block-react-lists',
      replacements: [[
        { ru: 'Никогда не используй индекс массива как key.', en: 'Never use the array index as a key.' },
        { ru: 'Индекс массива — плохой key для списка, который меняет порядок или состав; для полностью статичного списка он допустим.', en: 'An array index is a poor key when a list can reorder or change; it is acceptable for a truly static list.' }
      ]]
    },
    {
      id: 'block-linux-packagemanagers',
      replacements: [[
        { ru: 'apt update — всегда запускай перед install, иначе поставишь устаревшую версию.', en: 'apt update — always run before install, otherwise you may install an outdated version.' },
        { ru: 'apt update обновляет индекс пакетов; запускай его, когда индекс устарел. Для других дистрибутивов используй их рекомендуемый полный сценарий обновления.', en: 'apt update refreshes package metadata; run it when that metadata is stale. For other distributions, follow their recommended full upgrade workflow.' }
      ]]
    },
    {
      id: 'block-vite-basics',
      replacements: [[
        { ru: 'Изменил файл — браузер обновляет только этот модуль, не перезагружая страницу.', en: 'Changed a file — the browser updates only that module, without reloading the page.' },
        { ru: 'При поддерживаемом изменении Vite обновляет модуль без полной перезагрузки; в остальных случаях делает обычный reload.', en: 'For supported changes, Vite updates a module without a full reload; otherwise it falls back to a normal reload.' }
      ]]
    },
    {
      id: 'block-ts-react',
      replacements: [[
        { ru: 'Коммерческий React-код почти всегда на TypeScript.', en: 'Commercial React code is almost always in TypeScript.' },
        { ru: 'Во многих React-проектах используют TypeScript, но выбор зависит от команды и проекта.', en: 'Many React projects use TypeScript, but the choice depends on the team and project.' }
      ]]
    },
    {
      id: 'block-sql-crud',
      replacements: [
        [
          { ru: 'ВСЕГДА используй WHERE!', en: 'ALWAYS use WHERE!' },
          { ru: 'Обычно ограничивай UPDATE через WHERE.', en: 'Usually constrain UPDATE with WHERE.' }
        ],
        [
          { ru: 'Тоже всегда используй WHERE!', en: 'Also always use WHERE!' },
          { ru: 'Обычно ограничивай DELETE через WHERE.', en: 'Usually constrain DELETE with WHERE.' }
        ],
        [
          { ru: 'Я ВСЕГДА пишу WHERE в UPDATE/DELETE, иначе изменится всё!', en: 'I ALWAYS write WHERE in UPDATE/DELETE, otherwise everything changes!' },
          { ru: 'Перед массовым UPDATE/DELETE осознанно проверяю область изменения', en: 'I deliberately verify the affected set before a bulk UPDATE/DELETE' }
        ]
      ]
    },
    {
      id: 'block-node-access-refresh',
      replacements: [[
        { ru: 'Refresh живёт дольше, но хранится только в httpOnly cookie, недоступной JS/XSS.', en: 'Refresh lives longer, but is stored only in an httpOnly cookie unavailable to JS/XSS.' },
        { ru: 'Refresh живёт дольше; httpOnly cookie не даёт JavaScript напрямую прочитать его, но приложение всё равно защищают от XSS и CSRF.', en: 'Refresh lives longer; an httpOnly cookie prevents direct JavaScript reads, but the application still needs XSS and CSRF defenses.' }
      ]]
    },
    {
      id: 'block-devops-server',
      replacements: [
        [
          { ru: '— это просто компьютер, который всегда включён и отвечает на запросы из интернета.', en: 'is just a computer that is always on and responds to requests from the internet.' },
          { ru: '— программа или система, которая принимает запросы и отдаёт ответы; она может работать постоянно, запускаться в контейнере или создаваться по запросу в serverless-среде.', en: 'is software or a system that accepts requests and returns responses; it may run continuously, inside a container, or on demand in a serverless environment.' }
        ],
        [
          { ru: 'Понимаю: сервер — всегда включённый компьютер, отвечающий на запросы', en: 'I understand: a server is an always-on computer responding to requests' },
          { ru: 'Понимаю: сервер принимает запрос и формирует ответ', en: 'I understand that a server accepts a request and produces a response' }
        ]
      ]
    }
  ].forEach(item => replaceCopy(item.id, item.replacements));

  window.WebDevGymCurriculumCorrections.version = '2026.12.04';
  window.WebDevGymCurriculumCorrections.correctedLessonIds.push(
    ...gitLessons.map(item => item.id),
    'block-git-github-create',
    'block-git-github-upload',
    'mistakes-lesson-1',
    'mistakes-lesson-2'
  );
})();

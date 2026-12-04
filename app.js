'use strict';

const main = document.querySelector('#main');
const page = document.body.dataset.page;
const pad = number => String(number).padStart(2, '0');
const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const lessonUrl = id => 'lesson.html?id=' + encodeURIComponent(id);
const hasLesson = id => lessons.some(lesson => lesson.id === id);
const query = new URLSearchParams(location.search);
const lessonById = id => lessons.find(lesson => lesson.id === id);
function readStored(key, storage = 'localStorage') {
  try { return JSON.parse(window[storage].getItem(key)); } catch { return null; }
}
function writeStored(key, value, storage = 'localStorage') {
  try { window[storage].setItem(key, JSON.stringify(value)); } catch { /* Storage is optional. */ }
}
const lastLesson = hasLesson(query.get('from')) ? query.get('from') : null;

function arrow(direction = 'right') {
  const paths = {
    right: 'M3 12h17m-6-6 6 6-6 6', left: 'M21 12H4m6-6-6 6 6 6',
    down: 'M12 3v17m-6-6 6 6 6-6', replay: 'M4 10a8 8 0 1 1 1 7M4 4v6h6'
  };
  return `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[direction]}"/></svg>`;
}

function markNavigation(selector) {
  document.querySelector(selector).setAttribute('aria-current', 'page');
}

function renderIndex() {
  document.title = 'Cipher Atlas · An illustrated cryptography course';
  markNavigation('.index-nav');
  main.innerHTML = `<div class="wrap"><section class="hero" aria-labelledby="hero-title">
    <div class="hero-copy"><h1 id="hero-title"><span>Cryptography,</span><em>illustrated.</em></h1>
    <p>For software and platform engineers who read service logs, edit configuration, and run documented commands. Follow an HTTPS request through a post-quantum TLS change.</p>
    <div class="hero-actions"><a class="button primary" href="${lessonUrl(coreLessons[0])}">Start learning ${arrow()}</a>
    <a class="text-action" href="#chapters">Browse units ${arrow('down')}</a></div></div>
    <figure class="disk-figure"><img class="disk-image" src="assets/cipher-disk.webp" width="1280" height="853" alt="A brass cipher disk with two engraved alphabet rings." fetchpriority="high">
    <i class="crosshair top" aria-hidden="true"></i><i class="crosshair bottom" aria-hidden="true"></i><figcaption>Fig. 01 / Cipher disk</figcaption></figure>
    </section>
    <section class="course-index" id="chapters" aria-labelledby="outline-title">
      <div class="index-heading"><h2 id="outline-title">Course outline</h2><span>${courseUnits.length} units</span></div>
      <p class="route-intro">You maintain atlas.example. Follow its HTTPS connection from a single record to a hybrid TLS rollout. Then apply NSA’s guidance to a national security system. Open a unit for its lessons and optional experiments.</p>
      <details id="placement" class="disclosure"><summary>Check where to start</summary><div id="entry-practice"></div></details>
      ${courseUnits.map((unit, i) => `<details class="chapter" id="unit-${i + 1}"${i === 0 ? ' open' : ''}><summary>
        <span class="chapter-number">${pad(i + 1)}</span><h3>${escapeHTML(unit.title)}</h3><span class="chapter-description">${escapeHTML(unit.outcome)}</span><i class="plus" aria-hidden="true"></i>
        </summary><ol class="lesson-menu">${unit.core.map((id, j) => `<li><a href="${lessonUrl(id)}">
          <span class="lesson-number">${i + 1}.${j + 1}</span><span>${escapeHTML(lessonById(id).title)}</span>${arrow()}</a></li>`).join('')}</ol>
        ${unit.optional.length ? `<div class="unit-extra"><h4>Optional reading and experiments</h4>
          ${unit.optionalIntro ? `<p>${escapeHTML(unit.optionalIntro)}</p>` : ''}
          <ul class="context-links">${unit.optional.map(id => `<li><a href="${lessonUrl(id)}">${escapeHTML(lessonById(id).title)}</a></li>`).join('')}</ul></div>` : ''}
      </details>`).join('')}
    </section></div>`;
  mountPractice(main.querySelector('#entry-practice'), placementPractice);
  openIndexAnchor();
}

function openIndexAnchor() {
  const fragment = location.hash.slice(1);
  // Older course links used topic chapters and a separate starting section.
  const previousAnchors = {start: 'chapters', 'chapter-1': 'unit-1', 'chapter-2': 'unit-2',
    'chapter-3': 'unit-2', 'chapter-4': 'unit-3', 'chapter-5': 'unit-3', 'chapter-6': 'unit-5'};
  const target = document.getElementById(fragment) || document.getElementById(previousAnchors[fragment]);
  if (!target) return;
  const disclosure = target.closest('details');
  if (disclosure) disclosure.open = true;
  target.scrollIntoView();
}

function renderLesson(lesson) {
  const unitIndex = courseUnits.findIndex(unit => unit.core.includes(lesson.id) || unit.optional.includes(lesson.id));
  const unit = courseUnits[unitIndex];
  const optional = unit.optional.includes(lesson.id);
  const sequence = optional ? unit.optional : coreLessons;
  const position = sequence.indexOf(lesson.id);
  const following = lessonById(sequence[position + 1]);
  const prior = lessonById(sequence[position - 1]);
  const outlineUrl = 'index.html#unit-' + (unitIndex + 1);
  const locationLabel = optional ? 'Optional' : 'Lesson ' + (unitIndex + 1) + '.' + (unit.core.indexOf(lesson.id) + 1);
  const practice = lessonPractice[lesson.id];
  const assignedCase = lesson.id === 'pilot-review' ? Number(query.get('case')) - 1 : null;
  const related = lessonContext[lesson.id] || [];
  const reading = lessonReadings[lesson.id];
  const referenceFrom = encodeURIComponent(lesson.id);
  document.title = `${lesson.title} · Cipher Atlas`;
  document.querySelector('.ref-nav').href = 'reference.html?from=' + referenceFrom;
  main.innerHTML = `<article class="reader">
    <div class="reader-path"><a class="back-link" href="${outlineUrl}">${arrow('left')} Course outline</a>
    <span>Unit ${unitIndex + 1} · ${escapeHTML(unit.title)} <i>/</i> ${locationLabel}</span></div>
    <header class="lesson-header"><h1>${escapeHTML(lesson.title)}</h1><p>${escapeHTML(lesson.intro)}</p>
    ${practiceLinks(related)}
    </header>
    <section id="activity" class="activity activity-${lesson.id}" aria-labelledby="activity-title"></section>
    ${practice && !lesson.recipe?.prediction ? '<section id="practice" class="practice" aria-labelledby="practice-title"></section>' : ''}
    ${lesson.id === 'elliptic-curves' ? renderCurveDerivation() : ''}
    <details id="explanation" class="disclosure"><summary>How it works</summary><div class="notes">
    ${lesson.steps.map(([title, body]) => `<section><h3>${escapeHTML(title)}</h3><p>${escapeHTML(body)}</p></section>`).join('')}
    <aside><h3>${escapeHTML(lesson.callout[0])}</h3><p>${escapeHTML(lesson.callout[1])}</p></aside>
    ${reading ? `<p class="reading-task">${escapeHTML(reading[0])} <a href="${reading[2]}">${escapeHTML(reading[1])}</a></p>` : ''}
    <p class="sources">Read further ${lesson.refs.map(id => `<a href="${sources[id][1]}">${escapeHTML(sources[id][0])}</a>`).join('')}</p></div></details>
    ${lesson.recipe ? renderRecipe(lesson.recipe) : ''}
    <footer class="lesson-pager"><div class="reader-links">
    ${prior ? `<a class="previous-lesson" href="${lessonUrl(prior.id)}" aria-label="Previous lesson, ${escapeHTML(prior.title)}">${arrow('left')} Previous</a>` : ''}
    <a class="next-lesson" href="${following ? lessonUrl(following.id) : outlineUrl}">${following ? `<span>${optional ? 'Next optional lesson' : 'Next'} · ${escapeHTML(following.title)}</span>` : 'Return to course outline'} ${arrow()}</a></div></footer>
    </article>`;
  const activity = main.querySelector('#activity');
  mountLessonActivity(activity, lesson.id);
  if (practice) mountPractice(main.querySelector('#practice'), practice, assignedCase);
  if (lesson.id === 'elliptic-curves') mountPractice(main.querySelector('#curve-practice'), curvePractice);
  if (location.hash) openIndexAnchor();
  if (!diagramMotionLessons.has(lesson.id)) return;
  const motionKey = 'cipher-atlas-diagram-motion';
  activity.insertAdjacentHTML('beforeend', '<button type="button" class="diagram-motion">Diagram motion</button>');
  const motion = activity.querySelector('.diagram-motion');
  function setMotion(enabled) {
    activity.dataset.diagramMotion = enabled ? 'on' : 'off';
    motion.setAttribute('aria-pressed', String(enabled));
    motion.textContent = 'Diagram motion · ' + (enabled ? 'on' : 'off');
  }
  setMotion(readStored(motionKey) !== false);
  motion.addEventListener('click', () => {
    const enabled = activity.dataset.diagramMotion === 'off';
    setMotion(enabled);
    writeStored(motionKey, enabled);
  });
}
function renderReference() {
  main.innerHTML = `
    <article class="reader reference-page">
      <header class="lesson-header">
        ${lastLesson ? `<a class="back-link" href="${lessonUrl(lastLesson)}${lastLesson === 'pilot-review' ? '#practice' : ''}">${arrow('left')} Back to lesson</a>` : `<a class="back-link" href="index.html#chapters">${arrow('left')} Course outline</a>`}
        <h1 tabindex="-1">Reference</h1>
        <p>Match algorithms to their roles, look up terms, and read the standards.</p>
      </header>
      <section aria-labelledby="reference-map">
        <h2 id="reference-map">What changes with PQC?</h2>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Algorithm roles and quantum impact">
          <table>
            <thead><tr><th scope="col">Today</th><th scope="col">Purpose</th><th scope="col">Quantum impact and migration</th></tr></thead>
            <tbody>
              <tr><th scope="row">DH, ECDH</th><td>Key establishment</td><td>Shor threatens discrete logarithms. Use protocol-defined ML-KEM or a standardized hybrid.</td></tr>
              <tr><th scope="row">RSA key transport</th><td>Key establishment</td><td>Shor threatens factoring. Move to a protocol with quantum-resistant key establishment.</td></tr>
              <tr><th scope="row">RSA, ECDSA</th><td>Digital signatures</td><td>Use a supported PQ signature profile, such as one based on ML-DSA or SLH-DSA.</td></tr>
              <tr><th scope="row">AES</th><td>Symmetric protection</td><td>Idealized quantum search reduces query complexity. Select key size for the threat model and required profile.</td></tr>
              <tr><th scope="row">SHA-256, SHA-512</th><td>Hashing</td><td>Choose the digest and construction for the needed preimage, collision, or authentication property.</td></tr>
              <tr><th scope="row">Salted Argon2id</th><td>Password verification</td><td>Keep unique salts, strong passwords, and controls for the cost of each guess.</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <section aria-labelledby="reference-standards">
        <h2 id="reference-standards">The first three NIST standards</h2>
        <div class="standard-grid">
          <div><span>FIPS 203</span><h3>ML-KEM</h3><p>Module-lattice key establishment. Parameter sets 512, 768, and 1024.</p></div>
          <div><span>FIPS 204</span><h3>ML-DSA</h3><p>Module-lattice digital signatures. Parameter sets 44, 65, and 87.</p></div>
          <div><span>FIPS 205</span><h3>SLH-DSA</h3><p>Stateless hash-based signatures with an alternative mathematical foundation.</p></div>
        </div>
        <p class="reference-note">NIST finalized these three standards in August 2024. HQC is a code-based KEM that NIST selected to provide an alternative to ML-KEM.</p>
      </section>
      <section aria-labelledby="reference-glossary">
        <h2 id="reference-glossary">Glossary</h2>
        <dl class="glossary">${glossary.map(([term, definition]) => `<div><dt>${escapeHTML(term)}</dt><dd>${escapeHTML(definition)}</dd></div>`).join('')}</dl>
      </section>
      <section aria-labelledby="reference-sources">
        <h2 id="reference-sources">Primary sources</h2>
        <ul class="source-list">${Object.values(sources).map(([label, url, description]) => `<li><p>${escapeHTML(description)}</p><a href="${url}">${escapeHTML(label)}</a></li>`).join('')}</ul>
      </section>
    </article>`;
}


function route() {
  if (page === 'index') {
    const fragment = location.hash.slice(1);
    if (fragment === 'reference') { location.replace('reference.html'); return; }
    if (hasLesson(fragment)) { location.replace(lessonUrl(fragment)); return; }
    renderIndex();
  } else if (page === 'reference') {
    document.title = 'Reference · Cipher Atlas';
    markNavigation('.ref-nav');
    renderReference();
  } else {
    const lesson = lessons.find(item => item.id === query.get('id'));
    if (lesson) renderLesson(lesson);
    else main.innerHTML = '<article class="reader"><h1>Lesson unavailable</h1><p>Choose a lesson from the <a href="index.html#chapters">course outline</a>.</p></article>';
  }
}
route();
if (page === 'index') window.addEventListener('hashchange', () => {
  const id = location.hash.slice(1);
  if (hasLesson(id) || id === 'reference') route();
  else openIndexAnchor();
});
if (page === 'lesson') window.addEventListener('hashchange', openIndexAnchor);

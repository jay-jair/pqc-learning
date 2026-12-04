'use strict';

// The meter and the advance use the same monotonic clock.
const stepDuration = 5000;

function mountPlayer(host, count, renderStep) {
  host.insertAdjacentHTML('beforeend', `<div class="transport">
    <div class="timing"><span class="phase-count"></span><span class="time-label"></span></div>
    <progress class="step-clock" max="${stepDuration}" value="${stepDuration}" aria-label="Time until next step"></progress>
    <div class="phase-controls"><button class="button subtle prev" type="button">Previous step</button>
      <button class="button primary play-steps" type="button" aria-pressed="false">Play steps</button>
      <button class="button subtle next" type="button"></button></div></div>`);
  const transport = host.querySelector('.transport');
  const prev = transport.querySelector('.prev');
  const next = transport.querySelector('.next');
  const play = transport.querySelector('.play-steps');
  const meter = transport.querySelector('.step-clock');
  const time = transport.querySelector('.time-label');
  const counter = transport.querySelector('.phase-count');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let remaining = stepDuration;
  let deadline = null;
  let frame = null;
  let paused = false;

  function paintTime() {
    const seconds = Math.ceil(remaining / 1000);
    const end = current === count - 1;
    const label = end ? 'Final step' : deadline !== null ? `Next step in ${seconds} s` :
      paused ? `Paused · ${seconds} s left` : `${stepDuration / 1000} s per step`;
    if (time.textContent !== label) {
      time.textContent = label;
      meter.setAttribute('aria-valuetext', label);
    }
    // Reduced motion uses whole-second changes instead of a sweeping edge.
    const value = end ? 0 : reducedMotion.matches ? seconds * 1000 : remaining;
    if (meter.value !== value) meter.value = value;
  }
  function syncControls() {
    const running = deadline !== null;
    play.setAttribute('aria-pressed', String(running));
    play.textContent = running ? 'Pause' : paused ? 'Resume' : 'Play steps';
    transport.dataset.playing = String(running);
    prev.disabled = current === 0;
    const last = current === count - 1;
    next.innerHTML = (last ? 'Replay ' : 'Next step ') + arrow(last ? 'replay' : 'right');
    counter.textContent = `Step ${current + 1} of ${count}`;
    paintTime();
  }
  function pause() {
    if (deadline === null) return;
    remaining = Math.max(0, deadline - performance.now());
    cancelAnimationFrame(frame);
    frame = null;
    deadline = null;
    paused = true;
    syncControls();
  }
  function show(index) {
    current = index;
    remaining = stepDuration;
    paused = false;
    renderStep(current);
    syncControls();
  }
  function seek(index) {
    pause();
    show(index);
  }
  function tick() {
    if (deadline === null) return;
    remaining = Math.max(0, deadline - performance.now());
    if (remaining === 0) {
      const index = current + 1;
      deadline = index === count - 1 ? null : performance.now() + stepDuration;
      show(index);
    } else {
      paintTime();
    }
    frame = deadline === null ? null : requestAnimationFrame(tick);
  }
  prev.addEventListener('click', () => seek(Math.max(current - 1, 0)));
  next.addEventListener('click', () => seek((current + 1) % count));
  play.addEventListener('click', () => {
    if (deadline !== null) { pause(); return; }
    if (current === count - 1) show(0);
    deadline = performance.now() + remaining;
    paused = false;
    syncControls();
    frame = requestAnimationFrame(tick);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);
  show(0);
  return {seek, pause};
}

function phaseLab(panel, title, phases, caption, diagram = flowDiagram) {
  panel.innerHTML = `<div class="instrument-heading"><h2 id="activity-title">${escapeHTML(title)}</h2></div>
    <div class="phase-stage" aria-live="polite" aria-atomic="true"></div><div class="player-slot"></div>
    <p class="instrument-caption">${escapeHTML(caption)}</p>`;
  const stage = panel.querySelector('.phase-stage');
  let previous = 0;
  return mountPlayer(panel.querySelector('.player-slot'), phases.length, index => {
    const [heading, data, explanation] = phases[index];
    stage.innerHTML = `<h3>${escapeHTML(heading)}</h3>${diagram(data, index, previous)}<p>${escapeHTML(explanation)}</p>`;
    previous = index;
  });
}

// Existing instruments with clickable, ordered stages share the same cursor as playback.
function playChoices(panel, attribute, onStep) {
  const buttons = [...panel.querySelectorAll(`[data-${attribute}]`)];
  const player = mountPlayer(panel, buttons.length, index => {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    onStep(index);
  });
  buttons.forEach((button, i) => button.addEventListener('click', () => player.seek(i)));
  return player;
}

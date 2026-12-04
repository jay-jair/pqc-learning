'use strict';

function activityShell(panel, title, intro, controls, caption, figureClass = '') {
  panel.innerHTML = `
    <div class="activity-copy">
      <h2 id="${panel.dataset.headingId || 'activity-title'}">${escapeHTML(title)}</h2>
      <p class="activity-intro">${escapeHTML(intro)}</p>
      ${controls}
      <div class="activity-result" aria-live="polite"></div>
    </div>
    <figure class="activity-figure ${figureClass}" aria-label="${escapeHTML(caption)}">
      <div class="figure-content"></div>
    </figure>`;
  return {
    result: panel.querySelector('.activity-result'),
    figure: panel.querySelector('.figure-content')
  };
}

function choices(labels, label, attribute = 'choice') {
  return `<div class="choices" role="group" aria-label="${escapeHTML(label)}">
    ${labels.map((text, index) => `<button type="button" data-${attribute}="${index}" aria-pressed="${index === 0}">${escapeHTML(text)}</button>`).join('')}
  </div>`;
}

function setupChoices(panel, onSelect, attribute = 'choice') {
  const buttons = [...panel.querySelectorAll(`[data-${attribute}]`)];
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      buttons.forEach((item, position) => item.setAttribute('aria-pressed', String(position === index)));
      onSelect(index);
    });
  });
  onSelect(0);
}

function describe(target, title, body) {
  target.innerHTML = `<h3>${escapeHTML(title)}</h3><p>${escapeHTML(body)}</p>`;
}

const icons = {
  cube: '<path d="M16 2 29 9.5v15L16 32 3 24.5v-15L16 2Z M3 9.5 16 17l13-7.5M16 17v15M9 13l13-7.5"/>',
  atom: '<ellipse cx="16" cy="16" rx="15" ry="6"/><ellipse cx="16" cy="16" rx="15" ry="6" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="15" ry="6" transform="rotate(120 16 16)"/><circle cx="16" cy="16" r="2" fill="currentColor"/>',
  shield: '<path d="M16 3 29 8v9c0 6-4.6 10.8-13 15C7.6 27.8 3 23 3 17V8l13-5Z M10 17l4 4 8-9"/>',
  key: '<path d="M19 17a7 7 0 1 0-5-5L3 23v6h6v-4h4v-4l6-4Z"/><circle cx="23" cy="9" r="1.3"/>',
  hash: '<path d="M13 3 8 29M24 3l-5 26M4 12h25M2 21h25"/>',
  layers: '<path d="m2 11 14-8 14 8-14 8-14-8Zm0 7 14 8 14-8M2 25l14 8 14-8"/>'
};

function icon(name) {
  return `<svg viewBox="0 0 32 34" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

function threatMap(panel) {
  const states = [
    ['Public shares in the payroll recording', 'The walkthrough uses X25519. A sufficiently powerful quantum computer running Shor’s algorithm could recover a private value from a public share. A hybrid exchange adds a second shared secret from ML-KEM.',
      ['Public share', 'Shor’s algorithm', 'Private value'], ['key', 'atom', 'key']],
    ['AES & symmetric keys', 'Grover’s algorithm gives a theoretical square-root speedup for brute-force key search. Applicable security guidance determines when to use a larger key.',
      ['AES key search', 'Grover’s algorithm', 'Key-size policy'], ['key', 'atom', 'shield']],
    ['Hashes & password storage', 'Quantum search changes idealized preimage costs. Salts still isolate password hashes, and a memory-hard function still raises the cost of each guess.',
      ['Hash preimages', 'Grover’s algorithm', 'Sized for purpose'], ['hash', 'atom', 'layers']]
  ];
  const { result, figure } = activityShell(panel, 'Explore the threat map',
    'Choose a cryptography area to see how quantum computing affects it and what to do about it.',
    choices(['Public-key', 'Symmetric', 'Hashing'], 'Cryptography area'), 'Quantum threat and response', 'threat-figure');

  setupChoices(panel, index => {
    const [title, body, labels, symbols] = states[index];
    describe(result, title, body);
    figure.innerHTML = `<ol class="orbit-flow">${labels.map((label, position) => `
      <li class="orbit-node ${position === 1 ? 'orbit-warm' : ''}">
        <svg class="orbit-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48.5" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-dasharray="0.05 6.3"/></svg>
        <div class="orbit-disc">${icon(symbols[position])}<span>${escapeHTML(label)}</span></div>
        <i class="orbit-dot" aria-hidden="true"></i><i class="orbit-dot" aria-hidden="true"></i>
      </li>`).join('')}</ol>`;
  });
}

function latticeLab(panel) {
  const { result, figure } = activityShell(panel, 'Turn up the noise',
    'Start at zero noise and note the first reading, 4. Move the slider to 2. What happens to that reading while the private numbers stay fixed?',
    `<div class="range-control"><label for="noise">Noise amplitude <output for="noise">0</output></label>
    <input id="noise" type="range" min="0" max="5" value="0" step="1"></div>`, 'A lattice point and displaced observation');

  figure.innerHTML = `
    <div class="lattice-plot" role="img" aria-label="Square lattice with an exact point and a noisy observation">
      <span class="lattice-vector" aria-hidden="true"></span>
      <span class="lattice-exact" aria-hidden="true"></span>
      <span class="lattice-observed" aria-hidden="true"></span>
    </div>
    <div class="diagram-legend"><span><i></i> Exact lattice point</span><span><i class="peach"></i> Observation</span></div>
    <div class="math-example"><span>A = [[3, 5], [2, 4], [6, 1]]</span><span>s = [2, 3] · q = 17</span></div>`;

  const slider = panel.querySelector('#noise');
  const output = panel.querySelector('output');
  const plot = panel.querySelector('.lattice-plot');
  const mod17 = value => ((value % 17) + 17) % 17;
  function update() {
    const noise = Number(slider.value);
    const error = [noise, -noise, noise];
    const observed = [21, 16, 15].map((value, index) => mod17(value + error[index]));
    output.value = noise;
    plot.style.setProperty('--noise', noise);
    plot.setAttribute('aria-label', `Square lattice. Observation is ${noise} noise units from its origin in this demonstration.`);
    describe(result, `Public b = [${observed.join(', ')}]`,
      `First row: (4 + ${noise}) mod 17 = ${observed[0]}. Across the three rows the errors are [${error.join(', ')}]. The observer gets the three public readings above. The slider reveals the errors so you can trace each change.`);
  }
  slider.addEventListener('input', update);
  update();
}

function messageFlow(left, right, arrow, label, footer) {
  const direction = arrow === '⟵' ? 'inbound' : arrow === '⟶' ? 'outbound' : 'matched';
  function endpoint([name, detail, work], end) {
    return `<div class="message-endpoint" data-end="${end}"><strong>${escapeHTML(name)}</strong>
      <span>${escapeHTML(detail)}</span>${work ? operationStamp(work) : ''}</div>`;
  }
  const inbound = direction === 'inbound';
  const sender = inbound ? right : left;
  const receiver = inbound ? left : right;
  return `<div class="message-diagram"${direction === 'matched' ? '' : ' data-transfer'}>
    ${endpoint(left, inbound ? 'destination' : 'source')}
    <div class="message-flight ${direction}"><span>${escapeHTML(label)}</span>
    ${direction === 'matched' ? '<b aria-hidden="true">＝</b>' :
      `<span class="sr-only">From ${escapeHTML(sender[0])} to ${escapeHTML(receiver[0])}</span><i class="flight-line" aria-hidden="true"></i>`}</div>
    ${endpoint(right, inbound ? 'source' : 'destination')}
  </div><p class="diagram-footer">${escapeHTML(footer)}</p>`;
}

function kemLab(panel) {
  const configurations = [[800, 768], [1184, 1088], [1568, 1568]];
  const { result, figure } = activityShell(panel, 'Trace an encapsulation',
    'Follow the messages between a recipient and a sender. Use the parameter picker to compare real wire sizes.',
    `${choices(['1 · KeyGen', '2 · Encaps', '3 · Decaps'], 'KEM step')}
      <label class="select-control" for="kem-parameter">Parameter set
      <select id="kem-parameter"><option value="0">ML-KEM-512</option><option value="1" selected>ML-KEM-768</option><option value="2">ML-KEM-1024</option></select></label>`,
    'KEM message flow');
  const select = panel.querySelector('select');
  let step = 0;
  function update() {
    const [keyBytes, textBytes] = configurations[Number(select.value)];
    const steps = [
      ['Publish ek, keep dk', `The recipient publishes its ${keyBytes.toLocaleString('en-US')}-byte encapsulation key. The matching private key stays with the recipient.`,
        ['Recipient', 'Runs KeyGen → ek, dk', 'Generate keys'], ['Sender', 'Receives public ek'], '⟶', `Public ek · ${keyBytes.toLocaleString('en-US')} B`, 'The private decapsulation key dk stays local.'],
      ['Send the KEM ciphertext', `The sender produces a ${textBytes.toLocaleString('en-US')}-byte ciphertext and a 32-byte secret. The ciphertext travels to the recipient.`,
        ['Recipient', 'Receives ciphertext c'], ['Sender', 'Encaps(ek) → K, c', 'Encapsulate'], '⟵', `Ciphertext c · ${textBytes.toLocaleString('en-US')} B`, 'The sender retains its copy of K.'],
      ['Both sides have K', 'The recipient uses its private key and the received ciphertext. For a valid exchange, both copies of K match.',
        ['Recipient', 'Decaps(dk, c) → K', 'Decapsulate'], ['Sender', 'Holds its copy of K'], '＝', 'Same 32-byte secret', 'Both copies of K stay local.']
    ];
    const [title, body, ...diagram] = steps[step];
    describe(result, title, body);
    figure.innerHTML = messageFlow(...diagram);
  }
  const player = playChoices(panel, 'choice', index => {
    step = index;
    update();
  });
  select.addEventListener('change', () => { player.pause(); update(); });
}

const formatNumber = number => number.toLocaleString('en-US');

function byteChart(rows, max, caption) {
  return `<div class="bar-chart">${rows.map(([label, value, kind]) => `
    <div class="chart-row"><span>${escapeHTML(label)}</span><strong>${formatNumber(value)} B</strong>
      <div class="bar-track" aria-hidden="true"><span class="${kind}" style="--fill:${(value / max) * 100}%"></span></div>
    </div>`).join('')}</div><p class="diagram-footer">${escapeHTML(caption)}</p>`;
}

function tlsLab(panel) {
  const { result, figure } = activityShell(panel, 'Inspect the handshake',
    'Switch between X25519 and its hybrid group. Step through the messages or compare their byte counts.',
    `${choices(['X25519', 'X25519 + ML-KEM'], 'Key exchange group', 'group')}
      ${choices(['ClientHello', 'ServerHello', 'Key schedule', 'Byte counts'], 'Handshake view', 'view')}`,
    'TLS 1.3 client and server handshake');
  let hybrid = false;
  let stage = 0;

  function update() {
    const group = hybrid ? 'X25519MLKEM768' : 'X25519';
    const client = hybrid ? 1216 : 32;
    const server = hybrid ? 1120 : 32;
    const summaries = [
      [`${group} · client share`, hybrid ? 'Client sends its ML-KEM-768 encapsulation key and ephemeral X25519 share, in that order.' : 'Client sends a 32-byte ephemeral X25519 public share.'],
      [`${group} · server share`, hybrid ? 'Server encapsulates to the client’s key and returns the ciphertext first, followed by its X25519 share.' : 'Server returns its own 32-byte ephemeral X25519 public share.'],
      ['Derive TLS traffic keys', hybrid ? 'Each peer concatenates the ML-KEM secret and the X25519 secret and feeds the 64-byte result into the TLS HKDF key schedule.' : 'Each peer derives the same X25519 secret and feeds it into the TLS HKDF key schedule.'],
      [`${formatNumber(client + server)} B across both shares`, hybrid ? 'That is 2,272 extra bytes compared with X25519 alone. The 1,184-byte encapsulation key and 1,088-byte ciphertext account for the increase.' : 'Each share contributes 32 bytes. Switch to the hybrid group to see the ML-KEM contribution.']
    ];
    describe(result, ...summaries[stage]);
    const clientName = ['Client', stage === 2 ? 'Derives keys locally' : 'Initiates handshake', ['Generate share', '', 'Derive keys'][stage]];
    const serverName = ['Server', stage === 2 ? 'Derives keys locally' : 'Responds to client', ['', 'Compute share', 'Derive keys'][stage]];
    const diagrams = [
      () => messageFlow(clientName, serverName, '⟶', `ClientHello key-share payload · ${formatNumber(client)} B`, hybrid ? 'ML-KEM public key ‖ X25519 public share' : 'Ephemeral X25519 public share'),
      () => messageFlow(clientName, serverName, '⟵', `ServerHello key-share payload · ${formatNumber(server)} B`, hybrid ? 'ML-KEM ciphertext ‖ X25519 public share' : 'Ephemeral X25519 public share'),
      () => messageFlow(clientName, serverName, '＝', 'Matching secret input', hybrid ? 'ML-KEM secret ‖ X25519 secret → HKDF → traffic keys' : 'X25519 secret → HKDF → traffic keys'),
      () => byteChart([['Client share', client, ''], ['Server share', server, 'peach']], 1216, 'Same 0–1,216 B scale in both modes. Key-share payloads only. Total handshake bytes require a complete trace.')
    ];
    figure.innerHTML = diagrams[stage]();
  }

  const player = playChoices(panel, 'view', index => { stage = index; update(); });
  setupChoices(panel, index => { player.pause(); hybrid = index === 1; update(); }, 'group');
}

function pkiLab(panel) {
  const signatureSizes = [[65, 64], [1312, 2420], [1952, 3309], [2592, 4627]];
  const names = ['ECDSA P-256', 'ML-DSA-44', 'ML-DSA-65', 'ML-DSA-87'];
  const { result, figure } = activityShell(panel, 'Compare certificate signatures',
    'Select an algorithm to update the example chain and compare the size of its raw public key and signature.',
    choices(['P-256', 'ML-DSA-44', 'ML-DSA-65', 'ML-DSA-87'], 'Certificate signature algorithm'),
    'Example signing chain and raw size comparison');

  setupChoices(panel, index => {
    const [keyBytes, signatureBytes] = signatureSizes[index];
    const name = names[index];
    describe(result, name,
      index === 0 ? 'The baseline uses an uncompressed P-256 public point and a raw (r, s) signature. The wire encoding can differ.' :
        `One raw key plus one raw signature costs ${formatNumber(keyBytes + signatureBytes)} bytes before certificate encoding.`);
    figure.innerHTML = `<ol class="trust-chain" aria-label="Each CA signs the next certificate">
      ${['Root CA', 'Intermediate CA', 'Leaf certificate'].map(role => `<li><strong>${role}</strong><span>${name}</span></li>`).join('')}
    </ol>${byteChart([['Public key', keyBytes, ''], ['Signature', signatureBytes, 'peach']], 4627, 'Same 0–4,627 B scale for every algorithm. Illustrative single-algorithm chain.')}`;
  });
}

function searchLab(panel) {
  const options = [['AES-128', 128], ['AES-256', 256], ['SHA-256 preimage', 256], ['SHA-512 preimage', 512]];
  const { result, figure } = activityShell(panel, 'Compare search effort',
    'Start with AES-128, then select AES-256. Watch the exponent above each bar. How does doubling the key length change the scale of a Grover search?',
    choices(['AES-128', 'AES-256', 'SHA-256', 'SHA-512'], 'Search problem'), 'Classical and quantum query exponents');
  setupChoices(panel, index => {
    const [name, exponent] = options[index];
    describe(result, name,
      `${index < 2 ? 'The test checks a candidate key.' : 'The test checks whether a candidate input gives a particular digest.'} Taking the square root of 2^${exponent} gives 2^${exponent / 2}. That is the scale of the quantum query count, before accounting for the work inside each query.`);
    figure.innerHTML = `<div class="bar-chart">${[['Classical search', exponent, ''], ['Idealized quantum search', exponent / 2, 'peach']].map(([label, value, kind]) => `
      <div class="chart-row"><span>${label}</span><strong>2<sup>${value}</sup></strong>
      <div class="bar-track" aria-hidden="true"><span class="${kind}" style="--fill:${value / 512 * 100}%"></span></div></div>`).join('')}</div>
      <p class="diagram-footer">Bar length shows the exponent on a fixed 0–512 scale.</p>`;
  });
}

function agilityLab(panel) {
  const phases = [
    ['Inventory the application', 'Start with where each cryptographic purpose appears. Record responsible teams, key identifiers, protocols, vendor versions, data lifetimes, and device constraints.'],
    ['Set the migration policy', 'Choose an explicitly allowed transition profile. Pilot with a subset of clients and define thresholds for negotiation failures, latency, and compatibility.'],
    ['Roll out and retire', 'Switch the provider under policy control, preserve access to historical artifacts as required, and remove legacy write or negotiation paths when the retirement criteria are met.']
  ];
  const { result, figure } = activityShell(panel, 'Plan a cryptographic migration',
    'Select a migration phase to see which layer owns the decision and what to verify.',
    choices(['Inventory', 'Pilot', 'Retire'], 'Migration phase'), 'Three layers for managing cryptographic change');

  playChoices(panel, 'choice', index => {
    describe(result, ...phases[index]);
    const layers = [
      ['Application services', 'Purpose-specific calls for signing and key establishment'],
      ['Cryptographic policy', 'Permitted algorithms, versions, and compatibility'],
      ['Providers and key stores', 'Libraries, HSMs, credentials, and rotation']
    ];
    figure.innerHTML = `<ol class="architecture-flow">${layers.map(([title, body], layer) => `
      <li class="${layer === index ? 'highlighted' : ''}"><strong>${title}</strong><span>${body}</span>
      ${layer === index ? '<span class="sr-only">Current focus</span>' : ''}</li>`).join('')}</ol>`;
  });
}

function cnsaLab(panel) {
  const scenarios = [
    ['Check the NSS profile', 'For an in-scope NSS gateway, verify the product and protocol profiles before choosing the allowed group, signature scheme, and validated implementation.',
      [['Establish keys', 'ML-KEM-1024'], ['Sign', 'ML-DSA-87'], ['Encrypt and hash', 'AES-256 · SHA-384 or SHA-512']]],
    ['Start with your enterprise requirements', 'An ordinary public website can pilot RFC 10024’s hybrid TLS where supported. Compatibility and data lifetime help determine when to prefer or require it.',
      [['Threat model', 'Data confidentiality lifetime'], ['Example TLS group', 'X25519MLKEM768'], ['Deployment check', 'Client and edge support']]],
    ['Check firmware signing policy', 'An in-scope NSS device needs a supported verification path throughout its service life. Stateful hash-based signers also need an operational plan for keeping signing state intact.',
      [['General-purpose', 'ML-DSA-87'], ['Specific signing contexts', 'LMS or XMSS'], ['Deployment check', 'Boot trust and signer state']]]
  ];
  const { result, figure } = activityShell(panel, 'Match the suite to the system',
    'Choose a scenario to see where the policy starts and which algorithm roles matter.',
    choices(['NSS gateway', 'Public website', 'NSS firmware'], 'Deployment scenario'), 'System roles and algorithm choices');

  setupChoices(panel, index => {
    const [title, body, roles] = scenarios[index];
    describe(result, title, body);
    figure.innerHTML = `<dl class="scenario-roles">${roles.map(([role, choice]) => `
      <div><dt>${escapeHTML(role)}</dt><dd>${escapeHTML(choice)}</dd></div>`).join('')}</dl>`;
  });
}

const labs = {
  'quantum-threat': threatMap,
  lattices: latticeLab,
  kem: kemLab,
  'hybrid-tls': tlsLab,
  pki: pkiLab,
  'hashes-passwords': searchLab,
  'crypto-agility': agilityLab,
  cnsa: cnsaLab
};

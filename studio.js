'use strict';

const encoder = new TextEncoder();
const hex = bytes => Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function openStudio(panel, title, hint, body) {
  panel.innerHTML = `<div class="instrument-heading"><h2 id="${panel.dataset.headingId || 'activity-title'}">${escapeHTML(title)}</h2></div>
    <div class="instrument-body">${body}</div><p class="instrument-caption">${escapeHTML(hint)}</p>`;
}

function cipherDial(shift = 3) {
  function ring(radius) {
    return Array.from(alphabet, (letter, i) => `<text x="150" y="${150 - radius}" transform="rotate(${i * 360 / 26} 150 150)">${letter}</text>`).join('');
  }
  return `<svg class="cipher-dial" viewBox="0 0 300 300" aria-hidden="true">
    <circle class="dial-edge" cx="150" cy="150" r="139"/><circle cx="150" cy="150" r="109"/>
    <g class="fixed-ring">${ring(122)}</g><g class="moving-ring"><circle cx="150" cy="150" r="104"/><circle cx="150" cy="150" r="80"/>${ring(91)}</g>
    <circle class="dial-hub" cx="150" cy="150" r="52"/><path class="dial-pointer" d="M145 74l5-9 5 9z"/><text class="dial-value" x="150" y="151">${pad(shift)}</text></svg>`;
}

function cipherLab(panel) {
  openStudio(panel, 'Turn the cipher disk', 'A shift cipher is a historical teaching example. It has only 26 possible settings.',
    `<div class="two-col dial-layout"><div class="dial-mount">${cipherDial()}</div><div class="controls-stack">
      <label>Plaintext<input id="plain" type="text" maxlength="48" value="MEET AT DAWN" autocomplete="off" spellcheck="false"></label>
      <label for="shift">Key shift <output id="shift-number" for="shift">3</output></label>
      <input id="shift" type="range" min="0" max="25" value="3">
      <div class="readout"><span>Ciphertext</span><output id="cipher" for="plain shift"></output></div>
    </div></div>`);
  const plain = panel.querySelector('#plain');
  const shift = panel.querySelector('#shift');
  function update() {
    const key = Number(shift.value);
    panel.querySelector('.moving-ring').style.transform = `rotate(${-key * 360 / 26}deg)`;
    panel.querySelector('.dial-value').textContent = pad(key);
    panel.querySelector('#shift-number').value = key;
    panel.querySelector('#cipher').value = plain.value.replace(/[a-z]/gi, letter => {
      const code = letter === letter.toLowerCase() ? 97 : 65;
      return String.fromCharCode(code + (letter.charCodeAt(0) - code + key) % 26);
    });
  }
  panel.addEventListener('input', update);
  update();
}

// Each signed/encrypted sample and its keys live only in the current lesson.
function webCryptoAvailable(panel) {
  if (globalThis.crypto?.subtle) return true;
  panel.innerHTML = `<h2 id="${panel.dataset.headingId || 'activity-title'}">Browser cryptography</h2><p>Open this lesson on localhost or HTTPS to use the interactive cryptography demonstration. The worked explanation is available below.</p>`;
  return false;
}

function cryptoErrors(panel, action) {
  return async () => {
    try { await action(); }
    catch { panel.querySelector('.crypto-status').textContent = 'The browser could not complete this operation. Reload this lesson to try again.'; }
  };
}

function aeadLab(panel) {
  if (!webCryptoAvailable(panel)) return;
  openStudio(panel, 'Seal and open a message', 'AES-256-GCM runs in this browser with a fresh key for this visit and a fresh 96-bit nonce for each seal.',
    `<div class="controls-stack"><label>Message<input class="input-message" type="text" maxlength="90" value="Meet at dawn."></label>
      <div class="action-row"><button class="button primary seal">Seal message</button>
      <button class="button open" disabled>Open packet</button><button class="button tamper" disabled>Change one byte</button></div>
      <div class="packet" hidden><div class="small-label">Packet · hexadecimal</div><dl class="wire-fields">
      <div><dt>Nonce</dt><dd data-part="nonce"></dd></div><div><dt>Ciphertext</dt><dd data-part="body"></dd></div>
      <div><dt>Tag</dt><dd data-part="tag"></dd></div></dl></div>
      <div class="packet-operation"></div><p class="crypto-status" role="status">Seal a message to create a packet for Bob.</p></div>`);
  const key = crypto.subtle.generateKey({name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']);
  const seal = panel.querySelector('.seal');
  const open = panel.querySelector('.open');
  const tamper = panel.querySelector('.tamper');
  const status = panel.querySelector('.crypto-status');
  const operation = panel.querySelector('.packet-operation');
  let packet;
  function display() {
    panel.querySelector('.packet').hidden = false;
    for (const [part, value] of Object.entries({nonce: hex(packet.iv), body: hex(packet.bytes.slice(0, -16)) || '(empty)', tag: hex(packet.bytes.slice(-16))})) {
      panel.querySelector(`[data-part="${part}"]`).textContent = value;
    }
  }
  function bind(button, action) {
    button.addEventListener('click', cryptoErrors(panel, async () => {
      seal.disabled = open.disabled = tamper.disabled = true;
      try { await action(); }
      finally {
        seal.disabled = false;
        open.disabled = !packet;
        tamper.disabled = !packet || packet.changed;
      }
    }));
  }
  bind(seal, async () => {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = encoder.encode(panel.querySelector('.input-message').value);
    const bytes = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, await key, data));
    packet = {iv, bytes, changed: false};
    operation.innerHTML = data.length ? xorDiagram(data[0], data[0] ^ bytes[0]) : operationStamp('Alice · seal empty message');
    display();
    status.textContent = 'Packet sealed. Bob can now check the tag and open it.';
  });
  bind(open, async () => {
    try {
      const bytes = await crypto.subtle.decrypt({name: 'AES-GCM', iv: packet.iv}, await key, packet.bytes);
      status.textContent = 'Tag verified. Bob reads “' + new TextDecoder().decode(bytes) + '”';
    } catch { status.textContent = 'Authentication failed. Bob receives no plaintext.'; }
    operation.innerHTML = operationStamp('Bob · verify authentication tag');
  });
  bind(tamper, () => {
    packet.bytes[0] ^= 1;
    packet.changed = true;
    operation.replaceChildren();
    display();
    status.textContent = 'One packet byte changed. Open it to test the authentication tag.';
  });
}

function hashLab(panel) {
  if (!webCryptoAvailable(panel)) return;
  openStudio(panel, 'Compare message fingerprints', 'Both messages use UTF-8 encoding. Highlighted hex digits differ from the original digest.',
    `<div class="controls-stack"><div class="readout"><span>Original · Meet at dawn.</span><code class="digest original"></code></div>
    <label>Comparison message<input id="hash-input" value="Meet at Dawn." maxlength="120"></label>
    <div class="readout"><span>SHA-256</span><code class="digest changed"></code></div>
    <p class="crypto-status" role="status"></p></div>`);
  const input = panel.querySelector('input');
  const digest = async str => hex(await crypto.subtle.digest('SHA-256', encoder.encode(str)));
  const original = digest('Meet at dawn.');
  let revision = 0;
  const update = cryptoErrors(panel, async () => {
    const id = ++revision;
    const [first, second] = await Promise.all([original, digest(input.value)]);
    if (revision !== id) return;
    panel.querySelector('.original').textContent = first;
    panel.querySelector('.changed').innerHTML = Array.from(second, (c, i) => c === first[i] ? c : `<em>${c}</em>`).join('');
    const count = [...second].filter((char, index) => char !== first[index]).length;
    panel.querySelector('.crypto-status').textContent = count ? `${count} of 64 hex digits differ. Both digests are 256 bits long.` : 'Identical bytes, identical digest.';
  });
  input.addEventListener('input', update);
  update();
}

function signLab(panel) {
  if (!webCryptoAvailable(panel)) return;
  openStudio(panel, 'Verify a signed note', 'Alice signs the original note using ECDSA P-256 and SHA-256. Every verification uses her public key.',
    `<div class="controls-stack"><div class="readout"><span>Original signed note</span><strong>Meet at dawn.</strong><span>Signature · hexadecimal</span><code class="signature-bytes"></code></div>
    <label>Received note<input value="Meet at dawn." maxlength="120" autocomplete="off"></label>
    <div class="action-row"><button class="button primary verify" disabled>Verify signature</button><button class="button alter">Change one word</button></div>
    <div class="signature-operation"></div><p class="crypto-status" role="status">Preparing Alice’s signed note…</p></div>`);
  const algorithm = {name: 'ECDSA', hash: 'SHA-256'};
  const input = panel.querySelector('input');
  const verify = panel.querySelector('.verify');
  const status = panel.querySelector('.crypto-status');
  const operation = panel.querySelector('.signature-operation');
  let revision = 0;
  function edited() {
    revision++;
    operation.replaceChildren();
    status.textContent = 'Verify the received note against the original signature.';
  }
  input.addEventListener('input', edited);
  panel.querySelector('.alter').addEventListener('click', () => {
    input.value = input.value === 'Meet at noon.' ? 'Meet at dawn.' : 'Meet at noon.';
    edited();
  });
  cryptoErrors(panel, async () => {
    const keys = await crypto.subtle.generateKey({name: 'ECDSA', namedCurve: 'P-256'}, false, ['sign', 'verify']);
    const signature = await crypto.subtle.sign(algorithm, keys.privateKey, encoder.encode('Meet at dawn.'));
    panel.querySelector('.signature-bytes').textContent = hex(signature);
    verify.disabled = false;
    status.textContent = 'Signature ready. Check what Bob received.';
    verify.addEventListener('click', cryptoErrors(panel, async () => {
      const id = revision;
      const valid = await crypto.subtle.verify(algorithm, keys.publicKey, signature, encoder.encode(input.value));
      if (revision !== id) return;
      operation.innerHTML = operationStamp('Bob · verify signature');
      status.textContent = valid ? 'Verified. These bytes match the note Alice signed.' : 'Verification failed. The received bytes differ from the signed note.';
    }));
  })();
}

function flowDiagram(nodes) {
  return `<ol class="flow-nodes">${nodes.map(([role, value, work]) => `<li><span>${escapeHTML(role)}</span><strong>${escapeHTML(value)}</strong>${work ? operationStamp(work) : ''}</li>`).join('')}</ol>`;
}

function dhLab(panel) {
  const stages = [
    ['Choose private exponents', ['a = 6', 'b = 15'], 'Alice and Bob each keep their exponent local. Both start with the same prime and base.'],
    ['Exchange public shares', ['5⁶ mod 23 = 8', '5¹⁵ mod 23 = 19'], 'Alice receives 19. Bob receives 8. An observer can see both public shares.'],
    ['Derive a matching secret', ['19⁶ mod 23 = 2', '8¹⁵ mod 23 = 2'], 'Each raises the other person’s share to a private exponent. The number 2 never travels across the channel.']
  ];
  function exchange(values, step) {
    const caption = ['Private exponent', 'Public share', 'Local calculation'][step];
    function endpoint(name, i) {
      return `<div class="dh-end"><h4>${name}</h4>${operationStamp(['Choose exponent', 'Compute share', 'Derive secret'][step])}<span>${caption}</span><code>${values[i]}</code></div>`;
    }
    const channel = [
      '<p class="dh-context">Both sides use<br><strong>p = 23 · g = 5</strong></p>',
      '<div class="dh-track"><span>A = 8</span><i aria-hidden="true"></i></div><div class="dh-track reverse"><span>B = 19</span><i aria-hidden="true"></i></div>',
      '<p class="dh-match">Matching secret<strong>2</strong></p>'
    ];
    return `<div class="dh-exchange">${endpoint('Alice', 0)}<div class="dh-channel">${channel[step]}</div>${endpoint('Bob', 1)}</div>`;
  }
  phaseLab(panel, 'Diffie–Hellman key exchange', stages,
    'Small numbers for hand calculation. Real deployments use large standardized groups and authenticate the exchange.', exchange);
}

function rsaLab(panel) {
  function powerMod(base, exponent, modulus) {
    return Number(BigInt(base) ** BigInt(exponent) % BigInt(modulus));
  }
  openStudio(panel, 'Follow one RSA number', 'Textbook RSA with deliberately tiny keys. Real encryption uses a standardized randomized scheme such as RSA-OAEP.',
    `<div class="controls-stack"><label for="rsa-number">Message number <output for="rsa-number"></output></label>
    <input id="rsa-number" type="range" min="0" max="100" value="65"><div class="rsa-flow"></div>
    <p class="crypto-status" role="status"></p></div>`);
  const input = panel.querySelector('input');
  function update() {
    const m = Number(input.value);
    const c = powerMod(m, 17, 3233);
    const recovered = powerMod(c, 2753, 3233);
    panel.querySelector('output').value = m;
    panel.querySelector('.rsa-flow').innerHTML = messageFlow(
      ['Alice', `Plaintext m = ${m}`, 'Encrypt locally'],
      ['Bob', `Recovered m = ${recovered}`, 'Decrypt locally'],
      '⟶', `Ciphertext c = ${c}`, `${m}¹⁷ mod 3233 = ${c}. At Bob, ${c}²⁷⁵³ mod 3233 = ${recovered}.`);
    panel.querySelector('.crypto-status').textContent = `Bob’s private exponent recovers ${recovered} from the ciphertext ${c}.`;
  }
  input.addEventListener('input', update);
  update();
}

// Successive additions of G = (5, 1) on y² = x³ + 2x + 2 modulo 17.
const curvePoints = [[5,1],[6,3],[10,6],[3,1],[9,16],[16,13],[0,6],[13,7],[7,6],[7,11],[13,10],[0,11],[16,4],[9,1],[3,16],[10,11],[6,14],[5,16]];
function curvePlot(scalar, gridId) {
  const point = curvePoints[scalar - 1];
  const x = v => 25 + v * 10;
  const y = v => 181 - v * 10;
  return `<svg class="curve-plot" viewBox="0 0 210 210" role="img" aria-label="Curve over the finite field modulo 17">
    <defs><pattern id="${gridId}" x="25" y="21" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" stroke-width=".65"/></pattern></defs>
    <rect x="25" y="20" width="161" height="162" fill="url(#${gridId})"/><text x="25" y="198">0</text><text x="173" y="198">16</text><text x="4" y="25">16</text><text x="9" y="182">0</text>
    ${curvePoints.map(([a,b]) => `<circle cx="${x(a)}" cy="${y(b)}" r="2.2"/>`).join('')}<circle class="point-marker" r="6" cx="0" cy="0" style="transform:translate(${25 + point[0] * 10}px,${181 - point[1] * 10}px)"/></svg>`;
}

function curveLab(panel) {
  openStudio(panel, 'Find the public point', 'Toy curve y² = x³ + 2x + 2 modulo 17. Each dot is an affine point. The group also contains the point at infinity.',
    `<div class="two-col">${curvePlot(3, 'explorer-grid')}
    <div class="controls-stack"><label for="scalar">Private scalar d <output for="scalar">3</output></label>
    <input id="scalar" type="range" min="1" max="18" value="3"><div class="readout"><span>Public point · Q = dG</span><output id="point" for="scalar"></output></div>
    <p class="muted">The base point G stays at (5, 1). Each tick adds G once more.</p></div></div>`);
  const slider = panel.querySelector('input');
  function update() {
    const d = Number(slider.value);
    const [a,b] = curvePoints[d - 1];
    panel.querySelector('label output').value = d;
    panel.querySelector('#point').value = `${d}G = (${a}, ${b})`;
    panel.querySelector('.point-marker').style.transform = `translate(${25 + a * 10}px, ${181 - b * 10}px)`;
  }
  slider.addEventListener('input', update);
  update();
}

function certificateLab(panel) {
  const cases = [
    ['Valid', 'atlas.example', 'Valid today', 'Installed root', 'Accepted. The chain terminates at a trusted root and the leaf matches atlas.example.'],
    ['Wrong hostname', 'notes.example', 'Valid today', 'Installed root', 'Rejected. The requested hostname atlas.example is absent from the leaf’s names.'],
    ['Expired leaf', 'atlas.example', 'Expired yesterday', 'Installed root', 'Rejected. The leaf certificate is outside its validity period.'],
    ['Unknown root', 'atlas.example', 'Valid today', 'Untrusted root', 'Rejected. The client cannot build a valid path to a local trust anchor.']
  ];
  openStudio(panel, 'Validate a certificate chain', 'The client requests atlas.example. This model varies one check while holding issuer signatures, usage, and other constraints valid.',
    `${choices(cases.map(c => c[0]), 'Validation scenario')}<div class="certificate-path"></div><p class="crypto-status" role="status"></p>
    <p><a href="#practice">Diagnose a case from its certificate fields</a></p>`);
  setupChoices(panel, i => {
    const [, host, time, root, result] = cases[i];
    panel.querySelector('.certificate-path').innerHTML = `<ol class="flow-nodes"><li><span>Trust anchor</span><strong>${root}</strong></li>
      <li><span>Intermediate CA</span><strong>Atlas issuer</strong></li><li><span>Leaf · ${time}</span><strong>${host}</strong></li></ol>`;
    panel.querySelector('.crypto-status').textContent = result;
  });
}

Object.assign(labs, {
  encryption: cipherLab, 'authenticated-encryption': aeadLab, hashes: hashLab, rsa: rsaLab, 'elliptic-curves': curveLab, signatures: signLab, certificates: certificateLab,
  passwords: panel => phaseLab(panel, 'From sign-up to sign-in', [
    ['Submit a password', [0, 1, 'Sign-up request', 'Protected connection', 'Password'], 'The user sends the chosen password over an authenticated, encrypted connection.'],
    ['Choose a unique salt', [1, 1, 'New account salt', 'Service randomness', 'Fresh salt', 'Generate salt'], 'The service draws fresh random bytes for this account. Another account gets its own salt.'],
    ['Compute the verifier', [1, 1, 'Account record', 'Stored by the service', 'Salt, costs, verifier', 'Hash password'], 'The service runs Argon2id on the password and salt with its configured costs. It stores the information needed to repeat the check.'],
    ['Submit a sign-in attempt', [0, 1, 'Sign-in request', 'Protected connection', 'Candidate password'], 'On the next visit the user submits a candidate password over the protected connection.'],
    ['Verify the sign-in', [1, 1, 'Password check', 'Local comparison', 'Candidate verifier and stored verifier', 'Hash and compare'], 'The service repeats Argon2id with the stored salt and costs. Matching results allow the password check to pass.']
  ], 'Conceptual flow. A production service also applies online rate limits and protects the account recovery path.',
    data => protocolDiagram([['User', 'person', 'Password'], ['Service', 'site', 'Account record']], data)),
  'diffie-hellman': dhLab,
  'key-derivation': panel => derivationWalk(panel),
  tls: panel => tlsWalk(panel),
  'pq-signatures': panel => updateSignatureWalk(panel)
});

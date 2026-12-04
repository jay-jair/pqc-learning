'use strict';

// Protocol diagrams keep each participant and its local key in the same position.
const roleGlyphs = {
  issuer: '<path d="m3 9 9-6 9 6M4 10h16M6 12v6m4-6v6m4-6v6m4-6v6M3 21h18"/>',
  site: '<rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="18" height="7" rx="1.5"/><path d="M6 6.5h1m3 0h6M6 17.5h1m3 0h6"/>',
  browser: '<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M3 9h18M6 6.5h.5m2.5 0h.5"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  note: '<path d="M5 2h10l4 4v16H5zM14 2v5h5M8 11h8m-8 4h8m-8 3h5"/>',
};
function roleIcon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${roleGlyphs[name]}</svg>`;
}

function operationStamp(label) {
  return `<span class="operation-stamp"><svg viewBox="0 0 24 62" aria-hidden="true" fill="none">
    <path class="work-trace" d="M12 2v21m0 14v22m-4-5 4 5 4-5"/>
    <rect class="work-gate" x="5" y="23" width="14" height="14" rx="2"/>
    <path class="work-ticks" d="M2 26h3m-3 4h3m-3 4h3m14-8h3m-3 4h3m-3 4h3"/>
    <rect class="work-input" x="9" y="4" width="6" height="5"/>
    <circle class="work-output" cx="12" cy="40" r="3"/>
    </svg>${escapeHTML(label)}</span>`;
}

function protocolDiagram(actors, [from, to, artifact, field, value, sourceWork, destinationWork]) {
  const transfer = from !== to;
  const left = (Math.min(from, to) + .5) * 100 / actors.length;
  const width = Math.abs(from - to) * 100 / actors.length;
  const direction = transfer ? `From ${actors[from][0]} to ${actors[to][0]}` : `${actors[from][0]} · local operation`;
  return `<figure class="protocol-map"${transfer ? ' data-transfer' : ''}>
    <div class="protocol-actors" style="--actors:${actors.length}">${actors.map(([name, glyph, custody], i) => `
      <div data-end="${i === from ? 'source' : i === to ? 'destination' : 'idle'}" class="protocol-actor ${i === from || i === to ? 'in-use' : ''}">
        ${roleIcon(glyph)}<strong>${escapeHTML(name)}</strong><small>${escapeHTML(custody)}</small>
        ${i === from && sourceWork ? operationStamp(sourceWork) : i === to && destinationWork ? operationStamp(destinationWork) : ''}
      </div>`).join('')}</div>
    <div class="protocol-rail" aria-hidden="true"><i class="${transfer ? 'route-wire' : 'local-node'} ${from > to ? 'reverse' : ''}" style="left:${left}%;width:${width}%">${transfer ? '<b></b>' : ''}</i></div>
    <figcaption class="artifact-slip"><div class="slip-name">${roleIcon('note')}<div><small>${escapeHTML(direction)}</small><strong>${escapeHTML(artifact)}</strong></div></div>
      <div class="slip-field"><small>${escapeHTML(field)}</small><code>${escapeHTML(value)}</code></div></figcaption></figure>`;
}

const certificateActors = [
  ['Issuing CA', 'issuer', 'CA signing key'],
  ['Website', 'site', 'Site private key'],
  ['Browser', 'browser', 'Trusted root key']
];
const signerActors = [['Alice', 'person', 'Private signing key'], ['Bob', 'person', 'Trusted verification key']];
const tlsActors = [['Browser', 'browser', 'Client secrets'], ['Server', 'site', 'Server secrets']];

function certificateWalk(panel) {
  return phaseLab(panel, 'From a key pair to a trusted website', [
    ['Generate the site’s key pair', [1, 1, 'Site key pair', 'Stored at the website', 'Private key + public key', 'Generate keys'],
      'The website creates a pair of keys. It can share the public key. Its private signing key stays with the website, often inside a hardware security module.'],
    ['Request a certificate', [1, 0, 'Signed certificate request', 'Request contains', 'atlas.example + site public key', 'Sign request'],
      'The site signs a certificate signing request with its private key and sends the request to the issuing CA. That signature proves possession of the matching key.'],
    ['Check control of the name', [0, 0, 'Domain authorization', 'Example evidence', 'Validated DNS challenge', 'Check challenge'],
      'In this example the CA checks a challenge response in DNS to establish control of atlas.example. The request’s signature alone cannot establish who controls a domain.'],
    ['Issue the signed certificate', [0, 1, 'Leaf certificate', 'Signed by', 'Issuing CA private key', 'Sign certificate'],
      'The issuing CA signs the certificate fields, including the site’s public key, names, validity, and permitted uses. The resulting public certificate goes back to the site.'],
    ['Present the chain', [1, 2, 'TLS Certificate message', 'Sent by the server', 'Leaf + intermediate certificate'],
      'During the TLS handshake, the server sends its leaf certificate and the intermediate certificate that links its issuer to the root. The browser already has a local trust anchor.'],
    ['Validate the chain and name', [2, 2, 'Certificate path', 'Verification keys', 'Root → intermediate → leaf', 'Verify chain'],
      'The browser uses the trusted root public key to check the intermediate’s signature, then the intermediate public key to check the leaf’s signature. It also checks the hostname, dates, constraints, and applicable status policy.'],
    ['Prove possession in this handshake', [1, 2, 'TLS CertificateVerify', 'Signed by', 'Site private key', 'Sign transcript', 'Verify signature'],
      'The server signs context-bound handshake data with its own private key. The browser verifies that signature with the site public key from the validated leaf. Finished then confirms the handshake using a derived secret.']
  ], 'The certificate is shareable. The site and its issuing CA each keep a separate private key.', data => protocolDiagram(certificateActors, data));
}

function signatureWalk(panel) {
  return phaseLab(panel, 'Follow a signed note', [
    ['Choose the exact bytes', [0, 0, 'Plaintext note', 'Message', 'Meet at dawn.', 'Encode note'],
      'Alice encodes the note as UTF-8. Capital letters, spaces, and punctuation all contribute bytes to the signed input.'],
    ['Sign locally', [0, 0, 'ECDSA signature', 'Signing inputs', 'Digest · private scalar · nonce', 'Sign digest'],
      'ECDSA uses the digest, the private scalar, and a per-message nonce to compute a pair of signature values, r and s. Alice keeps both the scalar and nonce private.'],
    ['Deliver the readable note', [0, 1, 'Note and signature', 'On the channel', 'Message + (r, s)'],
      'The message and its signature can travel together. An observer can still read the note. Bob already has an authentic copy of Alice’s verification key.'],
    ['Verify the original', [1, 1, 'Verification succeeds', 'Bob checks', 'Public key + message + (r, s)', 'Verify signature'],
      'Bob hashes the received bytes and uses Alice’s public key and the signature to check the ECDSA verification equation. The original bytes pass.'],
    ['Change one word', [1, 1, 'Verification fails', 'Edited message', 'Meet at noon.', 'Check edited note'],
      'Bob repeats the same check using the original signature. The edited bytes produce a different digest and the check fails. Try both outcomes in the experiment.']
  ], 'The note travels in plaintext. Its signature lets anyone with Alice’s authentic public key check the signed bytes.', data => protocolDiagram(signerActors, data));
}

function tlsWalk(panel) {
  return phaseLab(panel, 'Trace a browser visit', [
    ['Send a public share', [0, 1, 'ClientHello', 'Key share', 'Client ephemeral public share', 'Generate share'],
      'The browser generates an ephemeral key pair and sends its public share and supported groups. The private scalar stays at the browser.'],
    ['Derive handshake keys', [1, 0, 'ServerHello', 'Key share', 'Server ephemeral public share', 'Derive keys', 'Derive keys'],
      'The server returns its share. Both sides combine their own private scalar with the peer’s public share and derive matching handshake secrets through the TLS key schedule.'],
    ['Authenticate the server', [1, 0, 'Certificate and CertificateVerify', 'Two signatures', 'Issuer signs leaf · site signs transcript', 'Sign transcript', 'Verify identity'],
      'The browser validates the certificate chain and name, then checks the handshake signature with the leaf public key. These server messages are protected with handshake traffic keys.'],
    ['Confirm the transcript', [0, 1, 'Client Finished', 'After checking server Finished', 'Keyed transcript check', 'Compute Finished', 'Verify Finished'],
      'The server sends Finished and the browser verifies it before sending its own Finished. Each check binds the handshake transcript to a derived secret.'],
    ['Send the first request', [0, 1, 'Application record', 'On the wire', 'Ciphertext + authentication tag', 'Seal request', 'Verify and open'],
      'The browser protects an HTTP request with its application traffic key. The server uses the matching read key and checks the tag before releasing plaintext.'],
    ['Encrypt the response at the server', [1, 1, 'Seal the response', 'Server write key', 'HTTP bytes → ciphertext + tag', 'Encrypt response'],
      'The server uses its own application traffic key and record nonce to encrypt the response and compute its tag. The protected record is still at the server.'],
    ['Deliver the protected response', [1, 0, 'Application record', 'On the wire', 'Response ciphertext + tag', '', 'Verify and open'],
      'The protected record crosses to the browser. The browser checks it with the matching read key before handing the HTTP response to the application.']
  ], 'Full TLS 1.3 server authentication with ephemeral key agreement. This example omits resumption and early data.', data => protocolDiagram(tlsActors, data));
}

function calculation(rows) {
  return `<div class="calculation">${rows.map(([label, value]) => `<div><span>${escapeHTML(label)}</span><code>${escapeHTML(value)}</code></div>`).join('')}</div>`;
}

function derivationWalk(panel) {
  const directions = [
    ['client write', '5f6cf7ad0f84541517f4e8a75fefecd7'],
    ['server write', '82e44e2bbb143eac4beb6420abf277db']
  ];
  return phaseLab(panel, 'Derive two directional keys', [
    ['Extract a pseudorandom key', [['Input keying material', '0x0b repeated 22 times'], ['Salt · hex', '000102030405060708090a0b0c'], ['PRK · first eight bytes', '077709362c2e32df']],
      'Both peers run HKDF-Extract using HMAC-SHA-256 with the salt as its key and the input material as its message. The full pseudorandom key is 32 bytes.'],
    ['Expand two labeled branches', directions,
      'Use the same PRK as the HMAC key on both branches. For these 16-byte outputs, each branch needs only the first block. Hash its ASCII label followed by counter byte 0x01, then take the first 16 bytes.'],
    ['Match the traffic direction', [0, 1, 'One protected request', 'Client write key · first eight bytes', '5f6cf7ad0f845415', 'Encrypt request', 'Open record'],
      'The client encrypts with the client write key. The server independently derived the same bytes for reading client traffic. The other branch protects the reverse direction.']
  ], 'The extract inputs are from RFC 5869 Appendix A.1. The two expansion labels here are teaching examples. TLS 1.3 defines its own encoding and labels.', (data, index) => {
    if (index === 0) return calculation(data);
    if (index === 2) return protocolDiagram(tlsActors, data);
    return `<figure class="key-fork"><figcaption>Shared PRK</figcaption>${operationStamp('Expand with each label')}<div class="fork-outputs">${data.map(([label, value]) =>
      `<div><span>info = “${label}”</span><code>${value}</code></div>`).join('')}</div></figure>`;
  });
}

function updateSignatureWalk(panel) {
  const actors = [['Publisher', 'site', 'Private signing key'], ['Device', 'browser', 'Trusted verification key']];
  return phaseLab(panel, 'Verify a software update', [
    ['Sign the release', [0, 0, 'Update signature', 'Publisher operation', 'ML-DSA.Sign(key, update)', 'Sign update'],
      'The publisher signs the update bytes with its private ML-DSA key. A device provisioned with the corresponding public key can verify the result.'],
    ['Deliver the update', [0, 1, 'Update and signature', 'Sent together', 'Update bytes + signature'],
      'The update can travel through a mirror. The device checks the signed bytes using its own trusted key, independently of where it fetched the file.'],
    ['Verify before installing', [1, 1, 'Update decision', 'Device operation', 'Verify(key, update, signature)', 'Verify update'],
      'The device accepts a valid signature over the received bytes under the expected key. Its update policy can separately check version and rollback rules.'],
    ['Compare signature families', [['ML-DSA', 'Module lattices'], ['SLH-DSA', 'Hash-based signatures']],
      'A device provisioned for SLH-DSA follows the same sign, deliver, and verify sequence with a different key and algorithm. The two schemes have different assumptions, signature sizes, and verification costs.']
  ], 'These signatures authenticate the release. Both schemes run on conventional computers.', (data, i) => i === 3 ? calculation(data) : protocolDiagram(actors, data));
}

function cipherWalk(panel) {
  const stages = [
    ['Locate a plaintext letter', [['Plaintext', 'M'], ['Position of M', '12'], ['Key', '+3']], 'Number the letters from A = 0 through Z = 25. M starts at position 12 on the outer alphabet.'],
    ['Rotate by the key', [['Start', '12'], ['Shift', '+3'], ['Ciphertext', '15 = P']], 'Follow the inner alphabet three places forward. Reading across the two rings now maps M to P.'],
    ['Apply the same shift to each letter', [['Plaintext', 'MEET'], ['Key', '+3'], ['Ciphertext', 'PHHW']], 'E at position 4 becomes H at position 7. Both copies of E transform in the same way.'],
    ['Reverse the shift', [['Ciphertext', 'P'], ['Undo the shift', '15 − 3'], ['Plaintext', '12 = M']], 'Keep the rings aligned. Bob looks up P on the inner ring and reads M on the outer ring. This subtracts three modulo 26.']
  ];
  return phaseLab(panel, 'Watch the alphabets align', stages, 'A historical shift cipher with key 3. Try a different message or shift in the experiment.', (rows, i, previous) => {
    const shift = i === 0 ? 0 : 3;
    const priorShift = previous === 0 ? 0 : 3;
    return `<div class="math-scene"><div class="walk-dial"${shift !== priorShift ? ' data-turn' : ''} style="--dial-angle:${-shift * 360 / 26}deg;--dial-start:${-priorShift * 360 / 26}deg">${cipherDial(shift)}</div>${calculation(rows)}</div>`;
  });
}

function rsaWalk(panel) {
  const actors = [['Alice', 'person', 'Public encryption key'], ['Bob', 'person', 'Private decryption key']];
  return phaseLab(panel, 'Trace the powers of one message', [
    ['Build the modulus', [['Prime factors', '61 × 53'], ['Public modulus', 'n = 3233'], ['Public exponent', 'e = 17']], 'Bob calculates n and e. For this pair of primes a matching private exponent is d = 2753.'],
    ['Share the public key', [1, 0, 'Public encryption key', 'Public values', 'n = 3233, e = 17'], 'Bob shares the modulus and public exponent with Alice. The private exponent stays with Bob.'],
    ['Square and reduce', [['65² mod 3233', '992'], ['65⁴ mod 3233', '1232'], ['65⁸ mod 3233', '1547'], ['65¹⁶ mod 3233', '789']], 'Alice starts with message number 65. Each row squares the preceding result and keeps the remainder, so she can build up to the seventeenth power.'],
    ['Combine two powers', [['Exponent', '17 = 16 + 1'], ['Multiply', '789 × 65'], ['Reduce mod 3233', '2790']], 'The power for 16 and the original message together give 65¹⁷ modulo 3233. The ciphertext is ready to send.'],
    ['Send the ciphertext', [0, 1, 'Ciphertext', 'Public channel', 'c = 2790'], 'Alice sends the ciphertext to Bob, who holds the matching private exponent.'],
    ['Recover the message', [['Ciphertext', '2790'], ['Private operation', '2790²⁷⁵³ mod 3233'], ['Plaintext', '65']], 'Bob applies his private exponent and recovers the original number. Try another message number in the experiment.']
  ], 'Tiny textbook RSA isolates the arithmetic. Real RSA encryption uses a scheme such as RSA-OAEP.', (data, step) => step === 1 || step === 4 ? protocolDiagram(actors, data) : calculation(data));
}

function curveWalk(panel) {
  return phaseLab(panel, 'Build a public point by addition', [
    ['Start at the generator', [1, [['Curve mod 17', 'y² = x³ + 2x + 2'], ['Base point G', '(5, 1)']]], 'Choose private scalar 3. We will compute the corresponding public point 3G using the curve’s point addition rule.'],
    ['Double the point', [2, [['Slope numerator', '3×5² + 2 = 77'], ['Doubling slope', '77 × 9 ≡ 13 mod 17'], ['x = 13² − 2×5', '6 mod 17'], ['2G', '(6, 3)']]], 'Division by 2 means multiplying by its inverse, 9 modulo 17. The new y coordinate is 13 × (5 − 6) − 1, which reduces to 3. Work through the formula below at your own pace.'],
    ['Add G once more', [3, [['Slope through 2G and G', '(3 − 1) / (6 − 5) = 2'], ['x = 2² − 6 − 5', '10 mod 17'], ['Public point 3G', '(10, 6)']]], 'The addition rule gives y = 2 × (6 − 10) − 3 = −11, or 6 modulo 17. The public point is (10, 6). The scalar 3 stays private in a real key pair.']
  ], 'The highlighted dot is the result of the current addition on this toy curve.', ([scalar, rows]) => `<div class="math-scene">${curvePlot(scalar, 'walk-grid')}${calculation(rows)}</div>`);
}

function xorDiagram(plain, mask) {
  const cipher = plain ^ mask;
  const rows = [[plain, 'Plaintext'], [mask, '⊕ Keystream'], [cipher, '= Ciphertext']];
  const equations = Array.from({length: 8}, (_, column) => {
    const shift = 7 - column;
    return `<span style="--column:${column}">Bit ${shift} · ${(plain >> shift) & 1} ⊕ ${(mask >> shift) & 1} = ${(cipher >> shift) & 1}</span>`;
  }).join('');
  return `<figure class="xor-grid"><figcaption>Alice · first byte <strong>0x${cipher.toString(16).padStart(2, '0')}</strong></figcaption>
    ${rows.map(([byte, label], row) => {
      const binary = byte.toString(2).padStart(8, '0');
      return `<div class="xor-row${row === 2 ? ' xor-output' : ''}" style="--row:${row}"><span>${label}</span><code aria-label="${binary}">${[...binary].map((bit, column) =>
        `<i aria-hidden="true" class="${bit === '1' ? 'set' : ''}" style="--column:${column}">${bit}</i>`).join('')}</code></div>`;
    }).join('')}<p>Read down each column. Equal bits give 0. Different bits give 1.</p><div class="xor-equations" aria-hidden="true">${equations}</div></figure>`;
}

function aeadWalk(panel) {
  return phaseLab(panel, 'Watch AES-GCM seal a record', [
    ['Encode the note', [['Plaintext', 'Meet at dawn.'], ['First byte M', '0x4d'], ['First byte in bits', '01001101']], 'Alice encodes the message as bytes and selects a nonce unique for this key. Bob will receive the nonce with the packet.'],
    ['Mask the plaintext', [['Message byte', '01001101'], ['XOR keystream', '11001110'], ['Ciphertext byte', '10000011 = 0x83']], 'AES produces a keystream from counter blocks. XOR it with the plaintext byte by byte. Here the first plaintext byte 0x4d becomes ciphertext byte 0x83.'],
    ['Authenticate the record', [['Nonce · hex', '00 × 12 bytes'], ['Ciphertext · hex', '83c225496d011f4e632fb2bd94'], ['Tag · hex', 'b5ef17e055b83308976668b260340d0b']], 'GCM authenticates the ciphertext, associated data, and their lengths using GHASH and an AES-derived mask. This fixed example uses empty associated data.'],
    ['Check before releasing bytes', [['Received first byte', '0x83 → 0x82'], ['Original tag', 'No longer matches'], ['Bob receives', 'Authentication failure']], 'With the original record, Bob recovers the note. Changing one ciphertext bit while keeping the tag causes verification to fail. Run the experiment with a fresh key to see both results.']
  ], 'A single reproducible AES-256-GCM example uses an all-zero demonstration key and nonce. Each encryption in the live experiment draws a fresh nonce.', (rows, i) => {
    if (i !== 1) return operationStamp(['Alice · encode note', '', 'Alice · compute tag', 'Bob · verify tag'][i]) + calculation(rows);
    return xorDiagram(0x4d, 0xce);
  });
}

function hashWalk(panel) {
  return phaseLab(panel, 'From three bytes to a digest', [
    ['Encode the message', [['Input', 'abc'], ['UTF-8 bytes', '61 62 63'], ['Length', '24 bits']], 'SHA-256 processes bytes in 512-bit blocks. This three-byte message fits into one block after padding.'],
    ['Pad the block', [['Message + padding marker', '61 62 63 80'], ['Fill', '52 zero bytes'], ['64-bit length field', '00 00 00 00 00 00 00 18']], 'The 0x80 byte adds a one bit followed by zeros. The final eight bytes encode the original length. The padded block has exactly 64 bytes.'],
    ['Compress the block', [['Message schedule', '16 words → 64 words'], ['Compression', '64 rounds on eight words'], ['Digest of abc', 'ba7816bf 8f01cfea … f20015ad']], 'Rounds use bitwise functions, rotations, and addition modulo 2³². The working words are added to the starting state. The resulting eight 32-bit words make one 256-bit digest.'],
    ['Change the final byte', [['Input', 'abc → abd'], ['Last byte', '0x63 → 0x64'], ['Digest of abd', 'a52d159f 262b2c6d … 298449c9']], 'The new input has the same length. Its changed bits propagate through the compression rounds. The experiment lets you compare all 64 hexadecimal digits.']
  ], 'Each cell is one byte in hexadecimal. SHA-256 produces 32 digest bytes for either input.', (rows, i) => {
    if (i === 0) return calculation(rows);
    const digest = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
    const edited = 'a52d159f262b2c6ddb724a61840befc36eb30c88877a4030b65cbe86298449c9';
    const block = '61626380' + '00'.repeat(59) + '18';
    const bytes = (i === 1 ? block : i === 2 ? digest : edited).match(/../g);
    const label = ['','Padded block · 64 bytes','Digest of abc · 32 bytes','Digest of abd · 32 bytes'][i];
    const cells = bytes.map((byte, j) => {
      const emphasized = i === 1 ? j < 4 || j === 63 : i === 3 && byte !== digest.slice(2*j, 2*j + 2);
      return `<span class="${emphasized ? 'emphasis' : ''}">${byte}</span>`;
    }).join('');
    return `<figure class="bytes-figure"><figcaption>${label}</figcaption><div class="byte-cells">${cells}</div></figure>`;
  });
}

function latticeWalk(panel) {
  return phaseLab(panel, 'What can an observer learn from a public 6?', [
    ['Make an exact reading', [['Public row', '[3, 5]'], ['Private numbers', '[2, 3]'], ['Multiply and add', '3×2 + 5×3 = 21']], 'Imagine generating a key. You choose two private numbers, 2 and 3. The public row tells you to take three copies of the first number and five of the second. Keep the resulting 21 for the next step.'],
    ['Fit 21 onto a 17-position dial', [['Exact reading', '21'], ['One full turn', '21 − 17'], ['Position on the dial', '4']], 'The dial runs from 0 to 16, then wraps to 0. Starting from 0 and moving 21 places lands on 4. An exact equation would give an observer this position as a constraint on the private numbers.'],
    ['Publish a shifted reading', [['Exact position', '4'], ['Private error', '+2'], ['Public reading', '4 + 2 = 6']], 'You add a small private error before publishing. An observer sees the row and 6. Was the exact position 4 with error +2, or 7 with error −1? Each new row gives another clue about the same secret, but each clue has its own unknown error.']
  ], 'In Experiment, set noise to 2 and look at the first public value. The other two values come from different rows using the same secret.', (rows, i) => {
    const marker = [4, 4, 6][i];
    const strip = Array.from({length:17}, (_, n) => `<span class="${i > 0 && n === marker ? 'selected' : ''} ${i === 2 && n === 4 ? 'origin' : ''}">${n}</span>`).join('');
    return `${calculation(rows)}<div class="residue-strip" aria-label="Residues modulo 17">${strip}</div>`;
  });
}

function searchWalk(panel) {
  const angle = Math.asin(1 / 4);
  const steps = [0, 1, 2, 3].map(round => {
    const chance = Math.sin((2 * round + 1) * angle) ** 2;
    const title = ['Give 16 candidates an equal chance', 'Mark the match and amplify it', 'Use the new amplitudes for a second round', 'Stop after three rounds and measure'][round];
    const explanation = [
      'Imagine a four-bit key and a test that recognizes the correct one. In this example only 0110 passes. The orange bar labels it for you. Before any search, a measurement would return 0110 just once in 16 tries on average.',
      'The quantum test, called an oracle, changes the sign of the matching candidate’s amplitude. That alone leaves its probability unchanged. A second operation reflects all amplitudes about their mean. Together these operations raise the chance of measuring 0110 to about 47%.',
      'The next round starts with the amplitudes left by the first. It applies the same sign change and reflection again. Now 0110 would appear about 91 times in 100 measurements of separately prepared circuits. The other 15 candidates share the remaining probability.',
      'A third round raises the chance to about 96%. A single measurement returns one four-bit string. Check it with the original test. Further rounds can lower the chance again, so the number of rounds matters.'
    ][round];
    return [title, [round, chance], explanation];
  });
  return phaseLab(panel, 'Find one matching key among sixteen', steps, 'Each bar represents one four-bit key, ordered from 0000 to 1111. Height shows measurement probability. The experiment compares how the number of tests grows with key size.', ([round, chance]) => {
    const bars = Array.from({length:16}, (_, i) => `<i class="${i === 6 ? 'target' : ''}" style="--height:${100 * (i === 6 ? chance : (1 - chance) / 15)}%"></i>`).join('');
    return `<div class="amplitudes" aria-hidden="true">${bars}</div><div class="graph-key"><span>Oracle queries · ${round}</span><strong>Key 0110 · ${(100 * chance).toFixed(1)}%</strong></div>`;
  });
}

function threatWalk(panel) {
  const actors = [['Browser', 'browser', 'Downloads payroll'], ['Atlas server', 'site', 'Sends payroll']];
  return phaseLab(panel, 'Follow one payroll export', [
    ['Today · Save a copy of the connection',
      [1, 0, 'Encrypted payroll export', 'Observer saves', 'Full handshake + encrypted records'],
      'The browser and Atlas exchange public key shares. Each combines its own private value with the other’s share to get the same secret. Atlas uses keys derived from that secret to send payroll. An observer can copy the whole exchange on an ordinary computer. The payroll total is still unreadable.'],
    ['Later · Reconstruct the shared secret',
      ['Browser’s public share from the recording', 'Quantum computer runs Shor’s algorithm', 'A matching private value for the browser', 'Combine with Atlas’s recorded public share', 'Original shared secret'],
      'Suppose a large enough fault-tolerant quantum computer becomes available. Shor’s algorithm could work backward from the browser’s public share to its private value. This is the discrete logarithm problem. With that value, the observer could repeat the browser’s calculation using Atlas’s public share.'],
    ['Then · Read the saved payroll record',
      ['Original shared secret + recorded handshake', 'Repeat the TLS key derivation', 'Atlas’s key for sending application data', 'Open and authenticate the saved record', 'Payroll total: $24,100'],
      'Back on an ordinary computer, the observer could use the shared secret to open the encrypted part of the handshake and derive Atlas’s traffic key. With the matching key and nonce, AES-GCM could verify the saved record’s tag and reveal the payroll total. The server could have been offline for years.']
  ], 'This is “harvest now, decrypt later.” The example uses a full TLS 1.3 handshake with X25519, AES-GCM and no pre-shared key.', (data, index) => {
    if (index === 0) return protocolDiagram(actors, data);
    const [input, firstOperation, intermediate, secondOperation, output] = data;
    return `<figure class="recorded-export">
      <figcaption>Observer’s copy · Payroll export</figcaption>
      <div>${escapeHTML(input)}</div>
      ${operationStamp(firstOperation)}
      <div>${escapeHTML(intermediate)}</div>
      ${operationStamp(secondOperation)}
      <strong>${escapeHTML(output)}</strong></figure>`;
  });
}

function pqCertificateWalk(panel) {
  return phaseLab(panel, 'Replace a certificate signature', [
    ['Establish a classical baseline', ['ECDSA P-256', 65, 64], 'In this example the uncompressed public key has 65 bytes. A raw signature has two 32-byte integers. Certificate encoding adds further bytes.'],
    ['Issue with ML-DSA', ['ML-DSA-65', 1952, 3309], 'In a uniform ML-DSA-65 example the issuing CA signs the leaf fields with its ML-DSA private key. Its public verification key is in the issuer certificate.'],
    ['Validate the new chain', ['ML-DSA-65', 1952, 3309], 'The browser follows the same trust path and identity checks. Each issuer signature now requires a supported PQ verifier. The server still proves possession of its own leaf private key separately.']
  ], 'Raw sizes for a single-algorithm example. The experiment compares all three ML-DSA parameter sets.', ([name, key, signature], index) =>
    index === 2 ? protocolDiagram(certificateActors, [2, 2, 'PQ certificate path', 'Verify with issuer public key', name, 'Verify issuer signatures']) :
    byteChart([['Raw public key', key, ''], ['Raw signature', signature, 'peach']], 4627, name + ' · same scale in both steps'));
}

function suiteWalk(panel) {
  return phaseLab(panel, 'Read a gateway purchase order', [
    ['Identify the governing policy', [['System', 'NSS gateway'], ['Acquisition', 'February 2027'], ['Policy', 'CNSS Policy 15']], 'The system owner confirms the gateway will protect an NSS. The buyer needs the applicable product and protocol profiles to specify what the vendor must deliver.'],
    ['Specify the algorithm for each job', [['Establish keys', 'ML-KEM-1024'], ['Sign', 'ML-DSA-87'], ['Encrypt', 'AES-256'], ['Hash', 'SHA-384 or SHA-512']], 'These are the suite’s general-purpose choices. For signing software or firmware, the suite also permits specific LMS and XMSS profiles.'],
    ['Check the three milestones', [['New acquisitions', '1 Jan 2027 · support'], ['Incapable equipment', '31 Dec 2030 · phase out'], ['NSS operations', '31 Dec 2031 · use']], 'The February purchase falls under the acquisition requirement. The later milestones govern equipment retirement and operational use, subject to applicable exceptions.'],
    ['Ask for evidence on this model', [['Vendor evidence', 'Model, version and validation'], ['Network test', 'Negotiated profile'], ['Boot test', 'Signed firmware accepted']], 'Match the delivered configuration to the approval profile. Check both the connection and the device’s ability to authenticate future updates.']
  ], 'Fictional acquisition. Switch to Experiment to compare an NSS gateway, a public website and a firmware signer.', calculation);
}

function frontierGuidanceWalk(panel) {
  const publications = [
    ['Read the joint assessment', [2, 'ONCD, NSA and CISA', 'Threat assessment', 'frontierAssessment'], 'After consulting the companies, the agencies judged that the AI advances did not pose an immediate, widespread threat to the affected cryptography. They called for faster upgrades.'],
    ['Identify who must act', [2, 'NSA', 'NSS operators and vendors', 'nsaTransition'], 'NSA asked NSS owners, operators and vendors to accelerate CNSA 2.0 deployment. For a gateway buyer, that includes checking the firmware verifier before committing to the hardware.'],
    ['Read the industry commitment', [2, 'Eight companies', 'Internet-wide adoption', 'industryStatement'], 'The signatories backed faster adoption of NIST’s PQC algorithms across the internet. A public website chooses its deployment profile under its own requirements.'],
    ['Check the standards assessment', [3, 'NIST', 'Confidence in PQC', 'nistAssessment'], 'NIST stood behind its PQC standards after assessing Anthropic’s research. It urged organizations to move their highest-risk systems first.']
  ];
  return phaseLab(panel, 'Read the December 2026 statements', publications,
    'Dates mark publication. Follow each source to read the assessment or recommendation in its original context.',
    ([, , , source], current) => `<ol class="publication-dates" aria-label="December 2026 publications">
      ${publications.map(([, [day, issuer, subject]], i) => `<li${i === current ? ' aria-current="step"' : ''}>
        <time datetime="2026-12-${pad(day)}">${day} Dec</time><strong>${escapeHTML(issuer)}</strong><span>${escapeHTML(subject)}</span></li>`).join('')}
      </ol><p class="publication-source"><a href="${sources[source][1]}">${escapeHTML(sources[source][0])}</a></p>`);
}

function gatewayMigrationWalk(panel) {
  return phaseLab(panel, 'Trace the gateway and its dependencies', [
    ['Locate the three dependencies', [['TLS exchange', 'ECDH P-384'], ['Certificate chain', 'ECDSA P-384'], ['Boot verifier', 'ECDSA P-384 in ROM']], 'The fielded gateway carries records that must stay private for eight years. Inventorying each use reveals three places to check, even though the inventory has just one device model.'],
    ['Upgrade the TLS configuration', [['TLS version', '1.3'], ['Test peer', 'ML-KEM-1024 negotiated'], ['Server identity', 'Classical chain in use']], 'In this example the TLS stack supports the required key exchange. A test connection confirms that the endpoints selected it. The certificate chain still needs its own migration.'],
    ['Prepare the certificate trust path', [['Issuer', 'PQC-capable CA'], ['Test client', 'New trust anchor installed'], ['Chain test', 'Test certificate accepted']], 'The PKI team prepares a certificate authority and distributes its trust anchor. The client can now verify a test chain before the team changes the gateway credential.'],
    ['Replace the gateway credential', [['Server identity', 'New ML-DSA-87 credential'], ['Test client', 'Chain and identity verified'], ['Boot verifier', 'Original key in ROM']], 'The team issues the new credential and tests server authentication. The certificate change reaches clients that trust the new chain. The chip that verifies firmware uses a separate key.'],
    ['Check the vendor update', [['Software', 'Profile enabled and tested'], ['Boot verifier', 'Fixed in silicon'], ['Vendor finding', 'Hardware change required']], 'The equipment team tests the vendor release and checks the settings it enables. The vendor confirms that software cannot change which signature scheme the boot chip accepts.'],
    ['Assign the remaining risk', [['Until replacement', 'Restrict access and monitor'], ['Equipment owner', 'Schedule hardware refresh'], ['Purchase requirement', 'Verify PQ-signed firmware']], 'Record the old verifier, its owner and the replacement milestone. Require the new model to demonstrate its boot trust path. Keep the fielded device on the risk register until replacement is verified.']
  ], 'Fictional gateway and test results. The sequence applies the six actions in NSA’s December 2026 advisory.', calculation);
}

function hybridWalk(panel) {
  return phaseLab(panel, 'Follow the Atlas edge change', [
    ['Read the classical baseline', [['Client X25519 share', '32 B'], ['Server X25519 share', '32 B']],
      'The browser and the Atlas edge each send one ephemeral public share in the classical example. Treat these numbers as payload lengths for the two key-share fields.'],
    ['Work the hybrid client share', [0, 1, 'ClientHello', 'One key-share payload', '1,184 B + 32 B = 1,216 B', 'Generate shares'],
      'The browser puts its ML-KEM encapsulation key before its X25519 share. The edge uses these public values to prepare its response.'],
    ['Find the parts of the response', [1, 0, 'ServerHello', 'One key-share payload', 'ML-KEM ciphertext + X25519 share', 'Build share'],
      'The edge places the ML-KEM ciphertext before its X25519 share. Work out the server payload in the exercise below, then compare it in the experiment.'],
    ['Check server identity separately', [1, 0, 'Certificate and CertificateVerify', 'Atlas edge', 'Existing certificate and signature', 'Sign transcript', 'Verify identity'],
      'This example keeps classical server authentication. The browser validates the path and hostname and verifies the server’s signature over context-bound handshake data.']
  ], 'A key-share payload measures one field. To measure entire messages, capture the full handshake.',
  (data, index) => index === 0 ? calculation(data) : protocolDiagram(tlsActors, data));
}

function pilotWalk(panel) {
  return phaseLab(panel, 'Read the change ticket', [
    ['Find the governing limit', [['Policy', 'Per-client-cohort limit'], ['Owner', 'Service team'], ['Dependency', 'Older clients']],
      'Read the approved limit and identify the cohorts before applying a rollout decision.'],
    ['Read the TLS evidence', [['ServerHello', 'Selected group'], ['CertificateVerify', 'Server signature'], ['Name check', 'Requested service and certificate DNS name']],
      'Use the group, proof of possession, and service identity check to answer different questions about the same connection.'],
    ['Record the decision and follow-up', [['Recommendation', 'Decision and evidence'], ['Inventory', 'Purpose, owner, profile, lifetime, dependency'], ['Follow-up', 'Next measurement and owner']],
      'Use the case below to support each statement. Give the next owner enough detail to act.']
  ], 'The full case and its scoring criteria are below.', calculation);
}

// A walkthrough with a fixed worked example can also have a freely editable experiment.
const workedLessons = {
  encryption: cipherWalk, 'authenticated-encryption': aeadWalk, hashes: hashWalk,
  rsa: rsaWalk, 'elliptic-curves': curveWalk, signatures: signatureWalk, certificates: certificateWalk,
  'quantum-threat': threatWalk, 'hashes-passwords': searchWalk, lattices: latticeWalk, 'hybrid-tls': hybridWalk, pki: pqCertificateWalk, cnsa: suiteWalk
};
labs['pilot-review'] = pilotWalk;
labs['frontier-ai-guidance'] = frontierGuidanceWalk;
labs['nss-migration'] = gatewayMigrationWalk;

function mountLessonActivity(panel, id) {
  if (!workedLessons[id]) { labs[id](panel); return; }
  panel.innerHTML = `<div class="activity-modes" role="group" aria-label="Activity view">
    <button type="button" aria-pressed="true" aria-controls="guided-view">Walkthrough</button>
    <button type="button" aria-pressed="false" aria-controls="experiment-view">Experiment</button></div>
    <div id="guided-view"></div><div id="experiment-view" class="lab-view" data-heading-id="experiment-title" hidden></div>`;
  const guided = panel.querySelector('#guided-view');
  const experiment = panel.querySelector('#experiment-view');
  const buttons = [...panel.querySelectorAll('.activity-modes button')];
  const player = workedLessons[id](guided);
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    const experimenting = i === 1;
    if (experimenting) {
      player.pause();
      if (!experiment.hasChildNodes()) labs[id](experiment);
    }
    guided.hidden = experimenting;
    experiment.hidden = !experimenting;
    buttons.forEach((item, j) => item.setAttribute('aria-pressed', String(i === j)));
    panel.setAttribute('aria-labelledby', experimenting ? 'experiment-title' : 'activity-title');
  }));
}

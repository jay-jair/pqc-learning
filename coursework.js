'use strict';

const choice = (prompt, options, answer, explanation, hint) =>
  ({prompt, options, answer, explanation, hint});
const numberAnswer = (prompt, answer, explanation, hint, corrections = {}) =>
  ({prompt, answer, explanation, hint, corrections});

const placementPractice = {
  title: 'Three questions about HTTPS',
  intro: 'Try these before opening a refresher. You can start with any lesson in the course outline.',
  cases: [{questions: [
    {...choice('A download and its published SHA-256 digest match. What else do you need to rely on the digest?',
      ['A trusted source for the expected digest', 'The publisher’s decryption key', 'A longer copy of the same digest'], 0,
      'A trusted expected digest lets you check that the bytes match the known copy.', 'If someone controls both downloads, they can publish a matching pair.'),
    review: ['Review digests', 'hashes']},
    {...choice('The certificate path is trusted. You requested files.atlas.example and the only certificate DNS name is api.atlas.example. What should the client do?',
      ['Accept because the root is trusted', 'Reject because the requested name is absent', 'Accept because the two names share a suffix'], 1,
      'The service name must match an eligible DNS name in the certificate.', 'Path validation and checking the requested service name serve distinct purposes.'),
    review: ['Review service identity', 'certificates']},
    {...choice('Which part of an ephemeral TLS key pair goes into the key-share field?',
      ['The shared secret', 'The private key', 'The public share'], 2,
      'Each endpoint sends its public share and keeps its private material local.', 'The peer needs an input it can combine with its own private key.'),
    review: ['Review key agreement', 'diffie-hellman']}
  ]}],
  placement: true
};

const routeCheckpoint = {
  title: 'Identify what each artifact proves',
  intro: 'A teammate is reviewing a release and its HTTPS delivery. Match each observation to the claim it supports.',
  cases: [{questions: [
    choice('The release matches a SHA-256 digest you obtained from a trusted release manifest. What does that establish?',
      ['Only the publisher can read the release', 'These bytes match the copy identified by the digest', 'The digest itself identifies the publisher'], 1,
      'A trusted expected digest checks the exact bytes.', 'Consider whether SHA-256 takes a secret signing key as input.'),
    choice('A readable release note has a valid signature under the publisher’s trusted key. What can you tell?',
      ['The note can only be read by the device', 'The release is permitted by every device’s rollback policy', 'The signature authenticates the note’s exact bytes under that key'], 2,
      'A verifier can check the signed bytes with the publisher’s authentic public key.', 'The verifier still sees the note, and installation policy is a separate decision.'),
    choice('A modified AES-GCM record fails authentication. How should the application handle it?',
      ['Process the bytes with a warning', 'Discard it without processing plaintext', 'Accept it if the nonce is unchanged'], 1,
      'Authenticated decryption withholds plaintext when verification fails.', 'A valid nonce does not repair an invalid tag.'),
    choice('Who could have created a valid tag for a record under the shared AES-GCM key?',
      ['Either endpoint that holds the key', 'Only the endpoint named in the message', 'Anyone who knows the nonce'], 0,
      'Both holders of the shared secret can generate a tag.', 'Ask which participants can run the sealing operation with that same key.')
  ]}]
};

const certificatePractice = {
  title: 'Diagnose a service identity check',
  intro: 'Each case models one certificate check. Pick a verdict and cite the field that supports it.',
  cases: [
    {evidence: [['Requested host', 'exports.atlas.example'], ['Certificate DNS name (SAN)', 'api.atlas.example'], ['Certificate path', 'Trusted and in date']],
      questions: [
        choice('What should the client do?', ['Accept the connection', 'Reject the connection'], 1,
          'Reject. The leaf does not identify the requested service.', 'A trusted chain alone cannot identify the requested service.'),
        choice('Which evidence supports that verdict?', ['Both names end in atlas.example', 'The leaf chains to a trusted root', 'The requested host and the certificate DNS name differ'], 2,
          'Compare exports.atlas.example with the leaf DNS name api.atlas.example.', 'Compare the reference hostname with the certificate’s DNS names.')
      ]},
    {evidence: [['Requested host', 'files.atlas.example'], ['Certificate DNS name (SAN)', 'files.atlas.example'], ['Certificate path', 'Issuer signatures and dates valid. Root absent from the client trust store.']],
      questions: [
        choice('What should the client do?', ['Reject the connection', 'Accept the connection'], 0,
          'Reject. The client has no trust anchor for this path.', 'A matching certificate name still requires a validated path.'),
        choice('Which evidence supports that verdict?', ['The signatures verify using the presented chain', 'The root is absent from the client trust store', 'The requested hostname matches the leaf DNS name'], 1,
          'The client uses a locally trusted anchor to establish trust in an otherwise valid path.', 'Which evidence tells you whether the client trusts the issuing chain?')
      ]}
  ]
};

const kemPractice = {
  title: 'Predict the other-key run',
  intro: 'Leave the ciphertext alone and give the recipient a fresh, valid decapsulation key. Predict the result before running the variation.',
  cases: [{questions: [
    choice('What will the script report?', ['An empty recipient output', 'Two matching 32-byte strings', 'Two 32-byte strings that differ'], 2,
      'Expect two 32-byte strings and “Secrets match: False.” Implicit rejection produces a fallback secret when decapsulation detects the inconsistency.',
      'Consider whether ML-KEM signals an inconsistent ciphertext by changing the length of its return value. Check the prediction, then compare with the actual command output.')
  ]}]
};

const hybridPractice = {
  title: 'Review the edge change',
  intro: 'The proposal enables X25519MLKEM768 and keeps the existing certificate. Work from the selected group’s fields. Compare your answer with the diagram’s Byte counts view afterward.',
  cases: [
    {evidence: [['Classical key-share payloads', '32 B client, 32 B server'], ['Worked hybrid client payload', '1,184 B ML-KEM encapsulation key + 32 B X25519 share = 1,216 B'],
      ['Hybrid server fields', '1,088 B ML-KEM ciphertext and 32 B X25519 share'], ['CertificateVerify', 'ECDSA under the leaf key']],
      questions: [
        numberAnswer('Hybrid server key-share payload in bytes', 1120, '1,088 + 32 = 1,120 B.', 'Add both public fields in the server share.',
          {1088: '1,088 B is the ciphertext length. Include the X25519 share.'}),
        numberAnswer('Extra key-share payload bytes across both directions', 2272, '1,216 + 1,120 − (32 + 32) = 2,272 B.', 'Subtract the total classical payload from the total hybrid payload.',
          {2336: '2,336 B is the combined hybrid payload. The baseline already uses 64 B.'}),
        choice('What does the 1,216 B client figure measure?', ['The full ClientHello', 'One hybrid key_exchange field', 'Both participants’ public fields'], 1,
          'It measures one key-share payload. Use a complete trace to estimate handshake bytes or packet count.', 'The ClientHello also includes other fields and extensions.'),
        choice('What authenticates the server in this trace?', ['The ML-KEM ciphertext', 'The X25519 secret', 'Certificate validation and CertificateVerify'], 2,
          'The negotiated group establishes keying material. The certificate and handshake signature authenticate the server.',
          'Find the message that proves possession of the leaf private key.')
      ]},
    {evidence: [['Negotiated group', 'X25519MLKEM768'], ['Certificate path', 'Trusted and in date'],
      ['Requested host', 'archive.atlas.example'], ['Certificate DNS name (SAN)', 'images.atlas.example']],
      questions: [
        choice('What should the client do?', ['Continue because the selected group is hybrid', 'Reject the connection', 'Retry with X25519 and accept the same certificate'], 1,
          'Reject. The selected key-exchange group does not authenticate the requested hostname.', 'Compare the requested hostname with the identity in the leaf.'),
        choice('Which evidence determines the result?', ['The client selected a hybrid group', 'The certificate is in date', 'archive.atlas.example differs from images.atlas.example'], 2,
          'The leaf does not cover the requested service.', 'A valid path and validity period can also be present in a rejected connection.')
      ]}
  ]
};

function pilotCase(host, certificateHost, lifetime, currentFailures, olderFailures, limit) {
  const group = 'X25519MLKEM768';
  const currentRate = currentFailures / 2;
  const olderRate = olderFailures / 2;
  const hold = Math.max(currentRate, olderRate) > limit;
  const decision = hold ? 'Hold expansion under the approved policy' : 'Recommend expansion under the approved policy';
  const rates = 'Current client ' + currentRate + '%. Older client ' + olderRate + '%.';
  const next = hold ? 'Compare failure stages by client version, then retest both cohorts' :
    'Expand by cohort and monitor failures and identity checks against the same limit';
  const inventory = host + ' · TLS key establishment · Edge team · ' + lifetime + ' years · ' + group + ' · client compatibility';
  return {
    evidence: [
      ['Service and confidentiality', host + ' · ' + lifetime + ' years. The Edge team owns TLS termination. The Certificate team owns the chain.'],
      ['Approved limit', 'Each client cohort must have at most ' + limit + '% failed connections and identity checks must pass. The approved control profile remains available.'],
      ['Control results', 'Current client 0/200 failures. Older client 0/200 failures.'],
      ['Pilot results', 'Current client ' + currentFailures + '/200 failures. Older client ' + olderFailures + '/200 failures.'],
      ['Successful pilot trace', 'ServerHello selected ' + group + '. CertificateVerify used the existing ECDSA leaf key.'],
      ['Service identity tests', 'The certificate for ' + host + ' passed. A separate negative test presented a trusted chain for ' + certificateHost + ' while requesting ' + host + '. The client rejected it.']
    ],
    criteria: [
      {title: 'Key establishment and server authentication', questions: [
        choice('What changed in the successful pilot trace?', ['Key establishment became hybrid. Server authentication stayed classical.', 'Both key establishment and authentication became post-quantum.', 'Only the certificate signature changed.'], 0,
          'The selected group and the signature serve different roles.', 'Read the selected group and CertificateVerify independently.'),
        choice('Which lines support that interpretation?', ['The two failure counts', 'The selected group and ECDSA CertificateVerify', 'The certificate dates alone'], 1,
          'ServerHello gives the group. CertificateVerify identifies the handshake signature.', 'Cite one field for each role.')
      ]},
      {title: 'Rollout decision', questions: [
        choice('What do you recommend?', ['Hold expansion under the approved policy', 'Recommend expansion under the approved policy'], hold ? 0 : 1,
          decision + '.', 'Apply the approved limit to each cohort. Check the positive and negative identity outcomes.'),
        choice('Which calculation should drive the decision?', [rates, 'Combine both cohorts into one rate', 'Use the control failure rates alone'], 0,
          rates + ' Apply the ' + limit + '% limit to each one.', 'Compute failures divided by attempts for each cohort.')
      ]},
      {title: 'Service identity', questions: [
        choice('What does the separate negative test show?', ['An expected identity rejection', 'An unexpected negotiation failure', 'Evidence that the leaf signing key was compromised'], 0,
          'A client should reject a certificate for a different service.', 'The test intentionally presented the wrong service identity.'),
        choice('Which evidence explains the rejection?', ['The hybrid group selection', 'The per-cohort failure count', 'The requested hostname differs from the certificate DNS name'], 2,
          'The client requested ' + host + ' and received a certificate for ' + certificateHost + '.', 'Identify the two names involved in the test.')
      ]},
      {title: 'Inventory and next test', questions: [
        choice('What belongs in the inventory for this change?', ['Rotate the application data key', 'TLS key establishment, Edge owner, lifetime, group, client compatibility', 'Certificate expiration date and firmware signer only'], 1,
          'Record the cryptographic purpose, owner, lifetime, deployed group, and upgrade dependency.', 'Identify what the change touches and which team operates it.'),
        choice('What should the Edge team do next?', [
          'Expand by cohort and monitor failures and identity checks against the same limit',
          'Replace the chain before looking at pilot evidence',
          'Compare failure stages by client version, then retest both cohorts'
        ], hold ? 2 : 0, next + '.', 'Choose the action that follows from the cohort evidence and policy.')
      ]}
    ],
    model: decision + '. ' + rates + ' The per-cohort limit is ' + limit +
      '%. The negative identity test rejected the different hostname as expected. The successful trace used hybrid key establishment and ECDSA server authentication. ' + next + '.',
    inventory
  };
}

const pilotPractice = {
  title: 'Submit your review',
  intro: 'Use the fictional change ticket below. Draft one recommendation and one inventory row. The knowledge check scores four evidence criteria. Compare your written draft with the model after submitting.',
  scored: true,
  cases: [
    pilotCase('exports.atlas.example', 'api.atlas.example', 8, 0, 12, 1),
    pilotCase('archive.atlas.example', 'files.atlas.example', 5, 1, 4, 2),
    pilotCase('reports.atlas.example', 'static.atlas.example', 10, 6, 0, 2)
  ],
  review: [['Revisit certificate diagnosis', 'certificates', 'practice'], ['Revisit hybrid TLS', 'hybrid-tls', 'practice'], ['Revisit inventory and policy', 'crypto-agility']]
};

const lessonPractice = {
  signatures: routeCheckpoint,
  tls: {
    title: 'Annotate a classical TLS trace',
    intro: 'This excerpt models a full certificate-authenticated connection. Assign a role to each part before checking the answers.',
    cases: [{evidence: [
      ['ClientHello', 'Client → server · key_share X25519 public value'],
      ['ServerHello', 'Server → client · selected X25519 group and server public share'],
      ['Protected server messages', 'Certificate for atlas.example, CertificateVerify, Finished'],
      ['First application record', 'Client → server · ciphertext and authentication tag']
    ], questions: [
      choice('What does the client combine with the server’s public share?', ['The CA’s public key', 'The client’s own private scalar', 'The server’s authentication tag'], 1,
        'The client combines its own ephemeral private scalar with the server’s public share.', 'Each side keeps one value local from its ephemeral key pair.'),
      choice('Which pair identifies the issuer’s signature and the server’s proof of possession?', ['Both are signatures by the issuing CA', 'The AEAD tag and the ClientHello share', 'The signature on the leaf certificate and the server’s CertificateVerify'], 2,
        'The CA signs the leaf certificate. The server signs context-bound transcript data with the leaf’s private key.', 'Look for one signature about identity and a separate proof tied to this connection.'),
      choice('Which keys protect the first application record?', ['The client write key and the server’s matching read key', 'The server write key and its own read key', 'The leaf verification key and the CA signing key'], 0,
        'The client write key protects traffic in that direction. The server derives the matching read key.', 'Follow the direction of the application record.')
    ]}]
  },
  certificates: certificatePractice,
  'quantum-basics': {
    title: 'Check the reasoning',
    intro: 'A colleague says a quantum computer could read every candidate factor in one measurement. Use the two diagrams to explain where the advantage comes from.',
    cases: [{questions: [
      choice('Suppose you measure the qubit immediately after the first H. What does one run return?', ['Both possible values and their amplitudes', 'One bit, with equal chances of 0 and 1', 'Always 0, because the qubit started at 0'], 1,
        'One measurement yields one bit. Leaving the qubit unmeasured allows the second H to recombine its amplitudes.', 'Look at the two bars after the first gate. They describe the odds across repeated preparations.'),
      choice('Which task does the quantum circuit help with in the RSA example?', ['Multiply the factors to check their product', 'Read an entire list of candidate factors', 'Obtain measurement samples that reveal the period'], 2,
        'Interference concentrates the readout around frequencies tied to the period. Classical arithmetic checks a candidate period and extracts factors.', 'Trace the measurement of 4 through the fraction 4/16. What does the denominator suggest?')
    ]}]
  },
  'quantum-threat': {
    title: 'Pick a service to inventory first',
    intro: 'Both Atlas services use classical X25519 key agreement at the edge. Assume their traffic can be recorded today and the team can start one inventory this quarter.',
    cases: [{evidence: [
      ['Exports', 'Records need 8 years of confidentiality. Updating all clients takes 18 months.'],
      ['Status', 'Messages need 30 days of confidentiality. Updating clients takes 2 weeks.']
    ], questions: [
      choice('Where should Atlas start?', ['Status, because it can upgrade first', 'Exports, because it combines a long data lifetime and slow client upgrades', 'Either one, because the group is the same'], 1,
        'Start with Exports. Long-lived data and a long upgrade lead time both increase its priority.', 'Compare confidentiality lifetime and remediation lead time together.'),
      choice('Which part of the recording would the observer give to a future quantum computer running Shor’s algorithm?', ['The payroll ciphertext, to recover the total directly', 'A public key share, to recover a matching private value', 'The record’s authentication tag, to recover the AES key'], 1,
        'A public share is the starting point. A matching private value and the other public share yield the shared secret. Ordinary TLS key derivation and record decryption do the rest.', 'Think back to what the browser combined with the server’s public share during the handshake.')
    ]}]
  },
  'run-ml-kem': kemPractice,
  'hybrid-tls': hybridPractice,
  'crypto-agility': {
    title: 'Complete the edge inventory',
    intro: 'Atlas is considering a hybrid key-exchange change. Turn the hands-on evidence into one service inventory row before reviewing the full ticket.',
    cases: [{evidence: [
      ['Service', 'exports.atlas.example'],
      ['Deployment', 'Edge team terminates TLS. Certificate team issues the chain. Older client support is unverified.'],
      ['Confidentiality requirement', 'Exported records must stay private for 8 years.'],
      ['Proposed group', 'X25519MLKEM768']
    ], questions: [
      choice('Which inventory row tracks the change?', [
        'exports.atlas.example · certificate issuance · Certificate team · 8 years · existing chain',
        'exports.atlas.example · rollback checks · Device team · 8 years · update signing',
        'exports.atlas.example · TLS key establishment · Edge team · 8 years · X25519MLKEM768 · client support'
      ], 2, 'That row records the affected cryptographic purpose, owner, data lifetime, proposed profile and dependency.',
      'Identify the team that operates the component whose group changes.'),
      choice('What should the pilot measure before expansion?', ['Negotiated groups, failures by client cohort, and latency against approved limits', 'Only the number of bytes in the ML-KEM ciphertext', 'Only the expiry date of the leaf'], 0,
        'Cohort results show who can negotiate and connect. Use the same measurements to judge further expansion.', 'Look for evidence that measures compatibility and service performance.')
    ]}]
  },
  'pilot-review': pilotPractice,
  'frontier-ai-guidance': {
    title: 'Brief the service owner',
    intro: 'A colleague asks what the December announcements mean for an encrypted archive. Choose the sentence you could support with the public record.',
    cases: [{questions: [
      choice('Which update belongs in the briefing?', [
        'The agencies confirmed that a frontier model decrypted the archive.',
        'The disclosures add urgency to migration. Check the archive’s key protection and how long its contents must remain private.',
        'NIST withdrew its PQC standards after reviewing the research.'
      ], 1, 'The agencies describe an emerging risk. NIST continues to recommend its PQC standards and prioritizes high-risk deployments.', 'Look for a statement that reflects both the December 2 assessment and NIST’s December 3 response.')
    ]}]
  },
  'nss-migration': {
    title: 'Review a replacement offer',
    intro: 'A vendor offers a controller for a new NSS acquisition in March 2027. Use the purchase evidence below to decide what to tell the buyer.',
    cases: [{evidence: [
      ['Network test', 'The exact model negotiated ML-KEM-1024 in a test connection.'],
      ['Update path', 'The vendor promises new signing software next year. The boot chip’s verification capabilities are undocumented.'],
      ['Service life', 'The controller is expected to run through 2036.']
    ], questions: [
      choice('What does the network test establish?', ['This model negotiated the required key exchange with the test peer.', 'Every signature used by the controller meets the profile.', 'The controller can authenticate future firmware updates.'], 0,
        'The negotiated group is evidence about the connection’s key exchange. Firmware verification happens in a different component.', 'Look at which operation the peers actually tested.'),
      choice('What evidence is still needed before accepting the boot capability?', ['A later network trace with the same negotiated group', 'The date the vendor plans to release its signing tool', 'The model’s applicable validation and a boot test with firmware signed under the required profile'], 2,
        'The buyer needs evidence that the delivered verifier supports the required signature path over the controller’s service life.', 'A signing tool produces a signature. Which component must accept it when the controller starts?')
    ]}]
  }
};

const lessonContext = {
  hashes: [['Review plaintext and ciphertext', 'encryption']],
  'authenticated-encryption': [['Compare a digest with an authentication tag', 'hashes', 'explanation']],
  'key-derivation': [['Review the origins of a shared secret', 'diffie-hellman', 'explanation']],
  'elliptic-curves': [['Derive the doubling slope at your own pace', 'elliptic-curves', 'curve-derivation']],
  tls: [['Review HKDF and traffic direction', 'key-derivation', 'explanation'], ['Review certificate identity', 'certificates', 'explanation']],
  'quantum-basics': [['Review how RSA uses two primes', 'rsa'], ['Try measuring two qubits', 'bell-circuit']],
  'quantum-threat': [['Review qubits and Shor’s algorithm', 'quantum-basics'], ['Revisit the TLS handshake', 'tls'], ['See how a private value becomes a public point', 'elliptic-curves']],
  kem: [['Run the ML-KEM exchange on a CPU', 'run-ml-kem', 'local-experiment'], ['Explore the lattice arithmetic', 'lattices']],
  'run-ml-kem': [['Review encapsulation and decapsulation', 'kem', 'explanation']],
  'hybrid-tls': [['Run the standalone ML-KEM exchange', 'run-ml-kem', 'local-experiment'], ['Review the classical TLS trace', 'tls', 'practice']],
  pki: [['Review service identity checks', 'certificates', 'practice']],
  'crypto-agility': [['Open the pilot change ticket', 'pilot-review']],
  'pilot-review': [['Review hybrid TLS field sizes', 'hybrid-tls', 'practice'], ['Review the service inventory', 'crypto-agility', 'practice']]
};

const lessonReadings = {
  'hashes-passwords': ['Read the phone-directory example in the abstract for another way to picture the search space.', 'Grover’s search paper', 'https://arxiv.org/abs/quant-ph/9605043'],
  'quantum-threat': ['For the mathematics behind the quantum step, see the discrete logarithm problem in', 'Peter Shor’s original paper', 'https://arxiv.org/abs/quant-ph/9508027'],
  'authenticated-encryption': ['Find the rule for reusing a GCM IV with the same key.', 'NIST SP 800-38D §8', sources.gcm[1]],
  'key-derivation': ['Compare the toy HKDF extract input and PRK prefix with the SHA-256 test vector.', 'RFC 5869 Appendix A.1', sources.kdf[1] + '#appendix-A.1'],
  certificates: ['Find the check that compares the client’s reference identity with the certificate’s presented identity.', 'RFC 9525 §6', sources.name[1] + '#section-6'],
  tls: ['Find the public shares and the protected server messages in the full handshake diagram.', 'RFC 9846 §2.1', sources.tls[1] + '#section-2.1'],
  kem: ['Compare the encapsulation key and ciphertext lengths for ML-KEM-768.', 'FIPS 203 parameter sizes', sources.kem[1]],
  'hybrid-tls': ['Locate the key_exchange field and verify the order of its components.', 'RFC 10024 §§4.1–4.2', sources.hybrid[1] + '#section-4.1'],
  'pq-signatures': ['Compare the raw signature sizes of ML-DSA-44 and ML-DSA-65 before discussing a firmware budget.', 'FIPS 204 Table 2', sources.dsa[1]],
  'crypto-agility': ['Find an operational practice you could use to test a change in cryptographic policy.', 'NIST considerations for achieving crypto-agility', sources.agility[1]]
};

const curvePractice = {
  title: 'Calculate the doubling slope',
  intro: 'For the point G = (5, 1) on the curve with a = 2 modulo 17, the doubling slope uses (3x² + a) divided by 2y. Divide by multiplying by the modular inverse.',
  cases: [{questions: [
    numberAnswer('What is the unreduced numerator 3x² + a?', 77, '3 × 5² + 2 = 77.', 'Square 5, multiply by 3, then add 2.'),
    numberAnswer('What is the slope modulo 17?', 13, 'The inverse of 2 is 9. The remainder of 77 × 9 divided by 17 is 13.', 'Multiply by 9, then take the remainder modulo 17.')
  ]}]
};

function renderCurveDerivation() {
  return '<details id="curve-derivation" class="disclosure"><summary>Work through the doubling slope</summary><div id="curve-practice"></div></details>';
}

function practiceFields(questions, prefix, start = 0) {
  return questions.map((item, index) => {
    const name = 'answer-' + (start + index);
    const id = prefix + '-' + name;
    const attributes = `id="${id}" name="${name}" aria-describedby="${id}-feedback" required`;
    return `<div class="practice-field"><label for="${id}">${escapeHTML(item.prompt)}</label>
      ${item.options ? `<select ${attributes}><option value="">Choose an answer</option>
        ${item.options.map((label, i) => `<option value="${i}">${escapeHTML(label)}</option>`).join('')}</select>`
        : `<input ${attributes} type="number" min="0" step="1">`}
      <span id="${id}-feedback" class="answer-feedback" hidden></span></div>`;
  }).join('');
}

function practiceLinks(links) {
  return links.length ? `<ul class="context-links">${links.map(([label, id, anchor]) =>
    `<li><a href="${lessonUrl(id)}${anchor ? '#' + anchor : ''}">${escapeHTML(label)}</a></li>`).join('')}</ul>` : '';
}

function mountPractice(panel, practice, assignedCase = null) {
  const selectedCase = Number.isInteger(assignedCase) && practice.cases[assignedCase] ? assignedCase :
    practice.scored ? readStored('cipher-atlas-pilot-case', 'sessionStorage') : null;
  let caseIndex = Number.isInteger(selectedCase) && practice.cases[selectedCase] ? selectedCase : 0;
  const titleId = panel.id === 'practice' ? 'practice-title' : panel.id + '-title';
  panel.innerHTML = `<div class="practice-body"><h2 id="${titleId}">${escapeHTML(practice.title)}</h2>
    <p>${escapeHTML(practice.intro)}</p><div class="practice-case"></div></div>`;
  const display = panel.querySelector('.practice-case');

  function showCase() {
    const current = practice.cases[caseIndex];
    const criteria = current.criteria;
    const questions = current.questions || criteria.flatMap(criterion => criterion.questions);
    const draftKey = 'cipher-atlas-pilot-' + caseIndex;
    if (practice.scored) writeStored('cipher-atlas-pilot-case', caseIndex, 'sessionStorage');
    display.innerHTML = `
      ${practice.cases.length > 1 ? `<p class="small-label case-number" tabindex="-1">Case ${caseIndex + 1} of ${practice.cases.length}</p>` : ''}
      ${current.evidence ? `<dl class="practice-evidence">${current.evidence.map(([label, value]) =>
        `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join('')}</dl>` : ''}
      <form class="practice-form">
        ${practice.scored ? `<label class="practice-field">Recommendation<textarea name="recommendation" rows="4" required></textarea></label>
          <label class="practice-field">Inventory row<textarea name="inventory" rows="2" required></textarea></label>` : ''}
        ${criteria ? criteria.map((criterion, i) => `<fieldset><legend>${escapeHTML(criterion.title)}</legend>
          ${practiceFields(criterion.questions, panel.id, i * 2)}<p class="criterion-score" hidden></p></fieldset>`).join('') : practiceFields(questions, panel.id)}
        <div class="practice-actions"><button class="button primary" type="submit">${practice.scored ? 'Score this review' : 'Check answers'}</button>
        ${practice.cases.length > 1 ? `<button class="button practice-next" type="button" hidden>${(caseIndex + 1) % practice.cases.length === 0 ? 'Return to the first case' : 'Try a different case'}</button>` : ''}</div>
        <p class="practice-status" role="status"></p><div class="practice-followup"></div>
      </form>`;
    const form = display.querySelector('form');
    const status = form.querySelector('.practice-status');
    const feedback = [...form.querySelectorAll('.answer-feedback')];
    const followup = form.querySelector('.practice-followup');
    const differentCase = form.querySelector('.practice-next');
    if (practice.scored) {
      const drafts = [...form.querySelectorAll('textarea, select')];
      const saved = readStored(draftKey, 'sessionStorage');
      drafts.forEach(field => { field.value = saved?.[field.name] || ''; });
      form.addEventListener('input', () => writeStored(draftKey,
        Object.fromEntries(drafts.map(field => [field.name, field.value])), 'sessionStorage'));
    }

    form.addEventListener('input', event => {
      if (!event.target.name.startsWith('answer-')) return;
      const fieldFeedback = event.target.closest('.practice-field').querySelector('.answer-feedback');
      fieldFeedback.hidden = true;
      fieldFeedback.textContent = '';
      status.textContent = '';
      followup.replaceChildren();
      form.querySelectorAll('.criterion-score').forEach(result => { result.hidden = true; });
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const results = questions.map((item, i) => {
        const value = Number(form.elements.namedItem('answer-' + i).value);
        const correct = value === item.answer;
        feedback[i].dataset.correct = String(correct);
        feedback[i].textContent = correct ? 'Correct. ' + item.explanation :
          'Revise. ' + (item.corrections?.[value] || item.hint);
        feedback[i].hidden = false;
        return Number(correct);
      });
      const score = results.reduce((total, result) => total + result, 0);
      if (criteria) {
        const scores = criteria.map((_, i) => results[2 * i] + results[2 * i + 1]);
        form.querySelectorAll('.criterion-score').forEach((line, i) => {
          line.textContent = scores[i] + ' of 2 points';
          line.hidden = false;
        });
        const passed = score >= 7 && scores[1] === 2 && scores[2] === 2;
        status.textContent = score + ' of 8 points. ' + (passed ? 'Pass.' : 'Review the evidence and retry. Passing requires at least 7 points and full credit for rollout and identity.');
        followup.innerHTML = `<details class="practice-model"><summary>Compare with the model review</summary>
          <p>${escapeHTML(current.model)}</p><p><strong>Inventory row</strong> ${escapeHTML(current.inventory)}</p></details>
          ${passed ? '' : practiceLinks(practice.review)}`;
      } else {
        status.textContent = score + ' of ' + questions.length + ' correct. ' +
          (score === questions.length ? 'All answers correct.' : 'Use the feedback and check again.');
      }
      if (practice.placement) {
        const links = [['Start with unit 1', coreLessons[0]]];
        if (score === questions.length) links.unshift(['Continue to unit 2 and annotate the TLS trace', 'tls', 'practice']);
        questions.forEach((item, i) => { if (!results[i]) links.push(item.review); });
        followup.innerHTML = practiceLinks(links);
      }
      if (differentCase) differentCase.hidden = false;
    });
    differentCase?.addEventListener('click', () => {
      caseIndex = (caseIndex + 1) % practice.cases.length;
      showCase();
      display.querySelector('.case-number').focus();
    });
  }
  showCase();
}

'use strict';

const sources = {
  engineers: ['RFC 9958 · Post-Quantum Cryptography for Engineers', 'https://www.rfc-editor.org/rfc/rfc9958.html', 'An engineering overview of the quantum threat, PQC families, and deployment trade-offs.'],
  kem: ['NIST FIPS 203 · ML-KEM', 'https://csrc.nist.gov/pubs/fips/203/final', 'Module-lattice key encapsulation, its three parameter sets, and exact byte sizes.'],
  dsa: ['NIST FIPS 204 · ML-DSA', 'https://csrc.nist.gov/pubs/fips/204/final', 'Module-lattice digital signatures. See Table 2 for public-key and signature sizes.'],
  slh: ['NIST FIPS 205 · SLH-DSA', 'https://csrc.nist.gov/pubs/fips/205/final', 'A stateless hash-based alternative for digital signatures.'],
  hqc: ['NIST · HQC selection', 'https://www.nist.gov/news-events/news/2025/03/nist-selects-hqc-fifth-algorithm-post-quantum-encryption', 'The selection of a code-based KEM to diversify the mathematical assumptions behind key establishment.'],
  tls: ['RFC 9846 · TLS 1.3', 'https://www.rfc-editor.org/rfc/rfc9846.html', 'The TLS 1.3 specification. Section 4 covers the handshake and Section 7 the key schedule.'],
  hybrid: ['RFC 10024 · Hybrid ML-KEM groups for TLS 1.3', 'https://www.rfc-editor.org/rfc/rfc10024.html', 'The concrete X25519MLKEM768 wire format, byte sizes, and shared-secret construction.'],
  x509: ['RFC 9881 · ML-DSA in X.509', 'https://www.rfc-editor.org/rfc/rfc9881.html', 'How X.509 encodes ML-DSA signatures and public keys.'],
  composite: ['RFC 10073 · Composite ML-DSA in X.509', 'https://www.rfc-editor.org/rfc/rfc10073.html', 'An X.509 signature scheme combining ML-DSA with traditional signatures.'],
  argon: ['RFC 9106 · Argon2', 'https://www.rfc-editor.org/rfc/rfc9106.html', 'Argon2id, unique salts, and configurable time and memory costs.'],
  agility: ['NIST CSWP 39 Update 1 · Crypto-agility', 'https://csrc.nist.gov/pubs/cswp/39/upd1/considerations-for-achieving-crypto-agility/final', 'Strategies, operational practices, and trade-offs for changing cryptography.'],
  transition: ['NIST IR 8547 · Transition to PQC standards', 'https://csrc.nist.gov/pubs/ir/8547/final', 'NIST’s transition guidance for federal standards and applications.'],
  anthropic: ['Anthropic · AI-assisted cryptanalysis', 'https://www.anthropic.com/research/discovering-cryptographic-weaknesses', 'Research on HAWK and reduced-round AES, published July 2026.'],
  cnsa: ['NSA · CNSA Suite', 'https://www.nsa.gov/Resources/CNSA-Suite/', 'The current suite page, official FAQ link, and separate CSfC Program milestones.'],
  cnsaFaq: ['NSA · CNSA 2.0 FAQ (October 2026)', 'https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/1/CSI_CNSA_2.0_FAQ_.PDF', 'Version 2.2 explains the algorithm profiles and the acquisition, retirement and operational-use milestones in CNSS Policy 15.'],
  frontierAssessment: ['ONCD, NSA and CISA · Joint assessment', 'https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/', 'On December 2, 2026, the three agencies described industry disclosures and assessed their implications for cryptography already in use.'],
  latticeResearch: ['Anthropic · November 2026 lattice research', 'https://github.com/anthropics/formal-math/blob/main/lattices/README.md', 'Four papers on the mathematics behind lattice cryptography, with formal proofs and a guide to their assumptions.'],
  nsaTransition: ['NSA · December 2 guidance for NSS', 'https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/', 'NSA asks NSS owners, operators and vendors to accelerate migration and calls out firmware signatures and hardware roots of trust.'],
  industryStatement: ['Industry · Joint PQC statement', 'https://www.anthropic.com/news/joint-statement-post-quantum-cryptography', 'Eight technology companies endorsed faster adoption of NIST’s post-quantum standards on December 2, 2026.'],
  nistAssessment: ['NIST · December 3 assessment', 'https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security', 'NIST gives its assessment of Anthropic’s research and its migration advice for high-risk systems.'],
  nsaActions: ['NSA · Immediate Actions to Push Toward Post-Quantum', 'https://www.aha.org/system/files/media/file/2026/12/national-security-agency-cybersecurity-advisory-immediate-actions-to-push-toward-post-quantum-december-2026.pdf', 'NSA advisory PP-26-4956, December 2026. This copy of the advisory is hosted by the American Hospital Association.'],
  stateful: ['NIST SP 800-208 · Stateful hash-based signatures', 'https://csrc.nist.gov/pubs/sp/800/208/final', 'LMS and XMSS profiles and the requirements for managing signing state.']
};

const pqLessons = [
  {
    id: 'quantum-threat', title: 'The quantum threat',
    intro: 'Atlas sends a payroll export that must stay private for eight years. Someone records the connection today. How could they read the payroll total years later, after the browser and server have erased their temporary keys?',
    steps: [
      ['What does Shor’s algorithm find?', 'Think of a public share as a point reached by taking a secret number of steps from a known starting point on a curve. Computing the endpoint is easy. Inferring the step count is hard on a classical computer at realistic key sizes. Shor’s algorithm uses quantum interference to detect a repeating mathematical pattern that reveals a matching count. That count plays the role of the browser’s private value.'],
      ['Why would erasing the keys help in the first place?', 'The certificate key proves the server’s identity. Stealing it later does not reveal the temporary secret used for this download. That protection is called forward secrecy. The hypothetical quantum attack takes a different route through the public shares that survive in the recording.']
    ],
    callout: ['What would protect the next export?', 'Hybrid TLS mixes a second secret from ML-KEM into key derivation. If that secret stays secure, recovering the X25519 contribution alone leaves the observer missing an input. An upgrade protects future downloads. Copies already recorded keep their original protection.'],

    refs: ['engineers', 'tls']
  },
  {
    id: 'lattices', title: 'Lattices & noise',
    intro: 'Atlas wants a second way to agree on a secret for future payroll downloads. ML-KEM relies on a problem involving noisy equations. Build one tiny equation from the key maker’s side, then see what someone recording the exchange would know.',
    steps: [
      ['What does the grid show?', 'Imagine drawing a grid by taking whole steps along two fixed directions. The intersections form a lattice. The experiment marks one exact point and a nearby observation. Their separation illustrates the error. The numbers beside the grid show the actual modular arithmetic.'],
      ['Which values could someone record?', 'In the toy equation b = A·s + e (mod 17), an observer gets the rows of A and the readings b. The secret s and errors e are shown here so you can check the arithmetic. Enough independent exact rows would let you solve for s. Unknown errors change which secrets fit the observations.']
    ],
    callout: ['Why this matters for payroll', 'Shor’s algorithm targets the discrete logarithm behind the original X25519 share. ML-KEM relies on a different problem, Module Learning With Errors. It uses structured polynomial equations and carefully chosen parameters. The three small rows here illustrate the role of noise and are easy to explore by hand.'],

    refs: ['kem', 'engineers']
  },
  {
    id: 'kem', title: 'Inside a KEM',
    intro: 'Walk through how a Key-Encapsulation Mechanism gives two endpoints the same secret.',
    steps: [
      ['Generate a key pair', 'The recipient runs KeyGen, publishes the encapsulation key ek, and keeps the decapsulation key dk private. These are different keys with distinct roles. In TLS, the client takes this recipient role.'],
      ['Encapsulate, then decapsulate', 'The sender runs Encaps(ek), producing a KEM ciphertext c and a shared secret K. The sender transmits c. The recipient runs Decaps(dk, c) to recover the same K for a valid exchange. ML-KEM produces a 32-byte shared secret in every parameter set.']
    ],
    callout: ['Use the secret in a protocol', 'A protocol uses a key derivation function to turn shared secrets into traffic keys. Authenticated symmetric encryption then protects application data. Authenticate the peers separately with the protocol’s credential and signature mechanisms.'],

    refs: ['kem', 'tls']
  },
  {
    id: 'hybrid-tls', title: 'Hybrid TLS 1.3',
    intro: 'Review a proposal to enable X25519MLKEM768 at the Atlas edge. Calculate the change in key-share payloads and identify what the service still needs to verify.',
    steps: [
      ['Negotiate a group', 'The client offers supported groups and sends a key share. With X25519MLKEM768, the client sends an ML-KEM-768 public key and an ephemeral X25519 share. The server returns an ML-KEM ciphertext and its own X25519 share.'],
      ['Combine the secrets', 'Both peers derive an ML-KEM secret and an X25519 secret. This group concatenates them in that order and feeds the result into the TLS HKDF key schedule. The design aims to protect key establishment while at least one component remains secure under the protocol’s assumptions.']
    ],
    callout: ['Measure the whole handshake', 'The comparison counts key-share payloads only. Measure actual handshake bytes, latency, packet and MTU behavior, memory, and negotiated groups. Check older clients and intermediaries. CertificateVerify still provides separate proof of identity in a certificate-authenticated handshake.'],

    refs: ['hybrid', 'tls']
  },
  {
    id: 'pki', title: 'Post-quantum PKI',
    intro: 'Trace a certificate chain and estimate how much larger post-quantum signatures can be.',
    steps: [
      ['Follow the trust chain', 'The client uses its trust anchor to verify the intermediate CA’s certificate, then uses the intermediate’s public key to verify the leaf certificate. It also checks hostname, validity, constraints, and certificate status under its revocation policy. The server proves possession of its leaf private key with a handshake signature.'],
      ['Migrate in layers', 'FIPS 204 defines ML-DSA. FIPS 205 defines SLH-DSA, which uses hash-based signatures and Merkle trees. X.509 has identifiers for ML-DSA and a composite ML-DSA scheme. Check compatibility across issuers, trust stores, libraries, HSMs, and clients before switching a chain.']
    ],
    callout: ['Budget for keys and signatures', 'The diagram shows raw key and signature sizes. Real certificate chains add ASN.1 overhead, names, and extensions. A TLS server typically sends the leaf and intermediate certificates. The client usually has the root trust anchor already.'],

    refs: ['dsa', 'slh', 'x509', 'composite']
  },
  {
    id: 'hashes-passwords', title: 'Quantum search',
    intro: 'The payroll example followed the public handshake share. What if you tried guessing the key protecting the record itself? Start with just 16 possible keys and watch how Grover’s algorithm changes the chance of measuring the right one.',
    steps: [
      ['Where does the first jump to 47% come from?', 'Each candidate starts with an amplitude of 0.25. In this example, squaring that number gives its measurement probability. The oracle changes the matching amplitude to −0.25, leaving the other 15 at +0.25. The mean across all 16 is now 0.21875. Reflecting −0.25 across that mean gives +0.6875. Squaring it gives about 47%.'],
      ['Separate preimages and collisions', 'A preimage attack starts with a particular digest and looks for an input that gives that digest. A collision attack looks for any two different inputs with matching digests. The figures in the chart describe idealized key search and preimage search. Collision costs follow different bounds.'],
      ['Scale the toy example', 'Four bits give 16 candidates. Classical exhaustive search takes work proportional to the candidate count. Grover search needs work proportional to its square root. For a uniformly chosen 128-bit AES key, that gives a scale of 2⁶⁴ quantum tests. The count leaves out the cost of building and running each test.']
    ],
    callout: ['Which shortcut applies to the recording?', 'Shor uses mathematical structure in the public share to reconstruct a handshake secret. Grover needs a way to test candidate keys and makes a generic search faster. A bar labeled 2⁶⁴ counts idealized tests. Converting it to elapsed time would require a circuit design, error correction and a machine to run it.'],

    refs: ['engineers']
  },
  {
    id: 'crypto-agility', title: 'Crypto-agility',
    intro: 'Map the Atlas edge change to its owners, dependencies, and service policy. Use those details to decide what evidence a pilot must collect.',
    steps: [
      ['Inventory and prioritize', 'Record purpose, algorithm, key size, location, owner, vendor, data lifetime, and upgrade path. Include TLS termination, CA chains, HSMs, signing pipelines, firmware roots of trust, and archived objects. Rank long-lived confidentiality and hard-to-upgrade components early.'],
      ['Separate policy from providers', 'Give the application purpose-specific operations like sign or establish a key. Let versioned policy choose vetted providers and permitted algorithm profiles. Preserve algorithm and key identifiers in stored objects, and rehearse rotation, rollback, legacy verification, and retirement.']
    ],
    callout: ['What the Anthropic research illustrates', 'In July 2026, Anthropic reported improved cryptanalysis of the HAWK signature scheme and a reduced-round variant of AES. Those studied targets are distinct from NIST’s ML-DSA and full-round AES. Agility helps teams respond when evidence changes for a deployed algorithm.'],

    refs: ['agility', 'transition', 'anthropic']
  },
  {
    id: 'cnsa', title: 'Which systems need CNSA 2.0?',
    intro: 'A buyer is choosing a gateway for a U.S. National Security System (NSS). The vendor advertises “post-quantum support.” Which algorithms must the gateway support, and what evidence should the buyer ask for?',
    steps: [
      ['Start with applicability', 'The Commercial National Security Algorithm Suite 2.0 defines approved choices for U.S. National Security Systems (NSS). Start with the system’s governing policy, product category, approval profile, and acquisition conditions. General enterprise deployments can use their own risk and compliance requirements.'],
      ['Map the choices to roles', 'General-purpose choices include ML-KEM-1024 for key establishment, ML-DSA-87 for signatures, AES-256 for symmetric protection, and SHA-384 or SHA-512 for hashing.'],
      ['Check the hardware-specific choices', 'Software and firmware signing can also use the approved stateful LMS or XMSS profiles. The signer must keep track of which one-time keys it has used. The suite permits SHA3-384 and SHA3-512 for internal hardware integrity checks, such as a check during boot.']
    ],
    callout: ['Three dates, three decisions', 'Under CNSS Policy 15, new NSS acquisitions require CNSA 2.0 support from January 1, 2027. By December 31, 2030, retire equipment and services that cannot support the suite unless granted an exception. By December 31, 2031, NSS must use the suite unless the applicable guidance specifies otherwise. Check the product profile as well as these general milestones.'],

    refs: ['cnsaFaq', 'cnsa', 'stateful']
  },
  {
    id: 'frontier-ai-guidance', title: 'What did the frontier AI labs disclose?',
    intro: 'On December 2, 2026, U.S. agencies said frontier AI companies had reported discoveries affecting some cryptography already in use. Read the public statements as an engineer deciding whether to move a migration forward.',
    steps: [
      ['What can we attribute to the consultations?', 'The Office of the National Cyber Director (ONCD), NSA and CISA describe disclosures from U.S. AI companies and a threat assessment made in consultation with them. The specific techniques, affected deployments and details of individual meetings remain undisclosed in that statement.'],
      ['Why move sooner?', 'NSA already had a quantum-computing reason to migrate. It cited the AI disclosures as an additional reason to act. A recording of today’s traffic keeps its original protection for as long as someone holds it. An unchangeable verifier built into a device can outlast several generations of network software.'],
      ['What did industry endorse?', 'Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI and Oracle backed faster deployment of NIST’s PQC standards. Their joint statement identifies its signatories. The government describes the disclosing companies collectively.']
    ],
    callout: ['What NIST reviewed', 'On November 30, Anthropic published a quantum algorithm for problems related to ML-KEM and ML-DSA. Its estimated cost at the standardized key sizes puts it far beyond practical use. On December 3, NIST reported continued confidence in its PQC standards after reviewing the research. The agencies’ joint statement leaves open which discoveries the companies disclosed privately.'],
    refs: ['frontierAssessment', 'nsaTransition', 'industryStatement', 'nistAssessment', 'latticeResearch']
  },
  {
    id: 'nss-migration', title: 'Triage a gateway migration',
    intro: 'A fielded NSS gateway can upgrade its network software. Its boot chip will accept only firmware signed with the original scheme. Follow both dependencies through NSA’s December 2026 advisory and decide what to put in the replacement order.',
    steps: [
      ['Inventory each use of a key', 'Record the model, software version, algorithm, purpose and owner. Ask how long traffic must stay confidential and who depends on the gateway. The TLS operator, certificate issuer and manufacturer can each own a different part of the same migration.'],
      ['Verify the network and update paths', 'For TLS 1.3, record the negotiated key exchange and test authentication with the intended certificate chain. Before issuing replacement credentials or signing updates, make sure relying systems can verify them. Test vendor updates, then configure the approved profile and check what the system actually uses.'],
      ['Plan for the hardware that remains', 'An immutable boot verifier checks the first firmware image at power-on. Updating TLS leaves that verifier in place. The equipment owner can restrict access, monitor residual legacy use where observable and schedule replacement. Put the required firmware-signature and root-of-trust capabilities in the next purchase order.']
    ],
    callout: ['What would count as purchase evidence?', 'Ask for the exact model and firmware version, applicable validation, supported signing algorithms and a demonstration that the device verifies a correctly signed update. A vendor roadmap can inform the plan. Acceptance requires evidence for the product being delivered.'],
    refs: ['nsaActions', 'nsaTransition', 'cnsaFaq']
  }
];

const glossary = [
  ['AEAD', 'Authenticated encryption with associated data. It protects confidentiality and integrity, and can authenticate unencrypted metadata.'],
  ['Authentication tag', 'A keyed value that lets the recipient check a protected message. In AES-GCM, tag verification is part of opening a record.'],
  ['Certificate authority', 'An issuer that signs certificates binding identities or other attributes to public keys.'],
  ['Ciphertext', 'The encoded output of encryption. A recipient with the appropriate key can recover the plaintext.'],
  ['Crypto-agility', 'The ability to replace cryptography while managing interoperability, policy, and operational continuity.'],
  ['Digest', 'The fixed-length output of a hash function for a particular byte sequence.'],
  ['ECDHE', 'Ephemeral elliptic-curve Diffie–Hellman, the classical key-agreement component used in the hybrid TLS example.'],
  ['HKDF', 'An HMAC-based key derivation function. TLS 1.3 uses it in its key schedule.'],
  ['HSM', 'Hardware security module. It protects keys and performs cryptographic operations under controlled access.'],
  ['KEM', 'Key-Encapsulation Mechanism. Its three operations are key generation, encapsulation, and decapsulation.'],
  ['Module-LWE', 'Module Learning With Errors. The structured hardness problem underlying ML-KEM.'],
  ['Nonce', 'A value used once in a given context. AES-GCM requires a unique nonce for each encryption under the same key.'],
  ['NSS', 'U.S. National Security Systems, the scope of NSA’s CNSA 2.0 suite.'],
  ['PKI', 'Public key infrastructure. The authorities, trust anchors, rules, and processes for issuing, validating, and managing public-key certificates.'],
  ['Plaintext', 'The original data supplied to encryption or recovered by successful decryption. It can be text or arbitrary bytes.'],
  ['PQC', 'Post-quantum cryptography. Algorithms designed to resist known classical and quantum attacks while running on ordinary computers.'],
  ['Salt', 'A value stored with a password verifier so each account’s password hashing work is independent.'],
  ['Signature', 'A value produced with a private signing key that can be checked against the message using the corresponding public key.'],
  ['Trust anchor', 'A locally configured authority whose public key serves as a starting point for certificate-path validation.']
];

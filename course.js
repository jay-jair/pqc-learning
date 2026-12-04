'use strict';

Object.assign(sources, {
  qubits: ['IBM Quantum · Quantum information', 'https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information', 'Qubit states, measurement probabilities, and how gates change a state.'],
  shor: ['Peter Shor · Factoring and discrete logarithms', 'https://arxiv.org/abs/quant-ph/9508027', 'The original algorithms and their running time on a quantum computer.'],
  qiskit: ['IBM Quantum · Statevector', 'https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.quantum_info.Statevector', 'Build an ideal state from a circuit and sample measurement outcomes in Qiskit.'],
  qiskitBits: ['IBM Quantum · Bit ordering', 'https://quantum.cloud.ibm.com/docs/en/qiskit/bit-ordering', 'Read Qiskit circuit wires, statevector indices, and measurement labels.'],
  cuquantum: ['NVIDIA · cuStateVec', 'https://developer.nvidia.com/blog/accelerating-quantum-circuit-simulation-with-nvidia-custatevec/', 'How GPU statevector simulation works and how NVIDIA applies it to quantum circuits.'],
  cupqc: ['NVIDIA · cuPQC key exchange example', 'https://nvidia.github.io/cuPQC/applications/post-quantum-cryptography-code-sample/', 'Run independent key exchanges in parallel with NVIDIA’s GPU cryptography library.'],
  numba: ['NVIDIA · Numba-CUDA setup', 'https://nvidia.github.io/numba-cuda/user/installation.html', 'Supported NVIDIA hardware, drivers, and Python packages for CUDA kernels.'],
  cudaSim: ['NVIDIA · CUDA simulator', 'https://nvidia.github.io/numba-cuda/user/simulator.html', 'Run a CUDA kernel on a CPU to inspect its behavior.'],
  pqcrypto: ['PQCrypto · Python library', 'https://github.com/backbone-hq/pqcrypto', 'Python bindings for post-quantum key encapsulation and signatures.'],
  csr: ['RFC 2986 · Certification requests', 'https://www.rfc-editor.org/rfc/rfc2986.html', 'The public key, attributes, and requester signature in a PKCS #10 certificate request.'],
  acme: ['RFC 8555 · ACME', 'https://www.rfc-editor.org/rfc/rfc8555.html', 'Automated certificate issuance and domain authorization challenges.'],
  encryption: ['NIST glossary · Encryption', 'https://csrc.nist.gov/glossary/term/encryption', 'Definitions of encryption, plaintext, ciphertext, and the role of a key.'],
  gcm: ['NIST SP 800-38D · AES-GCM', 'https://csrc.nist.gov/pubs/sp/800/38/d/final', 'Authenticated encryption, IV requirements, associated data, and authentication tags.'],
  sha: ['NIST FIPS 180-4 · Secure Hash Standard', 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final', 'The SHA-2 family of hash functions, including SHA-256.'],
  rsa: ['RFC 8017 · RSA', 'https://www.rfc-editor.org/rfc/rfc8017.html', 'RSA primitives, OAEP encryption, and PSS signatures.'],
  dh: ['RFC 2631 · Diffie–Hellman', 'https://www.rfc-editor.org/rfc/rfc2631.html', 'The finite-field key agreement equations used in the worked example.'],
  curve: ['RFC 6090 · Elliptic curve algorithms', 'https://www.rfc-editor.org/rfc/rfc6090.html', 'Finite fields, point arithmetic, and elliptic-curve Diffie–Hellman.'],
  x25519: ['RFC 7748 · X25519 and X448', 'https://www.rfc-editor.org/rfc/rfc7748.html', 'Two elliptic-curve functions used for key agreement.'],
  kdf: ['RFC 5869 · HKDF', 'https://www.rfc-editor.org/rfc/rfc5869.html', 'Extracting and expanding shared keying material for specific uses.'],
  sig: ['NIST FIPS 186-5 · Digital signatures', 'https://csrc.nist.gov/pubs/fips/186-5/final', 'Signature generation and verification using RSA, ECDSA, and EdDSA.'],
  cert: ['RFC 5280 · X.509 PKI', 'https://www.rfc-editor.org/rfc/rfc5280.html', 'Certificate fields, constraints, and certification path validation.'],
  name: ['RFC 9525 · Service identity', 'https://www.rfc-editor.org/rfc/rfc9525.html', 'Checking a presented certificate identity against the service the client requested.']
});

const foundations = [
  {
    id: 'encryption', title: 'Plaintext and ciphertext',
    intro: 'Alice wants to send Bob a meeting place. Turn a cipher disk to see what a key does to her message.',
    steps: [
      ['Start with a rule and a key', 'The rule says to move each letter forward around the alphabet. The key says how far. With a shift of three, A becomes D and Z wraps around to C. Anyone can know the rule.'],
      ['Reverse the transformation', 'Bob moves each letter back by the same number of positions. He recovers the plaintext. A shift cipher has only 26 settings, including zero, so it offers no meaningful secrecy today.']
    ],
    callout: ['What encryption promises', 'Encryption aims to keep the message readable only to the intended key holders. A separate question is whether the message arrived intact and who sent it. Modern protocols address all three questions.'],

    refs: ['encryption']
  },
  {
    id: 'authenticated-encryption', title: 'Authenticated encryption',
    intro: 'Seal a message with AES-GCM, change one byte, and decide whether the receiving service can process the record.',
    steps: [
      ['Seal the message', 'Alice and Bob already share a secret AES key. Alice encrypts her plaintext with that key and a nonce that is unique for this key. AES-GCM returns ciphertext and an authentication tag. The nonce can travel with the result.'],
      ['Check before reading', 'Bob supplies the same key, nonce, and associated data to the authenticated decryption operation. If the tag verifies, he receives plaintext. A packet header can be included as associated data so that it stays visible and is covered by the tag.']
    ],
    callout: ['Who could have created the tag?', 'Either holder of the shared key could have made it. This matters when a third person wants to verify authorship. A publicly verifiable signature serves that purpose.'],

    refs: ['gcm']
  },
  {
    id: 'hashes', title: 'Hash functions',
    intro: 'Change a single character and compare two fingerprints of the same length.',
    steps: [
      ['Hash the exact bytes', 'SHA-256 maps a sequence of bytes to a 256-bit digest. A space, a newline, or a change in capitalization changes the input. The same bytes always give the same digest.'],
      ['Decide whom to trust', 'A trusted digest lets Bob check whether a file matches a known copy. If someone can replace both the file and its advertised digest, they can supply a matching pair. A signature can bind the digest or file to a trusted signing key.']
    ],
    callout: ['Why 64 characters?', 'Each hexadecimal character represents four bits. A SHA-256 digest therefore needs 64 hexadecimal characters, for both a short note and a whole book.'],

    refs: ['sha']
  },
  {
    id: 'passwords', title: 'Password verification',
    intro: 'Follow what an account stores at sign-up and what it compares at the next sign-in.',
    steps: [
      ['Give each account a salt', 'At sign-up the service generates a unique random salt. It runs a password hashing function such as Argon2id on the password and salt using chosen memory and time costs. It stores the verifier, salt, algorithm, and parameters.'],
      ['Repeat the calculation', 'At sign-in the service uses the stored salt and parameters with the submitted password and compares the resulting verifier. Users who choose the same password receive independent salts and ordinarily have different stored verifiers.']
    ],
    callout: ['Why spend memory and time?', 'Someone with a copy of the database can test guesses offline. Argon2id charges memory and computation for each guess. A long, unpredictable password increases the number of guesses required.'],

    refs: ['argon']
  }
];

const publicKey = [
  {
    id: 'rsa', title: 'RSA',
    intro: 'Use a small pair of primes to follow one number through RSA encryption and decryption.',
    steps: [
      ['Build a pair of keys', 'Multiply the primes 61 and 53 to get n = 3233. The public key contains n and the exponent e = 17. A matching private exponent is d = 2753. Knowing the primes makes it easy to calculate d. A large public modulus is chosen so that factoring it is infeasible with known classical methods.'],
      ['Work with remainders', '“Mod n” means taking the remainder after division by n. Alice raises her message number to e and takes the remainder. Bob raises the ciphertext to d with the same modulus. The relationship between the exponents recovers the original number.']
    ],
    callout: ['From arithmetic to an encryption scheme', 'These small, deterministic calculations isolate the mathematics. RSA-OAEP uses randomized encoding for encryption. RSA-PSS uses a distinct encoding for signatures. TLS 1.3 can authenticate with an RSA signature while establishing its traffic secrets through another mechanism.'],

    refs: ['rsa', 'tls']
  },
  {
    id: 'diffie-hellman', title: 'Diffie–Hellman',
    intro: 'Alice and Bob can agree on a secret across a public channel. Watch which numbers cross the wire.',
    steps: [
      ['Publish a share', 'Both sides know a prime p and a base g. Alice chooses a private exponent a and sends A = gᵃ mod p. Bob chooses b and sends B = gᵇ mod p. Recovering an exponent from a public share is the discrete logarithm problem.'],
      ['Compute the same value twice', 'Alice computes Bᵃ mod p. Bob computes Aᵇ mod p. Both equal g raised to the product ab, reduced modulo p. A protocol feeds that shared value into a key derivation function.']
    ],
    callout: ['Where identity enters', 'Bare Diffie–Hellman gives each party a secret with whoever supplied the other share. An authenticated protocol binds the exchange to the intended peer. The small numbers on this page are for hand calculation.'],

    refs: ['dh', 'kdf']
  },
  {
    id: 'elliptic-curves', title: 'Elliptic-curve keys',
    intro: 'A TLS peer can share its public point while keeping its private scalar local. Follow how a toy curve maps one to the other.',
    steps: [
      ['Start with a base point', 'A curve over a finite field contains points whose coordinates satisfy its equation modulo a prime. Its addition rule takes two points to another group element. A standard specifies the curve, its base point G, and the group used.'],
      ['Multiply a point by a scalar', 'A private key is a scalar d. Its public point Q = dG is obtained by adding G to itself d times. Implementations compute this efficiently by doubling and adding points. Recovering d from Q and G is believed to be hard for the large groups in classical use.']
    ],
    callout: ['One idea, distinct jobs', 'With ECDH, Alice combines her scalar with Bob’s public point to obtain the same shared point as Bob. X25519 is a widely used curve-based key agreement function. ECDSA and EdDSA use curve arithmetic for signatures. Each scheme specifies its own keys, encodings, and operations.'],

    refs: ['curve', 'x25519', 'sig']
  },
  {
    id: 'key-derivation', title: 'Key derivation',
    intro: 'Trace how a single shared secret becomes separate keys for different directions of a conversation.',
    steps: [
      ['Extract a secret', 'HKDF-Extract combines input keying material and a salt using HMAC. It produces a fixed-length pseudorandom key. Its security depends on the original material containing sufficient secret entropy.'],
      ['Expand with context', 'HKDF-Expand takes this key, context information, and an output length. Protocols assign distinct labels to distinct purposes. TLS 1.3 also binds parts of its derivation to hashes of the handshake transcript.']
    ],
    callout: ['Why separate directions?', 'Alice and Bob need matching keys for the same direction. Separate client and server traffic keys let each direction manage its own encryption state and nonce sequence.'],

    refs: ['kdf', 'tls']
  }
];

const trust = [
  {
    id: 'signatures', title: 'Signatures and encryption',
    intro: 'Encryption controls who can read a note. A signature lets Bob check what Alice signed. Change one word and try verifying it again.',
    steps: [
      ['Ask who should be able to read', 'For public-key encryption, a sender uses the recipient’s public encryption key. The recipient’s private decryption key recovers the protected message. Anyone with the public key could have prepared a ciphertext.'],
      ['Ask who could have signed', 'Alice signs the message bytes with her private signing key. Anyone with her authentic public verification key can check the signature against those exact bytes. The message stays readable. To attach an identity to the key, Bob needs a trusted binding such as a certificate.']
    ],
    callout: ['Why “encrypt with the private key” misleads', 'ECDSA creates a pair of signature values and verifies a mathematical relation. It has no decryption step. Even in RSA, encryption and signatures use distinct schemes with different encodings and security goals.'],

    refs: ['sig', 'rsa']
  },
  {
    id: 'certificates', title: 'Public key infrastructure',
    intro: 'Follow a website’s public key from its first certificate request to the moment a browser trusts it for atlas.example.',
    steps: [
      ['Bind a name to a key', 'A certificate authority (CA) signs a certificate associating a public key with identifiers and constraints. A browser typically receives a server certificate and one or more intermediates. Its trust store supplies the trust anchor.'],
      ['Validate the path and the peer', 'The browser verifies the issuer signatures, validity periods, CA constraints, usage, and applicable status policy. It separately matches the requested hostname to the certificate’s subject alternative names. In a certificate-authenticated TLS handshake, the server signs the transcript to prove possession of the leaf private key.']
    ],
    callout: ['Why a self-signature is insufficient', 'Anyone can create a key and sign their own certificate. The local decision to trust a root supplies the starting point for validation. A valid certificate for one hostname cannot authenticate an unrelated hostname.'],

    refs: ['csr', 'acme', 'cert', 'name', 'tls']
  },
  {
    id: 'tls', title: 'A TLS 1.3 connection',
    intro: 'Trace a visit to atlas.example. Identify what establishes secrets, what proves the server’s identity, and what protects the request.',
    steps: [
      ['Establish handshake keys', 'In a full certificate-based handshake the client and server exchange ephemeral key shares. Both derive the handshake traffic keys from their shared secret and the transcript. The server sends its subsequent authentication messages under handshake protection.'],
      ['Authenticate and protect data', 'CertificateVerify signs a context-bound transcript hash with the server’s private key. Finished authenticates the handshake using a derived secret. After the required checks, application traffic uses directional keys and authenticated encryption.']
    ],
    callout: ['What forward secrecy buys', 'With fresh ephemeral secrets that are later erased, disclosure of the long-term signing key alone does not decrypt previous sessions. Recorded classical key shares can still be vulnerable to a future quantum attack on key agreement.'],

    refs: ['tls', 'gcm']
  }
];

const pqSignatures = {
  id: 'pq-signatures', title: 'Post-quantum signatures',
    intro: 'Follow a software update from publisher to device and compare two post-quantum signature schemes. The update uses a separate signing key from the service’s TLS keys.',
  steps: [
    ['ML-DSA uses structured lattices', 'The publisher signs the update bytes with a private ML-DSA key. The device uses the corresponding public key to verify the signature. Its security arguments involve hard problems on module lattices. ML-DSA and ML-KEM use related mathematics for different jobs.'],
    ['SLH-DSA uses hash trees', 'SLH-DSA builds a stateless signature from hash-based components. The signature contains evidence that connects a message-specific signature to a public root. The verifier checks this path. Its different assumptions come with different signature sizes and performance costs.']
  ],
  callout: ['The device needs a trusted key', 'Switching the signature algorithm leaves one deployment question intact. The device must already trust the publisher’s verification key or a chain that authenticates a replacement.'],

  refs: ['dsa', 'slh']
};

const experiments = [
  {
    id: 'bell-circuit', title: 'Run a Bell circuit',
    intro: 'A quantum algorithm ends with a measurement. What do you actually get to read? Use two simulated qubits to follow a prediction from the first gate to the counts on screen.',
    steps: [
      ['Read the wires', 'Each wire represents one qubit. The label |01⟩ means q1 is zero and q0 is one. A statevector lists one amplitude per possible bit string. Squaring an amplitude’s magnitude gives the probability of measuring that string. Qiskit draws q0 on top and prints it on the right.'],
      ['Connect the qubits', 'A controlled-X (CX) flips q1 only on the branch where q0 is one. The resulting Bell state is (|00⟩ + |11⟩)/√2. Squaring the magnitude of either amplitude gives a measurement probability of one half.'],
      ['Count independent shots', 'Each shot samples a fresh preparation in the computational basis. The counts fluctuate. Increasing the number of shots usually brings the observed fractions closer to the predicted probabilities.']
    ],
    callout: ['What do matching bits establish?', 'These counts show correlation. A classical mixture of 00 and 11 could give the same counts in this basis. Checking entanglement takes additional measurements in another basis. For the payroll scenario, Shor would need a much larger circuit designed to extract a mathematical pattern from the public share.'],

    refs: ['qiskit', 'qiskitBits'],
    recipe: {
      file: 'bell.py', packages: 'qiskit==2.6.2', run: 'python bell.py --shots 256 --seed 7',
      expect: 'The ideal probabilities are 50% for 00 and 11. With seed 7, our 256-shot run counted 120 and 136. Both middle bins stay empty.',
      vary: 'python bell.py --no-cx', observe: 'With CX removed, q1 stays zero. The 136 shots that previously landed in 11 now land in 01 with the same seed. The 00 count stays at 120. Changing the seed draws a different sample.'
    }
  },
  {
    id: 'gpu-gates', title: 'Why gates fit a GPU',
    intro: 'How can a laptop model the gate you saw in the Bell circuit? Watch a simulator update one pair of numbers, then use that result as its next input. A GPU can update many independent pairs at once.',
    steps: [
      ['Find independent pairs', 'An n-qubit pure state has 2ⁿ complex amplitudes in a dense simulation. For a one-qubit gate on q, pair indices that differ only in bit q. This partitions the vector into 2ⁿ⁻¹ disjoint pairs.'],
      ['Give each pair to a worker', 'A Hadamard gate sends (a, b) to ((a + b)/√2, (a − b)/√2). One CUDA thread can load both inputs and write both outputs. Threads for a single gate operate on disjoint pairs. Later gates must see their predecessors’ results.'],
      ['Keep the vector close', 'GPUs can run many threads with the same instructions and stream large arrays from device memory. A simple gate does little arithmetic per byte, so memory bandwidth often sets the pace. Copying a small vector to the GPU and launching a kernel can take longer than computing on a CPU.']
    ],
    callout: ['Where the quantum hardware enters', 'A GPU stores numerical amplitudes and updates them with classical instructions. A quantum processor prepares physical qubits, applies gates, and returns measurement outcomes. Adding one qubit doubles the dense simulator’s storage.'],

    refs: ['cuquantum', 'numba', 'cudaSim'],
    recipe: {
      file: 'gate_pairs.py', run: 'python gate_pairs.py --target 0',
      expect: 'The first H produces +0.7071 for |000⟩ and −0.7071 for |001⟩. The second H restores |001⟩. The script prints the execution backend.',
      vary: 'python gate_pairs.py --target 1', observe: 'With the middle bit as target, 001 pairs with 011. The pair starts at (1, 0), so both outputs of the first H are positive. The second H still restores 001.',
      accelerator: true
    }
  },
  {
    id: 'statevector-memory', title: 'Will the state fit?',
    intro: 'The gate simulator stores one number for every possible bit string. Suppose Atlas has 24 GiB of device memory. Can it grow a 30-qubit simulation to 31 qubits on the same device?',
    steps: [
      ['Price one amplitude', 'A complex number has a real part and an imaginary part. In double precision each part uses eight bytes, or sixteen bytes per amplitude. Single precision uses eight bytes per amplitude and carries less numerical precision.'],
      ['Double the state', 'An additional qubit splits every basis label into two possibilities. A 30-qubit vector of double-precision amplitudes takes 16 GiB. At 31 qubits the same representation takes 32 GiB. A GiB is 2³⁰ bytes.']
    ],
    callout: ['What can this tell Atlas about quantum risk?', 'The budget tells Atlas which dense simulations it can try. Real jobs also need buffers and workspace, and some simulators exploit circuit structure to save memory. A future machine running Shor on physical qubits has different costs, including error correction. A GPU memory limit cannot date that threat.'],

    refs: ['cuquantum'],
    recipe: {
      file: 'state_memory.py', run: 'python state_memory.py --qubits 30',
      expect: 'The estimate is 17,179,869,184 bytes, or 16 GiB. The script calculates the size using integers without allocating the vector.',
      vary: 'python state_memory.py --qubits 31', observe: 'At the same precision, 31 qubits need 32 GiB. That is 8 GiB over budget. Keep 31 qubits and add --precision single to reproduce the final frame at 16 GiB.'
    }
  },
  {
    id: 'run-ml-kem', title: 'Run a post-quantum key exchange',
    intro: 'Let two parties establish a secret with ML-KEM-768 on an ordinary CPU. Follow the bytes across the channel, then run the exchange with fresh keys.',
    steps: [
      ['Create the recipient’s keys', 'The recipient generates an encapsulation key to share and a decapsulation key to keep. In this local experiment the Python script plays both roles. A deployed protocol must authenticate the recipient’s public key.'],
      ['Encapsulate and compare', 'The sender runs encapsulation using the public key and fresh randomness. The recipient uses the matching private key and ciphertext to derive the same 32-byte secret. In the lab we compare both values in memory. A protocol uses the derived secret in its key schedule.'],
      ['Try a different key', 'Keep the ciphertext and use another valid ML-KEM-768 private key. Decapsulation still returns 32 bytes. ML-KEM’s implicit rejection selects a fallback secret for an inconsistent ciphertext, so the two results differ with overwhelming probability.'],
      ['Where GPUs can help', 'A service may have many independent exchanges ready at once. In NVIDIA’s cuPQC example, separate CUDA blocks process separate items in a batch. To test the benefit, compare exchanges per second as the batch grows and include memory transfers in the timing. This measures classical cryptography throughput.']
    ],
    callout: ['Why this experiment runs on your laptop', 'Post-quantum describes the security goal. ML-KEM uses classical arithmetic on polynomials modulo an integer. Both peers can run it on today’s CPUs. The Bell and GPU experiments simulate quantum gates for a different purpose.'],

    refs: ['kem', 'pqcrypto', 'cupqc'],
    recipe: {
      file: 'kem_roundtrip.py', packages: 'pqcrypto==1.0.0', run: 'python kem_roundtrip.py',
      expect: 'The public key is 1,184 bytes, the ciphertext is 1,088 bytes, and both 32-byte secrets match. The script prints lengths and the comparison result.',
      vary: 'python kem_roundtrip.py --other-key', observe: 'Both lengths remain 32. Expect “Secrets match: False” when the recipient uses a different private key.',
      prediction: true
    }
  }
];

const pilotReview = {
  id: 'pilot-review', title: 'Review a hybrid TLS pilot',
  intro: 'Use a service’s policy, client results, and TLS evidence to decide whether to expand its pilot. Submit a recommendation and an inventory row.',
  steps: [
    ['Read the service policy', 'Find the confidentiality requirement, service owner, eligible client cohorts, and rollout limits. Check whose approval governs the change.'],
    ['Read the evidence', 'Compare the control and pilot results within each cohort. Check the selected group, the server signature, and the outcome of the separate service identity test.'],
    ['Make a recommendation', 'Cite the evidence behind the rollout decision and assign the next measurement to its owner. Record the affected cryptographic purpose and dependency in the inventory.']
  ],
  callout: ['Bring the evidence to the owner', 'A service engineer can recommend expansion or a hold under an approved policy. Changes to policy or certificate infrastructure go to the teams that own them.'],
  refs: ['tls', 'hybrid', 'name', 'agility']
};

const quantumBasics = {
  id: 'quantum-basics', title: 'From bits to qubits',
  intro: 'You have seen how a server proves its identity. Why could a different kind of computer threaten an RSA key? Start with one qubit, then follow the pattern that gives Shor’s algorithm its advantage.',
  steps: [
    ['What is inside a quantum computer?', 'A processor uses controlled physical systems, such as superconducting circuits or trapped ions, as qubits. A classical controller prepares them, applies gates and reads the measurement results. Several qubits can share a state that cannot be described by assigning a separate state to each qubit. This is called entanglement.'],
    ['How can a gate change the odds?', 'An amplitude has a size and a phase. In the one-qubit example the phases can be represented by plus and minus signs. Gates combine amplitudes before measurement. Contributions with the same sign reinforce, and opposite contributions can cancel. The squared magnitude of the final amplitude gives the probability of that outcome.'],
    ['How does finding a period help at RSA key sizes?', 'RSA publishes a modulus made by multiplying two secret primes. Multiplication is efficient even for large primes. Recovering their factors from the product is much more costly with the best known classical algorithms. On a sufficiently large fault-tolerant quantum computer, Shor’s algorithm can factor in a number of operations that grows polynomially with the bit length. Running enough reliable gates is the hardware challenge.']
  ],
  callout: ['From RSA to the payroll connection', 'Factoring an RSA signing key’s public modulus would let someone reconstruct its private key and forge signatures. The next lesson follows the temporary X25519 public share in a TLS 1.3 handshake. Shor has a related algorithm for its discrete logarithm problem. There the payoff is recovering the connection’s secret and reading a saved record.'],
  refs: ['qubits', 'shor', 'rsa']
};

const lessons = [...foundations, ...publicKey, ...trust, quantumBasics, ...pqLessons, pqSignatures, ...experiments, pilotReview];

const courseUnits = [
  {
    title: 'Protect a record', outcome: 'Match a digest, signature, or authentication tag to the claim it supports.',
    core: ['hashes', 'authenticated-encryption', 'signatures'],
    optional: ['encryption', 'passwords']
  },
  {
    title: 'Explain a trusted visit', outcome: 'Annotate an HTTPS trace and diagnose a certificate failure from its fields.',
    core: ['key-derivation', 'tls', 'certificates'],
    optional: ['diffie-hellman', 'elliptic-curves', 'rsa']
  },
  {
    title: 'Prioritize quantum risk', outcome: 'Rank two services using confidentiality lifetime and upgrade lead time.',
    core: ['quantum-basics', 'quantum-threat'],
    optionalIntro: 'Quantum search asks what happens if someone guesses the payroll key. Lattices explain the idea behind a second key exchange. The last three experiments follow a simulated circuit from measurement to the computing power and memory it takes to model it.',
    optional: ['hashes-passwords', 'lattices', 'bell-circuit', 'gpu-gates', 'statevector-memory']
  },
  {
    title: 'Run a key exchange', outcome: 'Run ML-KEM, explain the outputs, and calculate the change in TLS key-share payloads.',
    core: ['kem', 'run-ml-kem', 'hybrid-tls'],
    optional: []
  },
  {
    title: 'Review a service change', outcome: 'Complete an inventory row and justify an expand-or-hold decision.',
    core: ['pq-signatures', 'pki', 'crypto-agility', 'pilot-review'],
    optional: []
  },
  {
    title: 'CNSA 2.0 and national security systems', outcome: 'Apply the NSS requirements and use NSA’s guidance after the frontier AI disclosures to prioritize a gateway upgrade.',
    core: ['cnsa', 'frontier-ai-guidance', 'nss-migration'],
    optional: []
  }
];
const coreLessons = courseUnits.flatMap(unit => unit.core);

const diagramMotionLessons = new Set([
  'encryption', 'authenticated-encryption', 'passwords', 'diffie-hellman', 'rsa',
  'key-derivation', 'signatures', 'certificates', 'tls', 'quantum-basics', 'quantum-threat', 'lattices', 'kem',
  'run-ml-kem', 'hybrid-tls', 'pq-signatures', 'pki'
]);

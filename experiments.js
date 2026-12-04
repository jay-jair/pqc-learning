'use strict';

function renderRecipe(recipe) {
  const terminal = command => '<pre><code>' + escapeHTML(command) + '</code></pre>';
  const install = recipe.packages ? 'python -m pip install ' + recipe.packages + '\n' : '';
  return `<details id="local-experiment" class="disclosure recipe"><summary>Run this experiment locally</summary>
    <div class="notes"><p>Download the script and open a terminal in its folder. These examples use Python 3.12.</p>
    <p><a class="script-link" href="examples/${recipe.file}" download>${arrow('down')} Download ${escapeHTML(recipe.file)}</a></p>
    <details class="environment"><summary>Set up a Python environment</summary>
      <p>On macOS or Linux, run</p>${terminal('python3.12 -m venv .venv\n. .venv/bin/activate')}
      <p>In Windows Command Prompt, run</p>${terminal('py -3.12 -m venv .venv\n.venv\\Scripts\\activate.bat')}
      <p>Keep this terminal open for the commands below.</p></details>
    <section><h3>Run and compare</h3>${terminal(install + recipe.run)}<p>${escapeHTML(recipe.expect)}</p></section>
    <section><h3>Change one thing</h3>
    ${recipe.prediction ? '<section id="practice" class="practice recipe-practice" aria-labelledby="practice-title"></section>' : ''}
    ${terminal(recipe.vary)}
    ${recipe.prediction ? `<details class="environment"><summary>Compare with the expected result</summary><p>${escapeHTML(recipe.observe)}</p></details>` : `<p>${escapeHTML(recipe.observe)}</p>`}</section>
    ${recipe.accelerator ? `<details class="environment"><summary>Run the NVIDIA kernel</summary>
      <p>On Linux x86-64 with Python 3.12, try the same pair update in NVIDIA’s CUDA simulator. It executes the kernel on your CPU.</p>
      ${terminal('python -m pip install numba-cuda==0.30.4 nvidia-cuda-runtime-cu12==12.9.79\npython gate_pairs.py --backend cuda-sim')}
      <p>For an NVIDIA GPU with a compatible driver, install the extra matching your CUDA version. This command is for CUDA 12. For CUDA 13 use cu13.</p>
      ${terminal('python -m pip install "numba-cuda[cu12]==0.30.4"\npython gate_pairs.py --backend gpu')}
      <p>Compare the amplitudes and the recovery check across backends. Four pairs are enough to check the arithmetic. Timing this tiny launch mostly measures overhead. <a href="${sources.numba[1]}">NVIDIA installation guide</a></p></details>` : ''}
    </div></details>`;
}

// These circuits use real amplitudes. General quantum states can also have an imaginary component.
function gatePairs(qubits, target) {
  const stride = 2 ** target;
  const pairs = [];
  for (let low = 0; low < 2 ** qubits; low++) {
    if ((low & stride) === 0) pairs.push([low, low + stride]);
  }
  return pairs;
}

function applyHadamard(input, pairs) {
  const output = input.slice();
  for (const [low, high] of pairs) {
    output[low] = (input[low] + input[high]) * Math.SQRT1_2;
    output[high] = (input[low] - input[high]) * Math.SQRT1_2;
  }
  return output;
}

const bitLabel = (index, bits) => index.toString(2).padStart(bits, '0');

function qubitReadout(state, label, operation) {
  const bins = state.map((amplitude, bit) => {
    const percent = Math.round(100 * amplitude ** 2);
    return `<div class="bin-row"><code>${bit}</code><div class="bin-track"><i style="width:${percent}%"></i></div><span>${percent}%</span></div>`;
  }).join('');
  return `<figure class="bench qubit-readout"><figcaption>${escapeHTML(label)}</figcaption>
    ${operation ? operationStamp(operation) : ''}
    <div class="qubit-odds"><p>Chance of each result if measured now</p>${bins}</div></figure>`;
}

function quantumBasicsWalk(panel) {
  const zero = [1, 0];
  const pair = gatePairs(1, 0);
  const afterOne = applyHadamard(zero, pair);
  const afterTwo = applyHadamard(afterOne, pair);
  const exponents = Array.from({length: 8}, (_, x) => `<div><small>${x}</small><strong>${2 ** x % 15}</strong></div>`).join('');
  const spectrum = Array.from({length: 16}, (_, k) => `<div><i style="height:${k % 4 === 0 ? 100 : 0}%"></i><small>${k}</small></div>`).join('');
  return phaseLab(panel, 'How can a quantum calculation reveal a pattern?', [
    ['Start with a definite bit', qubitReadout(zero, 'Qubit prepared in 0'),
      'A classical bit stores either 0 or 1. A classical gate such as NOT flips that value. A qubit is a physical system you can also prepare as 0 and read as a single bit. The difference appears in what its gates can do before you read it.'],
    ['Make two outcomes equally likely', qubitReadout(afterOne, 'Qubit prepared in 0', 'Apply the Hadamard gate'),
      'The Hadamard gate, written H, puts the qubit in a superposition. Both possible results have an amplitude, a weight that later gates can combine. Measuring now would give one bit, 0 or 1, with equal odds. Leave it unmeasured for the next step.'],
    ['Apply H again before measuring', qubitReadout(afterTwo, 'Same qubit after the first H', 'Apply the second Hadamard gate'),
      'The two ways to end at 0 reinforce each other. The two ways to end at 1 contribute equal weights with opposite signs and cancel. The result is now certainly 0. A second independent fair coin toss would still be 50/50. This ability to steer the odds is interference.'],
    ['Give interference a pattern to find', `<figure class="bench"><figcaption>Exponent above · remainder of 2ˣ divided by 15 below</figcaption><div class="period-strip" aria-hidden="true">${exponents}</div><p class="bench-foot">For exponents 0 through 7, the remainders are 1, 2, 4, 8, then 1, 2, 4, 8 again.</p></figure>`,
      'Shor turns factoring into a question about repetition. Start at 1, double it and keep the remainder after division by 15. After 8, doubling gives 16 and the remainder is 1 again. The pattern repeats every four steps. You can spot that period by eye in this tiny example.'],
    ['Read a clue to the period', `<figure class="bench"><figcaption>Predicted readout after the quantum Fourier transform</figcaption><div class="period-spectrum" aria-hidden="true">${spectrum}</div><p class="bench-foot">With 16 possible readouts, only 0, 4, 8 and 12 can appear. Each peak has a 25% chance.</p></figure>`,
      'A larger circuit computes the remainders across a superposition of exponents. A quantum Fourier transform recombines amplitudes so outcomes that reflect the repetition reinforce. Here, measuring 4 gives the fraction 4/16 = 1/4. Its denominator suggests period 4. Some samples give less information, so the algorithm can repeat and check its candidate.'],
    ['Turn the period into factors', calculation([['Check the candidate period', '2⁴ = 16, remainder 1'], ['Take the halfway power', '2² = 4'], ['Check the two neighbors of 4', '4 − 1 = 3  ·  4 + 1 = 5'], ['Factors of the public modulus', '3 × 5 = 15']]),
      'An ordinary computer finishes the arithmetic. Here both neighbors divide 15. In general it checks for shared factors with the modulus. At RSA key sizes, a sufficiently large, error-corrected quantum computer could find a useful period far more efficiently than known classical factoring methods can find the factors. Those factors and the public exponent reveal the private exponent.']
  ], 'Ideal one-qubit predictions and a toy factoring example. The 16-value register makes the measurement arithmetic visible.', diagram => diagram);
}

function bellProbabilities(h, cx) {
  let state = [1, 0, 0, 0];
  if (h) state = applyHadamard(state, gatePairs(2, 0));
  if (cx) [state[1], state[3]] = [state[3], state[1]];
  return state.map(amplitude => amplitude ** 2);
}

function circuitDrawing(h, cx, active, sampling) {
  const gates = h ? 'H on q0' + (cx ? ', controlled-X from q0 to q1' : '') : 'both qubits initialized to zero';
  return `<svg class="circuit-wires" viewBox="0 0 340 120" role="img" aria-label="${gates}${sampling ? ', measure both qubits' : ''}">
    <g class="circuit-wire"><path d="M64 33H322M64 88H322"/></g>
    <g class="circuit-ink"><text x="6" y="39">q0</text><text x="6" y="94">q1</text>
    <text x="38" y="39">|0⟩</text><text x="38" y="94">|0⟩</text></g>
    ${h ? `<g class="circuit-gate ${active === 'h' ? 'current' : ''}"><rect x="94" y="15" width="36" height="36" rx="3"/><text x="112" y="33">H</text></g>` : ''}
    ${cx ? `<g class="circuit-gate ${active === 'cx' ? 'current' : ''}"><path d="M188 33V88"/><circle class="control-dot" cx="188" cy="33" r="5"/><circle cx="188" cy="88" r="14"/><path d="M179 88h18m-9-9v18"/></g>` : ''}
    ${sampling ? `<g class="circuit-gate current">${[33,88].map(y => `<rect x="256" y="${y-16}" width="36" height="32" rx="3"/><path d="M263 ${y+6}a11 11 0 0 1 22 0m-11 0 7-12"/>`).join('')}</g>` : ''}</svg>`;
}

function bellDiagram(h, cx, active, counts, showDistribution = true) {
  const probabilities = bellProbabilities(h, cx);
  const shots = counts?.reduce((sum, count) => sum + count, 0);
  const bars = probabilities.map((probability, index) => {
    const value = counts ? counts[index] / shots : probability;
    return `<div class="bin-row"><code>${bitLabel(index, 2)}</code><div class="bin-track"><i style="width:${100 * value}%"></i></div>${counts ? `<span>${Math.round(shots * probability)}</span>` : ''}<span>${counts ? counts[index] : Math.round(probability * 100) + '%'}</span></div>`;
  }).join('');
  return `<div class="bench bell-bench"><figure><figcaption>Two-qubit circuit</figcaption>${circuitDrawing(h, cx, active, Boolean(counts))}
    <div class="bench-foot">${active === 'h' ? 'H · create superposition' : active === 'cx' ? 'CX · correlate the wires' : counts ? 'Measure q1q0' : h ? 'Ready to sample' : 'Initial state |00⟩'}</div></figure>
    ${showDistribution ? `<figure${counts ? ' class="shot-counts"' : ''}><figcaption>${counts ? 'Outcomes across ' + shots + ' shots' : 'Ideal measurement probabilities'}</figcaption>${counts ? '<div class="bin-row"><span>Bits</span><span></span><span>Expected</span><span>Seen</span></div>' : ''}${bars}</figure>` : ''}</div>`;
}

function bellWalk(panel) {
  return phaseLab(panel, 'How do two wires end up agreeing?', [
    ['Start with one possible result', [false, false, '', null], 'Read the two digits as q1 then q0. Both wires start at zero, so all the probability sits in 00. Each bar answers the same question: if you measured the wires at this point, what could you read?'],
    ['Give the right-hand bit two possibilities', [true, false, 'h', null], 'The Hadamard gate (H) acts on q0, the top wire and the right-hand digit. Now 00 and 01 each have a 50% chance. Leave the wires unmeasured so the next gate can act on that state.'],
    ['Move the 01 branch to 11', [true, true, 'cx', null], 'The controlled-X gate (CX) flips q1 wherever q0 is 1. Follow the two branches: 00 stays 00, while 01 becomes 11. The probability that was in 01 is now in 11. A measurement will give two matching bits.'],
    ['Compare the prediction with 256 shots', [true, true, 'measure', [120, 0, 0, 136]], 'One shot means preparing the circuit and measuring once. Half of 256 is 128, the expected count for each matching pair. This seeded Qiskit simulation saw 120 and 136. Sampling explains the uneven split. The gates explain why 01 and 10 never appear here.']
  ], 'The recorded simulator run uses seed 7. In Experiment, remove CX and predict which outcome will take the place of 11.', data => bellDiagram(...data));
}

function bellLab(panel) {
  openStudio(panel, 'Sample the circuit', 'Run the two-gate circuit once. Then choose H only, keep the shot count fixed and predict which two bins can fill. Compare the observations with the ideal counts.',
    `<div class="bench-controls"><div><label for="bell-cx">Circuit</label><select id="bell-cx"><option value="yes">H + controlled-X</option><option value="no">H only</option></select></div>
    <div><label for="bell-shots">Shots</label><select id="bell-shots"><option>32</option><option selected>256</option><option>1024</option></select></div>
    <div><label for="bell-prediction">Possible outcomes</label><select id="bell-prediction"><option value="">Choose a prediction</option>
      <option value="01">00 and 01</option><option value="10">00 and 10</option><option value="11">00 and 11</option></select></div>
    <button type="button" class="button primary">Run shots</button></div><div class="bell-output"></div><p class="crypto-status" role="status"></p>`);
  const output = panel.querySelector('.bell-output');
  const status = panel.querySelector('.crypto-status');
  const cx = panel.querySelector('#bell-cx');
  const shots = panel.querySelector('#bell-shots');
  const prediction = panel.querySelector('#bell-prediction');
  function predict() {
    output.innerHTML = bellDiagram(true, cx.value === 'yes', '', null, false);
    status.textContent = 'Predict which bins will fill, then run the shots.';
  }
  cx.addEventListener('change', () => { prediction.value = ''; predict(); });
  shots.addEventListener('change', predict);
  panel.querySelector('button').addEventListener('click', () => {
    const controlled = cx.value === 'yes';
    const probabilities = bellProbabilities(true, controlled);
    const counts = [0, 0, 0, 0];
    for (let shot = 0; shot < Number(shots.value); shot++) {
      const draw = Math.random();
      let cumulative = 0;
      const index = probabilities.findIndex(probability => (cumulative += probability) > draw);
      counts[index]++;
    }
    output.innerHTML = bellDiagram(true, controlled, 'measure', counts);
    const other = controlled ? 3 : 1;
    const label = bitLabel(other, 2);
    const verdict = prediction.value ? (prediction.value === label ?
      'Correct prediction. ' : 'Check the effect of the controlled-X and read q0 on the right. ') : '';
    status.textContent = `${verdict}Of ${shots.value} shots, ${counts[0]} returned 00 and ${counts[other]} returned ${label}. Each has an ideal probability of 50%.`;
  });
  predict();
}

function amplitudeLabel(value) {
  if (Math.abs(value) < 1e-10) return '0';
  const magnitude = Number(Math.abs(value).toFixed(4));
  return (value > 0 ? '+' : '−') + magnitude;
}

function workerDiagram(target, passes) {
  const pairs = gatePairs(3, target);
  const initial = [0, 1, 0, 0, 0, 0, 0, 0];
  const first = applyHadamard(initial, pairs);
  const reads = passes === 2 ? first : initial;
  const writes = passes === 0 ? null : passes === 1 ? first : applyHadamard(first, pairs);
  const pairValues = (vector, low, high) => `(${amplitudeLabel(vector[low])}, ${amplitudeLabel(vector[high])})`;
  return `<figure class="bench worker-bench"><figcaption>H on q${target} <span>Index stride · ${2 ** target}</span></figcaption>
    <div class="worker-grid">${pairs.map(([low, high], worker) => `<div class="worker ${reads[low] || reads[high] ? 'occupied' : ''}">
      <small>Thread ${worker}</small><strong>|${bitLabel(low, 3)}⟩ ↔ |${bitLabel(high, 3)}⟩</strong>
      <span>Read <code>${pairValues(reads, low, high)}</code></span>
      ${writes ? `<span>Write <code>${pairValues(writes, low, high)}</code></span>` : ''}</div>`).join('')}</div>
      <div class="bench-foot">${writes ? 'H(a, b) = ((a + b)/√2, (a − b)/√2)' : '8 amplitudes · 4 independent pairs'}</div></figure>`;
}

function gpuWalk(panel) {
  return phaseLab(panel, 'Follow the worker holding 001', [
    ['Find the pair that contains 001', 0, 'A three-qubit simulator stores eight amplitudes, one number for each possible result. Start with all the weight on 001. H acts on the rightmost bit, so 001 pairs with 000. Thread 0 reads their amplitudes in that order: (0, 1).'],
    ['Use both inputs to write two outputs', 1, 'Thread 0 adds its inputs and divides by √2 to get +0.7071. It subtracts the second from the first and divides by √2 to get −0.7071. The other workers use the same rule on separate pairs of zeros. All four can work at once.'],
    ['Feed those outputs into the same gate', 2, 'Look at Thread 0’s Read line. It contains the two numbers from the previous Write line. Adding opposite values cancels the 000 amplitude. Subtracting them and dividing by √2 restores 001 to +1. A measurement would once again give 001 every time.']
  ], 'This is a classical simulation of a gate. In Experiment, target the middle bit and find which worker now holds 001.', passes => workerDiagram(0, passes));
}

function gpuLab(panel) {
  openStudio(panel, 'Change the target wire', 'Keep First H selected and change q0 to q1. Find 001 again. Its partner becomes 011 because only the middle bit changes. Select Second H and check which amplitude returns to +1. Values are rounded to four decimals.',
    `<div class="bench-controls"><div><label for="gate-target">Target qubit</label><select id="gate-target"><option value="0">q0 · right bit</option><option value="1">q1 · middle bit</option><option value="2">q2 · left bit</option></select></div>
    <div><label for="gate-pass">Gate application</label><select id="gate-pass"><option value="1">First H</option><option value="2">Second H</option></select></div></div><div class="workers-output" aria-live="polite"></div>`);
  function update() {
    panel.querySelector('.workers-output').innerHTML = workerDiagram(Number(panel.querySelector('#gate-target').value), Number(panel.querySelector('#gate-pass').value));
  }
  panel.addEventListener('change', update);
  update();
}

function memoryDiagram(qubits, bytes, minimumScale = 24) {
  const gib = 2 ** (qubits - 30) * bytes;
  const scale = Math.max(minimumScale, gib);
  const format = value => value.toLocaleString('en-US', {maximumFractionDigits: 7});
  const rows = [['Statevector', gib], ['Device budget', 24]];
  return `<figure class="bench memory-bench"><figcaption>${qubits} qubits <span>${bytes === 16 ? 'Double' : 'Single'} precision</span></figcaption>
    <div class="memory-formula"><span>2<sup>${qubits}</sup> amplitudes × ${bytes} bytes</span><b>= ${format(gib)} GiB</b></div>
    ${rows.map(([label, size]) => `<div class="memory-row"><span>${label}</span><div class="bin-track"><i style="width:${100 * size / scale}%"></i></div><code>${format(size)} GiB</code></div>`).join('')}
    <div class="bench-foot">${gib > 24 ? format(gib - 24) + ' GiB over budget' : format(24 - gib) + ' GiB left for other allocations'}</div></figure>`;
}

function memoryWalk(panel) {
  return phaseLab(panel, 'Can the same device hold one more qubit?', [
    ['Price the 30-qubit run', [30, 16], 'Start with one amplitude for each possible 30-bit result. That is just over a billion entries. At 16 bytes apiece they occupy 16 GiB, leaving 8 GiB of the 24 GiB budget. Would that spare space cover one more qubit?'],
    ['Keep precision fixed and add one qubit', [31, 16], 'Every old bit string now has two versions, one ending in 0 and one in 1. The simulator needs twice as many entries. Its 16 GiB vector grows to 32 GiB. The device is still the same size, so the vector alone exceeds the budget by 8 GiB.'],
    ['Keep 31 qubits and halve the entry size', [31, 8], 'Single precision uses 8 bytes per amplitude. The same 31-qubit state now takes 16 GiB and fits the raw budget again. You gained room for one extra qubit by giving up numerical precision. Another qubit would double storage again.']
  ], 'The budget bar stays fixed across all three frames. In Experiment, test the next qubit at single precision.', data => memoryDiagram(...data, 32));
}

function memoryLab(panel) {
  openStudio(panel, 'Estimate the footprint', 'Recreate the final frame with 31 qubits at single precision. Predict what happens at 32, then move the slider one place. The calculator estimates bytes without allocating a statevector.',
    `<div class="bench-controls"><div><label for="memory-qubits">Qubits</label> <output id="qubit-count" for="memory-qubits">30</output><input type="range" id="memory-qubits" min="20" max="40" value="30"></div>
    <div><label for="memory-precision">Precision</label><select id="memory-precision"><option value="16">Double · 16 bytes</option><option value="8">Single · 8 bytes</option></select></div></div>
    <div class="memory-output" aria-live="polite"></div>`);
  function update() {
    const qubits = Number(panel.querySelector('#memory-qubits').value);
    panel.querySelector('#qubit-count').value = qubits;
    panel.querySelector('.memory-output').innerHTML = memoryDiagram(qubits, Number(panel.querySelector('#memory-precision').value));
  }
  panel.addEventListener('input', update);
  update();
}

function kemRunWalk(panel) {
  const actors = [['Recipient', 'person', 'Decapsulation key stays here'], ['Sender', 'person', 'Uses fresh randomness']];
  return phaseLab(panel, 'Trace an ML-KEM-768 run', [
    ['Generate a key pair', [0, 0, 'Generate the two keys', 'Python call', 'keygen()', 'Generate keys'], 'The recipient generates a matching public and private key using local randomness.'],
    ['Share the public key', [0, 1, 'Encapsulation key', 'Public bytes', '1,184 B'], 'The sender needs the recipient’s authentic public key. Both roles run in one process in the downloadable experiment.'],
    ['Encapsulate and send', [1, 0, 'KEM ciphertext', 'Ciphertext sent', '1,088 B', 'Encapsulate'], 'encaps(public_key) returns a ciphertext and a 32-byte secret. Only the ciphertext travels back.'],
    ['Recover the same secret', [0, 0, 'Decapsulate', 'Local comparison in the script', '32 B each · match', 'Decapsulate'], 'decaps(private_key, ciphertext) returns the recipient’s secret. The script compares both byte strings. Try changing the recipient key in the local experiment below.']
  ], 'Worked transcript with ML-KEM-768 sizes. Open “Run this experiment locally” to execute the cryptography with fresh keys.', data => protocolDiagram(actors, data));
}

Object.assign(workedLessons, {'bell-circuit': bellWalk, 'gpu-gates': gpuWalk, 'statevector-memory': memoryWalk});
Object.assign(labs, {'quantum-basics': quantumBasicsWalk, 'bell-circuit': bellLab, 'gpu-gates': gpuLab, 'statevector-memory': memoryLab, 'run-ml-kem': kemRunWalk});

"""Sample an ideal two-qubit circuit with IBM Qiskit."""
import argparse

from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--shots", type=int, choices=(32, 256, 1024), default=256)
parser.add_argument("--seed", type=int, default=7)
parser.add_argument("--no-cx", action="store_true", help="leave q1 in zero")
args = parser.parse_args()

circuit = QuantumCircuit(2)
circuit.h(0)
if not args.no_cx:
    circuit.cx(0, 1)

state = Statevector.from_instruction(circuit)
state.seed(args.seed)
counts = state.sample_counts(args.shots)
print(circuit.draw(output="text"))
print("q1q0   probability   shots")
for index, probability in enumerate(state.probabilities()):
    label = format(index, "02b")
    print(f"{label:4}   {probability:11.1%}   {counts.get(label, 0):5}")

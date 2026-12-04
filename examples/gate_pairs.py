"""Apply a Hadamard gate twice to |001>, one CUDA thread per amplitude pair."""
import argparse
import math
import os

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--target", type=int, choices=(0, 1, 2), default=0)
parser.add_argument("--backend", choices=("cpu", "cuda-sim", "gpu"), default="cpu")
args = parser.parse_args()


def update_pair(state, pair, stride):
    # Insert a zero bit at the target position to find the lower index.
    low = (pair // stride) * (2 * stride) + (pair % stride)
    high = low + stride
    a, b = state[low], state[high]
    state[low] = (a + b) / math.sqrt(2.0)
    state[high] = (a - b) / math.sqrt(2.0)


initial = [0j] * 8
initial[1] = 1 + 0j
result = initial.copy()
stride = 1 << args.target
if args.backend != "cpu":
    # Numba reads the execution mode at import time.
    os.environ["NUMBA_ENABLE_CUDASIM"] = "1" if args.backend == "cuda-sim" else "0"
    import numpy as np
    from numba import cuda

    if not cuda.is_available():
        parser.exit(1, "CUDA device unavailable. Use --backend cpu.\n")
    device_pair = cuda.jit(device=True)(update_pair)

    @cuda.jit
    def hadamard(state, stride):
        pair = cuda.grid(1)
        if pair < state.size // 2:
            device_pair(state, pair, stride)

    device_state = cuda.to_device(np.array(initial, dtype=np.complex128))

print("Backend:", {"cpu": "CPU", "gpu": "CUDA device", "cuda-sim": "CUDA simulator on CPU"}[args.backend])
for step in (1, 2):
    if args.backend == "cpu":
        for pair in range(4):
            update_pair(result, pair, stride)
    else:
        hadamard[1, 4](device_state, stride)
        result = device_state.copy_to_host()
    print(f"After H {step}:")
    for index, amplitude in enumerate(result):
        if abs(amplitude) > 1e-12:
            print(f"  |{index:03b}>  {amplitude.real:+.4f}")
print("Recovered initial state:", all(abs(a - b) < 1e-12 for a, b in zip(result, initial)))

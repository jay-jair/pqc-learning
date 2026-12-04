"""Estimate the raw memory for one dense quantum state without allocating it."""
import argparse

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--qubits", type=int, choices=range(20, 41), metavar="20..40", default=30)
parser.add_argument("--precision", choices=("single", "double"), default="double")
args = parser.parse_args()

amplitudes = 2 ** args.qubits
bytes_per_amplitude = 8 if args.precision == "single" else 16
size = amplitudes * bytes_per_amplitude
print(f"{amplitudes:,} amplitudes × {bytes_per_amplitude} bytes")
print(f"One statevector: {size:,} bytes = {size / 2**30:g} GiB")

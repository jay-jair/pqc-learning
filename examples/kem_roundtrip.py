"""Run an ML-KEM-768 exchange locally and compare the two derived secrets."""
import argparse
from hmac import compare_digest

from pqcrypto.kem import ml_kem_768

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--other-key", action="store_true", help="decapsulate with a fresh private key")
args = parser.parse_args()

public_key, private_key = ml_kem_768.keygen()
ciphertext, sender_secret = ml_kem_768.encaps(public_key)
if args.other_key:
    _, private_key = ml_kem_768.keygen()
recipient_secret = ml_kem_768.decaps(private_key, ciphertext)

print(f"Public key: {len(public_key)} bytes")
print(f"Ciphertext: {len(ciphertext)} bytes")
print(f"Sender and recipient secret lengths: {len(sender_secret)}, {len(recipient_secret)} bytes")
print("Secrets match:", compare_digest(sender_secret, recipient_secret))

# Encryption and data compression

Authored source: [student page](../../pages/topics/encryption-and-data-compression.html). Edit the HTML directly. Unit 2 E1 requires the features, uses and implications of encryption (Caesar, Vigenère, symmetric key and public key) and lossless/lossy compression. These are separate concepts; the existing lesson URL groups two clearly divided teaching parts.

Prerequisites: bits and bytes, transfer rate, and the lossless/lossy teaching in [image representation](resolution-bit-depth-and-image-compression.md). This lesson revisits compression for transmission rather than repeating image quality, RLE or image format experiments.

## Coverage in order

1. **Introduced** — A teacher sends private feedback. Someone can copy transmitted data; encryption protects its meaning. (`overview`)
2. **Covered** — Plaintext, ciphertext, encryption, decryption, cipher and key are defined around the same message. Confidentiality means keeping contents private. (`ciphers`)
3. **Covered** — Caesar shifts each letter by the same amount; the alphabet wraps. A selectable alphabet and shift control show both directions. The message before the arrow is editable; the result updates on this same slide. (`caesar`)
4. **Covered** — Vigenère is introduced with the full square, alongside editable message, keyword and direction controls. MEET with KEY becomes WICD. Three steps per letter select the key row, locate the plaintext column or ciphertext cell, then read and append the result. Decryption reads the column heading after finding the ciphertext within the key row. The repeated keyword and results remain visible beside the square. (`vigenere-square`)
5. **Practice** — Learners can select any key row, plaintext heading or square cell to inspect a lookup. Previous/Next/Restart and letter selection control the message trace. Changing direction converts the full input using the current keyword and restarts the trace: plaintext becomes ciphertext for decryption, and ciphertext becomes plaintext for encryption. An invalid keyword leaves the direction and input unchanged. Spaces and other non-letters stay unchanged and do not consume key letters. The former `cipher-lab` anchor points into this section; there is no separate lab slide. (`vigenere-square`)
6. **Covered** — Caesar has few keys and repeated letter patterns. Vigenère varies shifts but a repeated keyword still leaves patterns. Neither teaching cipher provides suitable modern protection. (`cipher-limits`)
7. **Practice** — Generated encrypt/decrypt tasks start with decryption. Caesar provides a fixed plaintext alphabet and learner-entered cipher alphabet, with a separate check for entered letters. Vigenère provides a full interactive square; learners choose the key row and inspect a cell or heading. These aids never fill the answer automatically. Changing the task clears temporary working and feedback. (`cipher-practice`)
8. **Covered** — Symmetric encryption uses the same secret key at both ends. Efficient bulk transfer and backups illustrate its use. Key setup, exposure and loss explain practical costs and risks. (`system-encryption`, `sharing-keys`)
9. **Covered** — A three-step public-key diagram keeps ownership fixed: Ben shares his public key, Asha encrypts for Ben, and Ben decrypts with his private key. The public and private keys form a pair; the private key stays secret. (`public-key`)
10. **Developed** — Public-key setup and symmetric bulk encryption can work together. The former establishes a shared secret; the latter protects the main transfer efficiently. This is a conceptual combination, not a specific TLS handshake. (`use-both-keys`)
11. **Developed** — The public key must belong to the intended receiver. A certificate is introduced as an identity link. Processing cost, safe key handling and encryption's limits are considered. (`trust-and-cost`)
12. **Practice** — A brief recap separates exact restoration from permanent data loss, using program files, records, audio and video. Links back to the full image-compression lesson. (`compression`)
13. **Developed** — A given 8 MB to 2 MB example compares original transfer with compression, transfer and decompression. Link rate and processing controls show that a smaller file need not finish sooner. Playback and a manual time control use the same time scale for both routes. Sizes and processing times are stated assumptions; network overhead is omitted. (`transfer-time`)
14. **Covered** — Compression can save storage and link capacity, but costs processing time. Results depend on the input; already-compressed data may shrink little or expand. Lossy copies need an acceptable quality trade-off and an exact original when later work requires it. (`compression-limits`)
15. **Practice** — Private exact records and a public speech listening copy require a plan, reason and saved explanation of benefit and cost. (`file-choice`, `audio-choice`)
16. **Developed** — A file can use both processes: compress, encrypt, decrypt, decompress. The example uses lossless compression to restore the exact original. Each process retains its distinct purpose. (`both-processes`)
17. **Practice** — Contrast privacy, exact size reduction and acceptable loss. Retained knowledge quiz and written questions apply key sharing and compression choices. (`mistakes`, `quiz`, `exam-practice`)

## Boundaries

Classical cipher tools use A–Z and are teaching tools, not security implementations. Modern diagrams show key roles without RSA arithmetic, certificate chains, digital-signature mechanisms or protocol configuration. Public-key methods can establish secrets without sending them openly; the lesson does not claim every modern connection encrypts a secret with RSA. Encryption alone does not establish sender identity, secure an already compromised device or guarantee delivery.

The compress-then-encrypt file example is not advice to combine secret and attacker-controlled data in a protocol. No compression ratio is promised for a file type. Lossless/lossy definitions are recapped here; detailed image compression remains in C3.

## Persistence and presentation

Uses the shared lesson shell, opener/dividers, manual walkthrough and paired-scenario checker. Teaching playback has Play/Pause, Restart and a time slider; it stops offscreen, in hidden tabs and on departure. Reduced-motion preferences do not disable teaching controls. Static examples remain in HTML, and print exposes the key walkthrough steps.

The two editable demonstrations save separately to `lesson-caesar-demo-v1` and `lesson-vigenere-demo-v1`. On first use they read the matching method's message, key and direction from `lesson-encryption-lab-v2`, or from `lesson-encryption-cipher-tool` if that lab store does not exist. No legacy store is changed or removed, including `lesson-vigenere-square-tool` and `lesson-encryption-compression-tool`. The trace position, free square selections, practice alphabet and generated tasks are temporary. Each square has keyboard navigation within its row headings, column headings and cells, instead of hundreds of tab stops.

The original quiz questions, answer key, version and raw-answer store remain unchanged. Both original written prompts retain their response IDs and existing exam store. New `file-choice-v1` and `audio-choice-v1` prompts use that store's merge behaviour, retaining retired drafts. Existing navigation URLs and section anchors remain valid.

## Sources

- [Pearson Computing specification, Issue 8](https://qualifications.pearson.com/content/dam/pdf/BTEC-Nationals/computing/2016/specification-and-sample-assessments/btec-nat-l3-ext-dip-in-computing-spec.pdf#page=45): Unit 2 E1 encryption and compression scope.
- [NIST: encryption](https://csrc.nist.gov/glossary/term/encryption), [symmetric key algorithm](https://csrc.nist.gov/glossary/term/symmetric_key_algorithm) and [public key cryptography](https://csrc.nist.gov/glossary/term/public_key_cryptography): terminology and key roles.
- [NIST SP 800-175B](https://nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-175b.pdf): asymmetric key establishment and efficient symmetric data protection.
- [RFC 1951](https://www.rfc-editor.org/rfc/rfc1951): lossless compression and input-dependent results, including possible expansion.

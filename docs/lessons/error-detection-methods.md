# Error detection methods

Lesson: [Error detection methods](../../pages/topics/error-detection-methods.html).
The HTML is authored directly. Page behaviour and styles are in
`javascript/pages/error-detection-methods.js` and
`css/pages/error-detection-methods.css`; calculations use
`javascript/core/error-detection-model.js`.

## Scope and sources

Unit 2 E2 requires parity schemes, checksum, repetition schemes and CRC,
including their concepts, implications and applications. See the
[Unit 2 scope](../computing_unit_2.md#e2-error-detection) and
[Pearson specification, printed page 35](https://qualifications.pearson.com/content/dam/pdf/BTEC-Nationals/computing/2016/specification-and-sample-assessments/btec-nat-l3-ext-dip-in-computing-spec.pdf#page=45).
The specification separates detection (E2) from correction (E3). The lesson
therefore introduces the response to a failed check, then leaves ARQ/FEC
mechanisms to the next lesson.

Students should already read binary bits and byte values. Parity calculation,
a stated additive-checksum rule, transmission overhead and explanations in
context are practised. The specification does not prescribe a particular
checksum algorithm or CRC polynomial. The small CRC example explains the
remainder concept; polynomial algebra and manual CRC long division are not
developed. Practice questions are authored examples, not past-paper extracts.

Supporting technical references: [RFC 3819, section 8.3](https://www.rfc-editor.org/rfc/rfc3819.html#section-8.3)
on link error detection, CRCs and Ethernet's 32-bit CRC; and
[RFC 2665](https://www.rfc-editor.org/rfc/rfc2665.html) on Ethernet FCS error
counters. The switch report is an illustrative scenario, not a live measurement.

## Teaching order

1. **Introduced — the transmission problem** (`overview`, `check-message`).
   A sensor reading changes from 24 to 16 after a bit flip. Extra information
   lets a receiver test received data without access to the original.
2. **Covered — parity schemes** (`parity`, `odd-parity`, `parity-lab`).
   Add a bit to make an even or odd count of 1s. Count the parity bit too.
   Flip received data or parity bits; distinguish detected odd counts of bit
   changes from undetected even counts. This single parity bit does not locate
   an error or correct data. Simple serial links supply the application context.
3. **Practice — parity** (`parity-practice`). Calculate both parity bits for
   fresh data and explain a failed received-frame check. Saved responses with
   answer guidance.
4. **Covered — checksums** (`checksums`, `checksum-lab`). Work through byte
   values, sum, remainder and transmitted checksum. Recalculate at the receiver.
   An additive 8-bit rule makes calculation and cancelling changes visible;
   it is explicitly one example, not the definition of all checksums.
5. **Practice — checksum** (`checksum-practice`). Calculate two checksums
   using the stated rule and explain their mismatch. Saved responses and guidance.
6. **Covered — repetition schemes** (`repetition`, `repetition-cost`).
   Compare two received copies; a mismatch cannot identify the correct copy.
   Identical changes can escape detection. Proportional bars show the capacity
   and transmission-time cost, with short messages versus large blocks as context.
   Majority-vote correction is left to E3.
7. **Covered — CRC concepts, implications and application** (`crc`, `crc-lab`,
   `crc-at-work`). Generate a remainder using an agreed binary division rule,
   attach it and check at the receiver. Compare parity and CRC for identical
   adjacent bit changes. Explain burst errors, residual undetected patterns,
   processing and transmission overhead. An Ethernet switch error counter
   provides a network technician's reason to investigate a link.
8. **Practice — comparison and response** (`compare`, `mistakes`). Select by
   error pattern and overhead. A passed check is not proof of unchanged data;
   a failed check does not repair it. Bridge to the error-correction lesson.
9. **Practice — quiz and written explanations** (`quiz`, `exam-practice`).
   Check all four methods, calculations, limitations and a justified choice for
   a noisy, busy network. Written questions occupy separate teacher slides.

## Interaction boundaries

All demonstrations start predictably and remain temporary. They do not replace
or delete legacy demo stores or saved written drafts. The original unchanged
parity explanation retains its response ID; changed prompts have distinct IDs.

Bit controls retain their nodes and keyboard focus. Underlines and text supplement
colour. Each demonstration has manual controls; no teaching sequence relies on
animation. Source HTML contains worked examples and no-JavaScript explanations.

The CRC tool uses an educational 3-bit remainder with divisor `1011`, zero initial
state, no reflection and no final XOR. It is not Ethernet CRC-32. Both methods in
that comparison keep their transmitted check values fixed while students change
only data bits. The tool computes actual remainders, including collisions, and
does not imply that CRC detects every possible change.

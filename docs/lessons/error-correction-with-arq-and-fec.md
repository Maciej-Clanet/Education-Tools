# Error correction with ARQ and FEC

[Lesson](../../pages/topics/error-correction-with-arq-and-fec.html) · authored HTML,
with page composition in `javascript/pages/error-correction-with-arq-and-fec.js`.
The recovery model is in `javascript/data/error-correction-model.js`; interactions
are in `javascript/core/error-correction-activities.js` and the shared paired
scenario component.

## Scope and prerequisites

Unit 2 E3: concepts, implications and applications of automatic repeat request
(ARQ) and forward error correction (FEC). Assumes bits, transmitted blocks and
error detection from the preceding lessons. It does not reteach parity, checksum,
CRC or two-copy repetition checks.

## Teaching order

1. **Introduced — recovery after detection** (`overview`,
   `detection-vs-correction`). A school project download has a damaged block.
   Finding the problem does not provide correct data. Introduce getting another
   copy and repairing with extra information as two different approaches.
2. **Covered — ARQ mechanism** (`arq`, `arq-retry`, `arq-timeout`). Normal data/ACK
   exchange, receiver check failure and a NAK request, then loss and a local sender
   timeout. The sender retains the original; the same block 7 is used throughout.
   A NAK is an example of explicit negative feedback, not a requirement of every
   ARQ implementation. An ACK confirms that the received copy passed the check;
   the example assumes that the changed bit is detected. A missing ACK can also
   result from a lost reply.
3. **Covered — ARQ implications** (`arq-delay`). A longer return journey increases
   recovery delay. The adjustable comparison counts only travel for the NAK and
   replacement copy; it excludes transmission time, processing and timeout waits.
   Retry limits and persistent link failure prevent a guarantee of delivery.
4. **Introduced — FEC and redundancy** (`fec`). One-way live commentary establishes
   why repair without a return path is useful. Extra information accompanies data.
5. **Developed — a concrete FEC code** (`fec-code`, `fec-repair`, `fec-limits`).
   Three-copy repetition and majority decoding make the repair visible. Each group
   corrects at most one changed bit. Two or three changes can yield a wrong decoded
   bit without the decoder recognising it. The original is shown for teaching;
   the receiver uses only received bits. This is an illustrative code, not a claim
   that all FEC repeats data or uses three times as many bits.
6. **Covered — FEC implications** (`fec-cost`). Extra link capacity and processing;
   redundancy is sent even without errors. Four source bits become twelve in this
   particular code. More efficient codes exist; their mathematics is outside scope.
7. **Covered — choosing and combining methods** (`compare`). Recovery mechanism,
   reply path, extra traffic and repair limits. Real systems may combine ARQ/FEC.
8. **Practice — scenario judgement** (`file-choice`, `broadcast-choice`). Select a
   method and reason, then explain a cost or limit. Two-way file download with time
   to wait; one-way live headsets with limited delay and room for correction data.
   These explicit constraints avoid treating every file or stream as identical.
9. **Practice — misconceptions and assessment** (`mistakes`, `quiz`,
   `exam-practice`). ARQ replaces a copy, timeout is local, FEC has limits. Existing
   quiz and written prompts remain; the stream answer guide recognises that
   buffered two-way streams can also retransmit.

## Boundaries and behaviour

- ARQ diagrams use a small stop-and-wait teaching exchange. Sliding windows,
  duplicate suppression and protocol-specific implementations are not taught.
  Animation timing is illustrative, not a network benchmark.
- No Hamming code, Reed–Solomon calculation, polynomial arithmetic or manual FEC
  encoding algorithm is required. The interactive repetition example supports understanding.
- Playback supports Play/Pause and manual steps; it pauses offscreen or in a
  hidden tab. Teaching motion remains available with reduced motion. Static
  explanations provide the complete recovery sequence without JavaScript/at print.
- Existing quiz configuration, response IDs `question-1`/`question-2` and their
  stores remain. New practice uses distinct response IDs in the same merged exam
  store. The retired simulator store is left untouched. Demonstrations reset on
  reload; scenario reset does not erase written work.

## Sources

- [Pearson Computing specification, Unit 2, E3 (printed page 35)](https://qualifications.pearson.com/content/dam/pdf/BTEC-Nationals/computing/2016/specification-and-sample-assessments/btec-nat-l3-ext-dip-in-computing-spec.pdf#page=45)
  — required concepts, implications and applications.
- [RFC 3366: Advice to link designers on link ARQ](https://www.rfc-editor.org/rfc/rfc3366.html)
  — acknowledgements, retransmissions, delay and persistence limits.
- [RFC 8854, section 8: FEC and retransmission](https://www.rfc-editor.org/rfc/rfc8854.html#section-8)
  — proactive redundancy versus the additional round trip of retransmission;
  bandwidth costs and context-dependent selection.
- [Preskill lecture notes, three-bit repetition code](https://users.cs.duke.edu/~reif/courses/complectures/Preskill/chap1.pdf#page=18)
  — majority correction and its single-error limit.

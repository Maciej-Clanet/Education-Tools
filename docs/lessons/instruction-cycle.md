# The instruction cycle

Lesson: [student page](../../pages/topics/instruction-cycle.html). Unit 2 B2: instruction cycles; introduction to registers.
Authoring: the linked HTML and its page script. The shared walkthrough component displays the complete authored states.
Depth: [definitions](../lesson_authoring.md#coverage-outline-format).

## Prerequisites and sequence

Assumes the B1 stored-program model, RAM, control unit and ALU. Teach this lesson before [Registers and their functions](registers-and-their-functions.md); the two lessons use the same program. Their positions in the unit hub and previous/next navigation remain in specification order.

## Coverage in order

1. **Introduced** — Adding two values as a sequence of small CPU actions. (`overview`)
2. **Developed** — Instructions, readable mnemonics, and the distinction between an address and its contents. LOAD 12 reads value 5, not literal 12. (`instructions`)
3. **Covered** — Fetch: bring the next instruction from main memory into the CPU. (`fetch`)
4. **Covered** — Decode: the control unit identifies the opcode and operand and prepares control signals. (`decode-execute`)
5. **Covered** — Execute: carry out the instruction, initially illustrated with a data load. (`execute`)
6. **Covered** — Repeated cycles, ALU addition and storing a result in memory. (`cycle`)
7. **Practice** — Manual stage-by-stage trace of LOAD 12, ADD 13 and STORE 14; unchanged values remain visible during fetch and decode. (`simulation`)
8. **Introduced** — Branches select another next instruction address; incorrect addresses can repeat or skip work. Detailed PC handling belongs in the registers lesson. (`branches`)
9. **Introduced** — Registers as small, fast CPU storage for instructions, addresses and working values. Individual register names are deferred. (`working-storage`)
10. **Practice** — Decode/execute distinction, quiz and written explanations of the cycle and incorrect program flow. (`mistakes`)

## Boundaries and source

The teaching program uses denary addresses 200–202 and data addresses 12–14. LOAD copies 5, ADD reads 3 and produces 8, and STORE writes 8. Mnemonics represent encoded machine instructions; they are not a real ISA definition. The walkthrough ends after these three instructions; it does not demonstrate a halt instruction. Manual stages are not clock ticks. Cache paths and overlapped execution belong in later B2 lessons.

Named registers, detailed fetch transfers, general purpose registers and register performance implications are developed in the paired B3 lesson. Interrupt handling remains in its separate lesson. No register knowledge is required by this lesson's assessment beyond the general definition.

Scope: [Pearson BTEC Computing specification, Issue 8, printed page 33](https://qualifications.pearson.com/content/dam/pdf/BTEC-Nationals/computing/2016/specification-and-sample-assessments/btec-nat-l3-ext-dip-in-computing-spec.pdf#page=43), B2/B3; local [Unit 2 scope](../computing_unit_2.md#b2-the-concepts-of-microarchitecture).

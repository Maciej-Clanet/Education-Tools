# Registers and their functions

Lesson: [student page](../../pages/topics/registers-and-their-functions.html). Unit 2 B3: general and special purpose registers, their functions and performance implications; develops the B2 register introduction.
Authoring: the linked HTML and its page script. Complete trace states use the shared walkthrough component; register/reason checks use shared paired scenarios.
Depth: [definitions](../lesson_authoring.md#coverage-outline-format).

## Prerequisites and sequence

Assumes [The instruction cycle](instruction-cycle.md): fetch, decode, execute, control unit, ALU and addresses versus contents. Suitable immediately after that lesson, before the remaining B2 teaching. The website keeps both lessons in their existing syllabus positions and preserves previous/next navigation.

## Coverage in order

1. **Practice** — Reuse the LOAD 12 / ADD 13 / STORE 14 program to identify the information the CPU must keep. (`overview`)
2. **Covered** — Registers as small, fast CPU storage with limited capacity; RAM remains necessary. (`registers`)
3. **Covered** — Program counter, memory address register, memory data register and instruction register, each introduced on its own slide by purpose and contents. (`special-registers`)
4. **Practice** — Fetch transfer trace: PC → MAR, memory → MDR, MDR → IR, and advancing PC to the next instruction. (`fetch-trace`)
5. **Covered** — Accumulator as working value/intermediate ALU result in the teaching model. (`accumulator`)
6. **Practice** — ADD operand read, MAR/MDR distinction, IR retaining the instruction, and ALU result replacing ACC. (`add-trace`)
7. **Practice** — STORE destination in MAR, ACC value copied to MDR, memory write, and source values retained after copying. (`store-trace`)
8. **Covered** — Branches replace the PC's next instruction address. Increment size and internal operation order depend on the architecture. (`pc-branch`)
9. **Covered** — General purpose registers for temporary data, operands and addresses; distinction from registers with specific roles. (`general-purpose`)
10. **Covered** — Performance: retaining a running total reduces repeated memory reads/writes; capacity limits; distinction from cache copies. (`performance`)
11. **Practice** — Register reference snapshot, register/reason choices with a collapsible CPU/memory snapshot for each case, common confusions, quiz and written applications. (`register-inspector`)

## Boundaries and source

The model matches the instruction-cycle lesson's denary addresses and values. It is an illustrative accumulator CPU, not a universal register layout or a real ISA. General purpose register examples are separate from that model. Fetch advances PC by one because this model gives each instruction one address. Step order illustrates transfers, not hardware timing. Each execution walkthrough states which instructions have already run or been fetched.

The IR retains the current instruction while MDR handles data. Memory reads and register copies retain their source value; STORE changes memory only at the write step. The PC still contains the next instruction address when MAR changes to a data address. General purpose hardware details, cache design and pipelining are outside this lesson. Interrupts and saving/restoring register state belong in the separate interrupts lesson.

Scope: [Pearson BTEC Computing specification, Issue 8, printed page 33](https://qualifications.pearson.com/content/dam/pdf/BTEC-Nationals/computing/2016/specification-and-sample-assessments/btec-nat-l3-ext-dip-in-computing-spec.pdf#page=43), B2/B3; local [Unit 2 scope](../computing_unit_2.md#b3-registers-and-register-handling).

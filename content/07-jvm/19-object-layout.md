---
id: object-layout
title: How much memory does a Java object use?
level: hard
java: 8 and later
---

## Short answer

A header, the fields and padding up to a multiple of 8 bytes. The header is normally 12 bytes on a 64-bit JVM, or 8 with compact headers, the default since Java 27. So an `Integer` takes 16 bytes to store 4.

<details>
<summary><strong>Deep dive</strong></summary>

With a heap below about 32 GB and 12-byte headers:

| Object | Calculation | Size |
|---|---|---|
| `new Object()` | 12, padded | 16 bytes |
| `Integer` | 12 + 4 | 16 bytes |
| `Long` | 12 + 4 gap + 8 | 24 bytes |
| `record Point(int x, int y)` | 12 + 8, padded | 24 bytes |
| `new int[0]` | 12 + 4 for the length | 16 bytes |
| An entry in a `HashMap` | 12 + hash 4 + key 4 + value 4 + next 4, padded | 32 bytes |

So a `HashMap<Integer, Integer>` with a million entries needs about 70 MB for 8 MB of actual data: an entry, two `Integer` objects and a slot in the array for each pair.

**What's in the header?** The *mark word*, with the identity hash code, the age for the garbage collector and the lock state, plus a pointer to the class.

**Compressed references:** below about 32 GB of heap, the JVM stores references in 4 bytes instead of 8. It can do this because objects start at multiples of 8. A heap of 33 GB may therefore hold *less* than one of 31 GB.

**Compact object headers** put everything into 8 bytes. They became a regular feature in Java 25, where you turn them on with `-XX:+UseCompactObjectHeaders`, and the default in Java 27. Programs with many small objects need noticeably less memory.

</details>

## Likely follow-ups

- **How do you measure it?** With JOL, a tool from the OpenJDK project that prints the layout of a class.
- **Does the order of fields matter?** Not for size. The JVM arranges them to leave few gaps.

## Common trap

Adding up only the fields. For small objects, the overhead is larger than the data.

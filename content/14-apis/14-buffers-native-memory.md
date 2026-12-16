---
id: buffers-native-memory
title: What are ByteBuffer, MemorySegment and Arena?
level: hard
java: 22 and later
---

## Short answer

A `ByteBuffer` is a block of bytes on the heap or outside it, used for fast I/O. `MemorySegment`, final since Java 22, is its modern replacement for memory outside the heap. An `Arena` decides how long that memory lives, and frees it safely.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.nio.ByteBuffer;

public class BuffersNativeMemory {
    public static void main(String[] args) {
        ByteBuffer buffer = ByteBuffer.allocateDirect(16);        // outside the heap
        buffer.putInt(42).putInt(7);
        System.out.println("written up to " + buffer.position());

        buffer.flip();                                            // from writing to reading
        System.out.println(buffer.getInt() + " " + buffer.getInt() + " " + buffer.hasRemaining());

        buffer.clear();                                           // ready to write again, data isn't erased
        System.out.println(buffer.position() + " " + buffer.limit() + " " + buffer.isDirect());
    }
}
```

```output
written up to 8
42 7 false
0 16 true
```

**The newer way,** with the Foreign Function & Memory API:

```
try (Arena arena = Arena.ofConfined()) {
    MemorySegment ints = arena.allocate(ValueLayout.JAVA_INT, 1_000);
    ints.setAtIndex(ValueLayout.JAVA_INT, 0, 42);
}   // the memory is freed here. Using it afterwards throws an exception
```

| | `ByteBuffer` | `MemorySegment` |
|---|---|---|
| Maximum size | 2 GB | No practical limit |
| Freed | When the garbage collector gets to it | When the arena is closed |
| Structured data | By hand | With `MemoryLayout` |
| Calling C functions | With JNI | Built in |

**Kinds of arenas:** `ofConfined` for one thread, `ofShared` for several, `ofAuto` managed by the garbage collector, and `global` forever.

**Where is this used?** In network libraries, databases and machine learning. In business applications, you use it only indirectly.

</details>

## Likely follow-ups

- **What happens if direct buffers use too much memory?** `OutOfMemoryError: Direct buffer memory`. The limit is `-XX:MaxDirectMemorySize`. It doesn't show up in the heap.
- **What does `flip()` do exactly?** It sets the limit to the current position and the position to 0.

## Common trap

Forgetting `flip()` between writing and reading. You then read the empty rest of the buffer.

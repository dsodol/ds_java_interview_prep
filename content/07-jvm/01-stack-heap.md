---
id: stack-heap
title: What is the difference between the stack and the heap?
level: easy
java: all versions
---

## Short answer

Each thread has its own stack. It holds method calls with their local variables and is cleaned up when a method returns. The heap is shared by all threads and holds the objects, which the garbage collector removes later.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class StackHeap {
    static class Counter { int value; }

    static void work(int n, Counter c) {     // n and the reference c are on the stack
        n++;                                  // changes only this method's copy
        c.value++;                            // changes the one object on the heap
    }

    public static void main(String[] args) {
        int n = 1;
        Counter c = new Counter();
        work(n, c);
        System.out.println(n + " " + c.value);
    }
}
```

```output
1 1
```

| | Stack | Heap |
|---|---|---|
| Holds | Calls, local variables, references | Objects and arrays |
| Who can see it | One thread | All threads |
| Cleaned up | When the method returns | By the garbage collector |
| When it's full | `StackOverflowError` | `OutOfMemoryError` |
| Size | `-Xss`, about 1 MB per thread by default | `-Xmx` |

**Other memory areas:** metaspace holds information about classes, and the code cache holds compiled machine code. So a JVM process always uses more memory than its `-Xmx`.

</details>

## Likely follow-ups

- **Where do instance fields live?** In the object, so on the heap, even if they're primitives. Only local primitives are on the stack.
- **Where are static fields?** On the heap too, as part of the object that represents the class.
- **Are objects always created on the heap?** In principle, yes. The JIT compiler can avoid the allocation if an object never leaves a method.

## Common trap

"Primitives are on the stack, objects on the heap." It depends on where the variable is declared. An `int` field is on the heap with its object.

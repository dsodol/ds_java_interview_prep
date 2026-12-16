---
id: stack-queue-exercises
title: Check brackets, and build a stack with a minimum and a queue from two stacks
level: medium
java: all versions
---

## Short answer

For brackets, push each opening one and compare it when a closing one comes. For a stack that always knows its minimum, store the smallest value so far with each element. A queue from two stacks uses one for adding and one for removing.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class StackQueueExercises {
    static boolean balanced(String s) {
        Deque<Character> open = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            switch (c) {
                case '(' -> open.push(')');
                case '[' -> open.push(']');
                case '{' -> open.push('}');
                case ')', ']', '}' -> { if (open.isEmpty() || open.pop() != c) return false; }
                default -> {}
            }
        }
        return open.isEmpty();
    }

    static class MinStack {
        private record Entry(int value, int min) {}
        private final Deque<Entry> stack = new ArrayDeque<>();
        void push(int x) { stack.push(new Entry(x, stack.isEmpty() ? x : Math.min(x, min()))); }
        int pop() { return stack.pop().value(); }
        int min() { return stack.element().min(); }
    }
    static class TwoStackQueue {
        private final Deque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();
        void add(int x) { in.push(x); }
        int remove() { if (out.isEmpty()) while (!in.isEmpty()) out.push(in.pop()); return out.pop(); }
    }
    static Deque<Integer> sort(Deque<Integer> stack) {            // with only one more stack
        Deque<Integer> sorted = new ArrayDeque<>();
        while (!stack.isEmpty()) {
            int x = stack.pop();
            while (!sorted.isEmpty() && sorted.peek() < x) stack.push(sorted.pop());
            sorted.push(x);
        }
        return sorted;
    }

    public static void main(String[] args) {
        System.out.println(balanced("{[a+b]*(c)}") + " " + balanced("(]") + " " + balanced("(("));
        MinStack m = new MinStack(); m.push(3); m.push(1); m.push(2);
        System.out.print(m.min() + " "); m.pop(); m.pop(); System.out.println(m.min());
        TwoStackQueue q = new TwoStackQueue(); q.add(1); q.add(2);
        System.out.print(q.remove()); q.add(3); System.out.println(" " + q.remove() + " " + q.remove());
        System.out.println(sort(new ArrayDeque<>(List.of(3, 1, 2))));
    }
}
```

```output
true false false
1 3
1 2 3
[1, 2, 3]
```

| Task | Time per operation |
|---|---|
| Stack with a minimum | O(1) |
| Queue from two stacks | O(1) on average: each element moves only once |

**Recognize a stack** by "the last one opened is closed first": brackets, undo, calculating expressions, depth-first search.

**A monotonic stack** finds the next larger element for all positions in O(n): as long as the new value is larger than the top one, it's the answer for that one.

</details>

## Likely follow-ups

- **How do you find the maximum in a sliding window?** With an `ArrayDeque` in which values only fall. O(n).
- **How would you build a stack from an array?** One array and the position of the top. When it's full, double the array.

## Common trap

Forgetting the final check `open.isEmpty()`. `((` would then be valid.

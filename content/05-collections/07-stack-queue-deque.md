---
id: stack-queue-deque
title: Which class do you use for a stack or a queue?
level: easy
java: 6 and later
---

## Short answer

`ArrayDeque` for both. The old `Stack` class extends `Vector`, locks on every call and lets you insert in the middle. For a queue shared between threads, use a `BlockingQueue`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;

public class StackQueueDeque {
    static boolean balanced(String text) {
        Map<Character, Character> pairs = Map.of(')', '(', ']', '[', '}', '{');
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : text.toCharArray()) {
            if (pairs.containsValue(c)) stack.push(c);
            else if (pairs.containsKey(c) && (stack.isEmpty() || !stack.pop().equals(pairs.get(c)))) return false;
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        System.out.println(balanced("{[()]}"));
        System.out.println(balanced("(]"));

        Deque<String> queue = new ArrayDeque<>();
        queue.offer("first");
        queue.offer("second");
        System.out.println(queue.poll() + " " + queue.poll() + " " + queue.poll());
    }
}
```

```output
true
false
first second null
```

Checking brackets like this is a common warm-up exercise.

**The two sets of queue methods:** `add`, `remove` and `element` throw if they can't do their job. `offer`, `poll` and `peek` return `false` or `null`.

`ArrayDeque` is a circular array, so both ends are O(1) and no nodes are created. It doesn't allow `null`, because `poll` uses `null` to mean "empty".

</details>

## Likely follow-ups

- **Which end does `push` use?** The front. So iterating over the deque goes from the newest element to the oldest. `Stack` iterates the other way around.
- **What's the difference between `ArrayBlockingQueue` and `LinkedBlockingQueue`?** The first always has a fixed size. The second has no practical limit unless you give it one, so a slow consumer can fill up the memory.

## Common trap

Using `Stack` in a coding interview. It works, but `Deque<Integer> stack = new ArrayDeque<>()` shows you know the library.

---
id: increment
title: What is the value of i after i = i++?
level: medium
java: all versions
---

## Short answer

`i` doesn't change. `i++` gives back the old value and then increments `i`, but the assignment happens last and writes the old value back over it.

<details>
<summary><strong>Deep dive</strong></summary>

For `i = i++` with `i` at 5:

1. The old value, 5, is saved as the result of the expression.
2. `i` becomes 6.
3. The saved 5 is assigned to `i`.

```java
public class Increment {
    public static void main(String[] args) {
        int i = 5;
        i = i++;
        System.out.println(i);

        int j = 5;
        j = ++j;
        System.out.println(j);

        int k = 1;
        k = k++ + ++k;
        System.out.println(k);

        int[] a = {0, 0, 0};
        int n = 0;
        a[n] = n = 2;
        System.out.println(a[0] + " " + a[2]);
    }
}
```

```output
5
6
4
2 0
```

- `k++ + ++k` is `1 + 3`. The first part returns 1 and leaves `k` at 2, then the second makes it 3 and returns 3.
- In `a[n] = n = 2`, the left side `a[n]` is worked out first, while `n` is still 0. So `a[0]` is the element that changes.

Java evaluates operands from left to right, and this is guaranteed by the language specification. In C, `i = i++` is undefined behavior, so don't carry over answers from there.

</details>

## Likely follow-ups

- **Is `i++` atomic?** No. It reads, adds and writes as separate steps, so two threads can lose an update. Use `AtomicInteger` or a lock.
- **Is `++i` faster than `i++` in a loop?** No. When the result isn't used, they compile to the same bytecode.

## Common trap

Answering 6 because "`i++` adds one". It does, but the result is then overwritten.

---
id: scenario-high-cpu
title: A Java process uses 100% CPU. What do you do?
level: medium
java: any
---

## Short answer

Find the threads that use the CPU, and see what code they're running. On Linux, `top -H` shows the threads, and a thread dump shows their stacks. A Flight Recorder profile gives the whole picture. Typical causes are endless loops, constant garbage collection and expensive regular expressions.

<details>
<summary><strong>Deep dive</strong></summary>

**By hand, on any Linux server**

1. `top -H -p <pid>` shows the threads by CPU use. Write down the ID of the top one, for example 12345.
2. Convert it to hexadecimal: `printf '%x\n' 12345` gives `3039`.
3. `jcmd <pid> Thread.print` and look for `nid=0x3039`. Newer versions show the decimal number.
4. Repeat this after a few seconds. If it's the same place again, you've found it.

**Easier, with a profile:** `jcmd <pid> JFR.start duration=60s filename=/tmp/cpu.jfr`, then open it in JDK Mission Control.

| What you find | Meaning |
|---|---|
| Threads named `GC Thread` or `G1` | The heap is nearly full. Look at memory, not at the code |
| `C2 CompilerThread` | The JIT compiler, normal after a start |
| `java.util.regex.Pattern` | A regular expression that tries endless combinations |
| Your own loop | A condition that's never met |
| `HashMap.get` in many threads | A map used by several threads without protection |

**Regular expressions are an underrated cause:**

```java
import java.util.regex.Pattern;

public class ScenarioHighCpu {
    public static void main(String[] args) {
        String input = "a".repeat(5_000) + "!";
        Pattern risky = Pattern.compile("(a+)+b");        // nested repetition: can explode
        Pattern safe = Pattern.compile("a+b");            // means the same
        System.out.println(safe.matcher(input).matches());
        System.out.println(risky.pattern().length() > safe.pattern().length());
    }
}
```

```output
false
true
```

If users can choose the input, such an expression lets a single request block a CPU core. Avoid nested repetition, and limit the length of the input.

</details>

## Likely follow-ups

- **Is high CPU use always a problem?** No. If the work gets done and response times are good, you're using what you pay for.
- **What if the CPU is low but everything is slow?** Then the threads are waiting: for locks, connections or other services. Look at thread dumps.

## Common trap

Restarting right away. It helps for now, but you've lost the chance to find the cause.

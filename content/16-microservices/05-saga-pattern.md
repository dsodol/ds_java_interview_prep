---
id: saga-pattern
title: How do you handle a transaction across several services?
level: hard
java: any
---

## Short answer

With a saga: a series of local transactions. If one fails, *compensating transactions* undo the earlier steps in business terms, such as a refund. With choreography, services react to each other's events. With orchestration, one component controls the steps.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class SagaPattern {
    record Step(String name, Runnable action, Runnable undo) {}

    static boolean run(List<Step> steps) {
        Deque<Step> done = new ArrayDeque<>();
        for (Step step : steps) {
            try {
                step.action().run();
                System.out.println("ok   " + step.name());
                done.push(step);
            } catch (RuntimeException e) {
                System.out.println("FAIL " + step.name() + ": " + e.getMessage());
                while (!done.isEmpty()) { Step s = done.pop(); s.undo().run(); System.out.println("undo " + s.name()); }
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        boolean finished = run(List.of(
                new Step("reserve stock", () -> {}, () -> {}),
                new Step("charge card", () -> {}, () -> {}),
                new Step("book shipping", () -> { throw new IllegalStateException("no truck"); }, () -> {})));
        System.out.println(finished ? "order confirmed" : "order canceled");
    }
}
```

```output
ok   reserve stock
ok   charge card
FAIL book shipping: no truck
undo charge card
undo reserve stock
order canceled
```

A real orchestrator also stores after each step how far it got, so it can continue after a crash.

| | Choreography | Orchestration |
|---|---|---|
| Control | None, each reacts to events | A central component |
| Good for | Two to four simple steps | Longer processes |
| Disadvantage | Nobody sees the whole process | One more component that knows everyone |
| Tools | Kafka | Temporal, Camunda, or your own code with a table |

**Why not one transaction over all (two-phase commit)?** A coordinator asks everyone "can you?", and then says "do it!". While waiting, all of them hold their locks. If the coordinator fails, everything stops. And many systems, such as Kafka or HTTP services, can't take part in it.

**What a saga doesn't give you is isolation.** Others can see the states in between. So show them openly: the order is `PENDING`, not `CONFIRMED`.

**Put steps that can't be undone last,** such as sending an email. You can't call it back, only send another.

</details>

## Likely follow-ups

- **What if the compensation fails?** It must be repeatable. Try again until it works, and after many attempts inform a person.
- **What must each step be?** Idempotent, because messages can arrive twice.

## Common trap

Calling it a rollback. The money was really charged. A refund is a new booking that the customer can see.

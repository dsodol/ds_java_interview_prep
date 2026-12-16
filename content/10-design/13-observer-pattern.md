---
id: observer-pattern
title: How do you implement the observer pattern in Java?
level: medium
java: all versions
---

## Short answer

An object keeps a list of listeners and informs them when something happens, without knowing who they are. In Java, a list of functional interfaces is enough. The old `Observer` and `Observable` classes are deprecated. In Spring, use application events.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.Consumer;

public class ObserverPattern {
    static class Shop {
        private final List<Consumer<String>> listeners = new CopyOnWriteArrayList<>();

        Runnable onOrder(Consumer<String> listener) {
            listeners.add(listener);
            return () -> listeners.remove(listener);             // a way to unsubscribe
        }
        void order(String item) {
            System.out.println("ordered " + item);
            for (Consumer<String> l : listeners) {
                try { l.accept(item); } catch (RuntimeException e) { System.out.println("  a listener failed: " + e.getMessage()); }
            }
        }
    }

    public static void main(String[] args) {
        Shop shop = new Shop();
        Runnable stopMail = shop.onOrder(item -> System.out.println("  mail about " + item));
        shop.onOrder(item -> { throw new IllegalStateException("stats offline"); });
        shop.order("tea");
        stopMail.run();
        shop.order("milk");
    }
}
```

```output
ordered tea
  mail about tea
  a listener failed: stats offline
ordered milk
  a listener failed: stats offline
```

**Three details that matter**

1. **Unsubscribing.** If nobody removes listeners, they stay in memory. This is a classic leak.
2. **Errors.** One listener that fails shouldn't stop the others or the order itself.
3. **Changes during the loop.** A listener may remove itself. `CopyOnWriteArrayList` allows that.

**Between applications,** the same idea is called *publish/subscribe*, with a message broker in the middle.

</details>

## Likely follow-ups

- **What's the difference from publish/subscribe?** With an observer, the sender holds the list of receivers. With publish/subscribe, they don't know each other at all.
- **What's the danger of many events?** Nobody can see any more what happens after an action. Use them for side effects, not for the main steps.

## Common trap

Doing slow work in a listener. It runs on the thread of the sender, who waits for it.

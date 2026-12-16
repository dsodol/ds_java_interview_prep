---
id: reference-types
title: What are soft, weak and phantom references?
level: hard
java: all versions
---

## Short answer

They refer to an object without fully keeping it alive. A weakly referenced object is removed at the next collection. A softly referenced one stays until memory gets low. A phantom reference tells you that an object is gone, so you can clean up after it.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.lang.ref.WeakReference;
import java.util.Map;
import java.util.WeakHashMap;

public class ReferenceTypes {
    static void collectUntil(java.util.function.BooleanSupplier done) throws InterruptedException {
        for (int i = 0; i < 50 && !done.getAsBoolean(); i++) { System.gc(); Thread.sleep(20); }
    }

    public static void main(String[] args) throws InterruptedException {
        Object strong = new Object();
        WeakReference<Object> weak = new WeakReference<>(strong);
        System.gc();
        System.out.println(weak.get() != null);
        System.out.println(strong != null);        // the last use of the strong reference

        strong = null;
        collectUntil(() -> weak.get() == null);
        System.out.println(weak.get());

        Map<Object, String> notes = new WeakHashMap<>();
        Object key = new Object();
        notes.put(key, "extra data");
        System.out.println(notes.size());
        key = null;
        collectUntil(notes::isEmpty);
        System.out.println(notes.size());
    }
}
```

```output
true
true
null
1
0
```

| Type | Removed | Used for |
|---|---|---|
| Strong (normal) | Never, while it can be reached | Everything |
| Soft | When memory gets low | Simple caches, though a real cache is better |
| Weak | At the next collection | Extra data about objects you don't own: `WeakHashMap`, `ThreadLocal` |
| Phantom | `get()` always returns `null` | Cleaning up, used by `Cleaner` |

**Why soft references make poor caches:** they fill the heap before anything is removed, and then much is removed at once. You can't control size or age. Use Caffeine with a limit.

</details>

## Likely follow-ups

- **How can a `WeakHashMap` still leak?** If a value refers to its own key. The map holds the value strongly, the value holds the key, so it's never removed.
- **Why do string literals work badly as `WeakHashMap` keys?** The string pool keeps them alive, so the entries stay.

## Common trap

Calling `weak.get()` twice, as in `if (ref.get() != null) ref.get().run()`. The object can disappear between the two calls. Store the result in a variable first.

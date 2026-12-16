---
id: mutable-map-key
title: What happens if you change an object that is used as a HashMap key?
level: medium
java: all versions
---

## Short answer

The map usually can't find it any more. The entry stays in the bucket chosen by the old hash code, while lookups go to the bucket for the new one. Use immutable keys, such as strings or records.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class MutableMapKey {
    public static void main(String[] args) {
        Map<List<Integer>, String> map = new HashMap<>();
        List<Integer> key = new ArrayList<>(List.of(1));
        map.put(key, "value");

        key.add(2);

        System.out.println(map.get(key));
        System.out.println(map.get(List.of(1)));
        System.out.println(map.size());
        System.out.println(map.keySet().iterator().next() == key);
    }
}
```

```output
null
null
1
true
```

- Looking up the changed key goes to a different hash, so it isn't found.
- Looking up the original content reaches the right place, but `equals()` fails, because the key is different now.
- The entry is still in the map. You can't look it up or remove it by key, so it's a small memory leak.

**What makes a good key:** it's immutable, has consistent `equals` and `hashCode`, and the hash is quick to calculate. Strings, `Integer`, enums, `UUID` and records of such types all fit.

</details>

## Likely follow-ups

- **Does it matter for a field that `equals` and `hashCode` don't use?** No. Only the fields they use must stay the same.
- **Is a JPA entity a good key?** It's risky. If `hashCode` uses the generated ID, it changes when the entity is saved.

## Common trap

Saying that it throws an exception. Nothing warns you, and that's what makes this bug hard to find.

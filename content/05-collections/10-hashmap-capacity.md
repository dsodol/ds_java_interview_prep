---
id: hashmap-capacity
title: What happens when a HashMap grows, and should you set its initial capacity?
level: medium
java: all versions
---

## Short answer

When the number of entries passes capacity × load factor, the array doubles and every entry is placed again. If you know you'll add many entries, size the map up front with `HashMap.newHashMap(n)` to avoid repeated growing.

<details>
<summary><strong>Deep dive</strong></summary>

Loading 1 million entries into a default map makes it grow 17 times, from 16 buckets to about 2 million. Each time, all entries so far are moved.

**The classic mistake** is `new HashMap<>(100)` for 100 entries. The number is the *capacity*, not the number of entries:

```java
import java.util.HashMap;
import java.util.Map;

public class HashMapCapacity {
    static int tableSize(int requested) {              // what the constructor does
        return requested <= 1 ? 1 : Integer.highestOneBit(requested - 1) << 1;
    }

    public static void main(String[] args) {
        int table = tableSize(100);
        System.out.println(table + " buckets, grows after " + (int) (table * 0.75) + " entries");

        int enough = tableSize((int) Math.ceil(100 / 0.75));
        System.out.println(enough + " buckets, grows after " + (int) (enough * 0.75) + " entries");

        Map<String, Integer> map = HashMap.newHashMap(100);   // Java 19 and later does this for you
        System.out.println(map.size());
    }
}
```

```output
128 buckets, grows after 96 entries
256 buckets, grows after 192 entries
0
```

**Load factor:** 0.75 is a good balance. A lower one wastes memory. A higher one means more collisions and slower lookups. There's rarely a reason to change it.

</details>

## Likely follow-ups

- **Does a `HashMap` shrink when you remove entries?** No. The array stays as large as it was. To free the memory, copy the remaining entries into a new map.
- **Are the hash codes calculated again?** No. Each entry stores its hash. Because the size doubles, an entry either stays in its bucket or moves up by exactly the old capacity.

## Common trap

Saying that setting the capacity is always worth it. For a map with 20 entries, nobody will notice.

---
id: hashmap-collisions
title: Is HashMap.get() always O(1)?
level: hard
java: 8 and later
---

## Short answer

On average, yes. If many keys share a bucket, it has to search that bucket. Since Java 8 a crowded bucket becomes a red-black tree, so the worst case is O(log n) for keys that implement `Comparable`, instead of O(n).

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.HashMap;
import java.util.Map;

public class HashMapCollisions {
    static int comparisons;

    record BadKey(int id) implements Comparable<BadKey> {
        @Override public int hashCode() { return 1; }       // everything in one bucket
        @Override public int compareTo(BadKey o) { comparisons++; return Integer.compare(id, o.id); }
    }

    public static void main(String[] args) {
        Map<BadKey, Integer> map = new HashMap<>();
        for (int i = 0; i < 10_000; i++) map.put(new BadKey(i), i);

        comparisons = 0;
        System.out.println(map.get(new BadKey(7_777)));
        System.out.println(comparisons < 50);
    }
}
```

```output
7777
true
```

Even with 10,000 keys in one bucket, the lookup takes only a few comparisons.

**When a bucket becomes a tree:** when it gets more than 8 entries *and* the map has at least 64 buckets. In a smaller map, the array grows instead, which usually splits the bucket up anyway. When a bucket shrinks to 6 or fewer during a resize, it goes back to a list.

**Why 8?** With a good hash function, the chance of a bucket reaching 8 entries is below 1 in 10 million. Trees are a safety net, not the normal case.

**Why `Comparable` matters:** the tree is ordered by hash code. If the hashes are equal, it uses `compareTo`. Without that, a lookup may have to search both sides of the tree, and you're back to O(n).

</details>

## Likely follow-ups

- **What attack does this prevent?** Someone could send thousands of request parameters whose names have the same hash code. With lists, this made a server spend all its CPU time on lookups.
- **What makes a good `hashCode`?** It's fast, uses all the fields that `equals` uses, and spreads the values widely.

## Common trap

"O(1), because it's a hash map." Adding "on average, and here's the worst case" is what separates a good answer from a basic one.

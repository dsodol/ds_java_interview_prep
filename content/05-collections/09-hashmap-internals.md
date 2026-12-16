---
id: hashmap-internals
title: How does HashMap work internally?
level: medium
java: 8 and later
---

## Short answer

It's an array of buckets. The key's hash code decides the bucket, and `equals()` finds the right entry in it. Entries in the same bucket form a linked list, or a tree if there are many. When the map is 75% full, the array doubles.

<details>
<summary><strong>Deep dive</strong></summary>

What `put(key, value)` does:

1. Take `key.hashCode()` and mix its high bits into the low ones: `h ^ (h >>> 16)`.
2. Find the bucket with `(n - 1) & hash`. This works as a fast modulo, because the array size `n` is always a power of two.
3. If the bucket is empty, store the entry there.
4. Otherwise compare with the entries in it: first the hash, then `equals()`. Replace the value if the key matches, and add an entry at the end if not.
5. If the bucket now holds more than 8 entries, turn it into a red-black tree, or grow the array if it has fewer than 64 buckets.
6. If the map now has more entries than capacity × load factor, double the array.

```java
public class HashMapInternals {
    static int bucket(Object key, int buckets) {
        int h = key.hashCode();
        return (buckets - 1) & (h ^ (h >>> 16));
    }

    public static void main(String[] args) {
        System.out.println("Aa".hashCode() + " " + "BB".hashCode());
        System.out.println(bucket("Aa", 16) == bucket("BB", 16));
        System.out.println(bucket(1, 16) + " " + bucket(17, 16));
        System.out.println(bucket(1, 32) + " " + bucket(17, 32));
    }
}
```

```output
2112 2112
true
1 1
1 17
```

The last two lines show what growing does: with twice as many buckets, keys that shared one are split up.

**Defaults:** 16 buckets and a load factor of 0.75. The array is created on the first `put`.

</details>

## Likely follow-ups

- **Why mix in the high bits?** A small array uses only the lowest bits of the hash. Without mixing, keys that differ only in the high bits would all collide.
- **Where does a `null` key go?** Into bucket 0. Its hash is defined as 0.
- **Why isn't `HashMap` thread-safe?** Two threads can write to the same bucket and lose an entry. Before Java 8, growing at the same time could even create an endless loop.

## Common trap

Stopping at "it uses the hash code". The follow-up is always about collisions, so mention `equals()` and the buckets right away.

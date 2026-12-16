---
id: lru-cache-exercise
title: Build an LRU cache and a simple hash map
level: medium
java: all versions
---

## Short answer

An LRU cache removes what hasn't been used for longest. It needs a map for finding and a doubly linked list for the order, so everything is O(1). In Java, a `LinkedHashMap` with access order does it in a few lines. Interviewers often want to see the version by hand.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class LruCacheExercise {
    static class Lru<K, V> {
        private class Node { K key; V value; Node before, after; }
        private final Map<K, Node> map = new HashMap<>();
        private final Node head = new Node(), tail = new Node();            // two fixed ends save special cases
        private final int capacity;
        Lru(int capacity) { this.capacity = capacity; head.after = tail; tail.before = head; }

        V get(K key) {
            Node n = map.get(key);
            if (n == null) return null;
            unlink(n); toFront(n);
            return n.value;
        }
        void put(K key, V value) {
            Node n = map.get(key);
            if (n != null) unlink(n);
            else {
                if (map.size() == capacity) { map.remove(tail.before.key); unlink(tail.before); }
                n = new Node(); n.key = key; map.put(key, n);
            }
            n.value = value;
            toFront(n);
        }
        private void unlink(Node n)  { n.before.after = n.after; n.after.before = n.before; }
        private void toFront(Node n) { n.after = head.after; n.before = head; head.after.before = n; head.after = n; }
    }
    static class SimpleMap<K, V> {                                          // buckets with linked entries
        private static class Entry<K, V> { final K key; V value; Entry<K, V> next; Entry(K k, V v, Entry<K, V> n) { key = k; value = v; next = n; } }
        @SuppressWarnings("unchecked") private final Entry<K, V>[] buckets = new Entry[16];
        private int index(K key) { int h = Objects.hashCode(key); return (h ^ h >>> 16) & buckets.length - 1; }
        V get(K key) { for (Entry<K, V> e = buckets[index(key)]; e != null; e = e.next) if (Objects.equals(e.key, key)) return e.value; return null; }
        void put(K key, V value) {
            int i = index(key);
            for (Entry<K, V> e = buckets[i]; e != null; e = e.next) if (Objects.equals(e.key, key)) { e.value = value; return; }
            buckets[i] = new Entry<>(key, value, buckets[i]);
        }
    }

    public static void main(String[] args) {
        Lru<String, Integer> cache = new Lru<>(2);
        cache.put("a", 1); cache.put("b", 2); cache.get("a"); cache.put("c", 3);       // b is the oldest
        System.out.println(cache.get("a") + " " + cache.get("b") + " " + cache.get("c"));

        Map<String, Integer> short_ = new LinkedHashMap<>(16, 0.75f, true) {
            @Override protected boolean removeEldestEntry(Map.Entry<String, Integer> oldest) { return size() > 2; }
        };
        short_.put("a", 1); short_.put("b", 2); short_.get("a"); short_.put("c", 3);
        System.out.println(short_.keySet());

        SimpleMap<String, Integer> map = new SimpleMap<>();
        map.put("Aa", 1); map.put("BB", 2); map.put("Aa", 3);                          // Aa and BB have the same hash
        System.out.println(map.get("Aa") + " " + map.get("BB") + " " + map.get("x"));
    }
}
```

```output
1 null 3
[a, c]
3 2 null
```

**Why doubly linked?** To remove a node from the middle in O(1), you need its predecessor.

**Why is the key in the node?** If the last node is removed, you also have to delete it from the map.

**What's missing from the simple map:** growing when it's full (`HashMap` doubles at 75%), removing, and iterating.

**For real use,** take Caffeine. It's thread-safe, has lifetimes, and also takes into account how often something is used.

</details>

## Likely follow-ups

- **How do you make it thread-safe?** With one lock around both methods. A `ReadWriteLock` doesn't help, because `get` changes the order too.
- **How would an LFU cache work?** It counts uses, and has a list for each count.

## Common trap

Forgetting to update the order when *reading*. Then it's a FIFO, not an LRU.

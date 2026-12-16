---
id: choosing-collection
title: How do you choose between a List, a Set, a Queue and a Map?
level: easy
java: all versions
---

## Short answer

A `List` keeps order and allows duplicates. A `Set` holds each element once. A `Queue` or `Deque` hands out elements in processing order. A `Map` finds a value by its key. Start with `ArrayList`, `HashSet`, `ArrayDeque` and `HashMap`.

<details>
<summary><strong>Deep dive</strong></summary>

| Need | Use | Typical cost |
|---|---|---|
| Ordered items, access by position | `ArrayList` | get O(1), add at end O(1) on average |
| No duplicates, fast `contains` | `HashSet` | O(1) on average |
| Look up by key | `HashMap` | O(1) on average |
| Sorted keys or range queries | `TreeMap`, `TreeSet` | O(log n) |
| Keep insertion order | `LinkedHashMap`, `LinkedHashSet` | O(1) on average |
| Stack or queue | `ArrayDeque` | O(1) at both ends |
| Always take the smallest next | `PriorityQueue` | add and poll O(log n) |
| Keys are enum constants | `EnumMap`, `EnumSet` | O(1), very compact |
| Shared between threads | `ConcurrentHashMap`, `BlockingQueue` | Depends on the type |

A common mistake is calling `list.contains(x)` inside a loop. Each call walks the whole list, so the total is O(n²). Copy the list to a `HashSet` first, and it becomes O(n).

`Map` isn't a `Collection`, but you can look at it as one with `keySet()`, `values()` or `entrySet()`. These are views: removing from them removes from the map.

</details>

## Likely follow-ups

- **Should a variable be declared as `ArrayList` or `List`?** `List`. The code then depends only on what it needs, and the implementation can change.
- **What does O(1) "on average" mean for `ArrayList.add`?** Most calls just write to the array. Once in a while the array is full and gets copied to one about 1.5 times as large.

## Common trap

Answering only with definitions. Name a situation and say which operation has to be fast. That's the real question.

---
id: arraylist-linkedlist
title: When is LinkedList better than ArrayList?
level: easy
java: all versions
---

## Short answer

Almost never. `ArrayList` gives instant access by index, uses less memory and works better with the CPU cache. If you need to add and remove at both ends, `ArrayDeque` beats `LinkedList` as well.

<details>
<summary><strong>Deep dive</strong></summary>

| | `ArrayList` | `LinkedList` |
|---|---|---|
| `get(i)` | O(1) | O(n), has to walk there |
| Add at the end | O(1) on average | O(1) |
| Add or remove at the front | O(n), shifts the rest | O(1) |
| Add in the middle by index | O(n), shifts the rest | O(n), has to walk there |
| Memory per element | One reference | A node with three references |

On paper, inserting in the middle looks like a draw. In practice `ArrayList` usually wins, because shifting is one fast memory copy. Walking a linked list jumps around in memory, and each jump may have to wait for main memory.

`LinkedList` has one real advantage: while iterating, `iterator.remove()` and `listIterator.add()` are O(1). With `ArrayList`, use `removeIf`, which does all removals in a single pass.

</details>

## Likely follow-ups

- **How does `ArrayList` grow?** When the array is full, it allocates one about 50% larger and copies the elements. If you know the size, pass it to the constructor.
- **Is `for (int i...) list.get(i)` fine?** For `ArrayList`, yes. For `LinkedList` it's O(n²). A for-each loop is good for both.

## Common trap

"`LinkedList` is faster for insertions." Only if you're already at the position. Finding it takes O(n).

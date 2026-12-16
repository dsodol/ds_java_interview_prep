---
id: priority-queue
title: How does PriorityQueue work, and how would you find the 10 largest of a million numbers?
level: medium
java: all versions
---

## Short answer

It's a binary heap in an array. The smallest element is always first, and adding or removing costs O(log n). For the 10 largest, keep a queue of size 10 and drop the smallest whenever it has 11. That's O(n log 10) time and almost no memory.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.List;
import java.util.PriorityQueue;
import java.util.stream.IntStream;

public class PriorityQueueDemo {
    static List<Integer> largest(int k, IntStream numbers) {
        PriorityQueue<Integer> smallestFirst = new PriorityQueue<>();
        numbers.forEach(n -> {
            smallestFirst.offer(n);
            if (smallestFirst.size() > k) smallestFirst.poll();
        });
        return smallestFirst.stream().sorted().toList();
    }

    public static void main(String[] args) {
        System.out.println(largest(3, IntStream.of(5, 1, 9, 7, 3, 8)));

        PriorityQueue<Integer> queue = new PriorityQueue<>(List.of(4, 1, 3, 2));
        StringBuilder out = new StringBuilder();
        while (!queue.isEmpty()) out.append(queue.poll()).append(' ');
        System.out.println(out);
    }
}
```

```output
[7, 8, 9]
1 2 3 4 
```

It feels backwards that a queue with the *smallest* first finds the largest. The head is the weakest of the current top 10, so it's the one to throw out.

| Operation | Cost |
|---|---|
| `peek` | O(1) |
| `offer`, `poll` | O(log n) |
| `contains`, `remove(object)` | O(n) |

Pass a comparator for another order, such as `new PriorityQueue<>(Comparator.reverseOrder())`.

</details>

## Likely follow-ups

- **Where else is it used?** Task schedulers, Dijkstra's shortest path, and merging several sorted lists.
- **Is it thread-safe?** No. Use `PriorityBlockingQueue`.
- **What happens if you change an element's priority while it's in the queue?** The order breaks without any warning. Remove it, change it and add it again.

## Common trap

Printing the queue or looping over it and expecting sorted output. Only `poll` returns elements in order.

---
id: fork-join
title: How does the fork/join framework work?
level: hard
java: 7 and later
---

## Short answer

It splits a large task into smaller ones, works on them in parallel and joins the results. Each thread has its own queue. When it runs out of work, it *steals* from another thread's queue, so all cores stay busy.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.concurrent.ForkJoinPool;
import java.util.concurrent.RecursiveTask;
import java.util.stream.LongStream;

public class ForkJoin {
    static class Sum extends RecursiveTask<Long> {
        private static final int SMALL = 10_000;
        private final long[] data;
        private final int from, to;
        Sum(long[] data, int from, int to) { this.data = data; this.from = from; this.to = to; }

        @Override protected Long compute() {
            if (to - from <= SMALL) {
                long sum = 0;
                for (int i = from; i < to; i++) sum += data[i];
                return sum;
            }
            int middle = (from + to) >>> 1;
            Sum left = new Sum(data, from, middle), right = new Sum(data, middle, to);
            left.fork();                          // someone else may do this
            long rightResult = right.compute();   // this thread does the other half
            return left.join() + rightResult;
        }
    }

    public static void main(String[] args) {
        long[] data = LongStream.rangeClosed(1, 1_000_000).toArray();
        System.out.println(ForkJoinPool.commonPool().invoke(new Sum(data, 0, data.length)));
    }
}
```

```output
500000500000
```

**Why `fork` one half and `compute` the other?** The current thread keeps working. If you fork both and then join both, it mostly waits.

**Work stealing:** a thread takes its own newest task from one end of its queue. Thieves take the oldest from the other end. That's usually the largest piece, so they don't have to come back soon.

**Where you use it without noticing:** parallel streams, `CompletableFuture` without an executor, `Arrays.parallelSort`, and the scheduler for virtual threads.

</details>

## Likely follow-ups

- **How small should the pieces be?** Large enough that splitting doesn't cost more than the work. Thousands of simple operations are a good start.
- **What must tasks not do?** Wait for I/O or locks. That takes a thread out of a small pool.

## Common trap

Writing your own `RecursiveTask` for a simple sum. `LongStream.of(data).parallel().sum()` does the same.

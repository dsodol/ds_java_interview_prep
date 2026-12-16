---
id: producer-consumer
title: How do you implement a producer and consumer in Java?
level: medium
java: 5 and later
---

## Short answer

With a `BlockingQueue`. Producers call `put`, which waits when the queue is full. Consumers call `take`, which waits when it's empty. Always limit the size, so fast producers can't fill up the memory.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.atomic.AtomicInteger;

public class ProducerConsumer {
    static final int STOP = -1;

    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(10);
        AtomicInteger sum = new AtomicInteger();

        Runnable consumer = () -> {
            try {
                for (int n = queue.take(); n != STOP; n = queue.take()) sum.addAndGet(n);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        };
        Thread c1 = new Thread(consumer), c2 = new Thread(consumer);
        c1.start(); c2.start();

        for (int i = 1; i <= 1000; i++) queue.put(i);
        queue.put(STOP);                  // one for each consumer
        queue.put(STOP);
        c1.join(); c2.join();
        System.out.println(sum.get());
    }
}
```

```output
500500
```

**How do consumers know when to stop?** The special value used here is called a *poison pill*. Since all real items are ahead of it in the queue, nothing is lost. Interrupting the consumers is the alternative.

**The limit does more than save memory.** When consumers can't keep up, `put` blocks and slows the producers down. This is called *backpressure*. Without it, the queue grows until the JVM runs out of memory.

| Method | If it can't go on |
|---|---|
| `put`, `take` | Waits |
| `offer(x, time)`, `poll(time)` | Waits up to a limit |
| `offer(x)`, `poll()` | Returns `false` or `null` at once |

</details>

## Likely follow-ups

- **When would you use Kafka or RabbitMQ instead?** When producers and consumers are separate applications, or when messages must survive a restart.
- **What is a `SynchronousQueue`?** A queue without any capacity. Each `put` waits for a matching `take`.
- **Which other blocking queues are there?** `DelayQueue` releases an element only after its time has come, `PriorityBlockingQueue` the most important one first, and `SynchronousQueue` hands over directly without storing.

## Common trap

Using `LinkedBlockingQueue` without a size. Its default limit is `Integer.MAX_VALUE`, which is the same as no limit.

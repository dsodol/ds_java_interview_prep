---
id: scenario-external-service
title: You depend on an unreliable external service. How do you protect your application?
level: medium
java: any
---

## Short answer

Set short timeouts, retry only what can safely be repeated, wait longer between attempts with a random part, and stop calling after many failures with a circuit breaker. Decide what users see in the meantime: an older value, a reduced page, or an honest message.

<details>
<summary><strong>Deep dive</strong></summary>

**The layers, from inside to outside**

1. **Timeout:** no call without a limit.
2. **Retry:** for short problems. Two or three attempts at most.
3. **Circuit breaker:** after many errors, don't call for a while and fail at once.
4. **Bulkhead:** only so many calls at the same time.
5. **Fallback:** what happens if nothing works?

```java
import java.time.Duration;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Supplier;

public class ScenarioExternalService {
    static Duration waitBefore(int attempt) {
        long limit = Math.min(2_000, 100L << attempt);                            // 200, 400, 800 ... at most 2 s
        return Duration.ofMillis(ThreadLocalRandom.current().nextLong(limit));    // a random part of it
    }

    static <T> T retry(int attempts, Supplier<T> call, Supplier<T> fallback) throws InterruptedException {
        for (int attempt = 1; attempt <= attempts; attempt++) {
            try {
                return call.get();
            } catch (IllegalStateException temporary) {                           // only errors that may pass
                System.out.println("attempt " + attempt + " failed");
                if (attempt < attempts) Thread.sleep(waitBefore(attempt));
            }
        }
        return fallback.get();
    }

    public static void main(String[] args) throws InterruptedException {
        AtomicInteger calls = new AtomicInteger();
        System.out.println(retry(3, () -> {
            if (calls.incrementAndGet() < 3) throw new IllegalStateException("503");
            return "fresh rates";
        }, () -> "rates from yesterday"));
        System.out.println(retry(2, () -> { throw new IllegalStateException("503"); }, () -> "rates from yesterday"));
    }
}
```

```output
attempt 1 failed
attempt 2 failed
fresh rates
attempt 1 failed
attempt 2 failed
rates from yesterday
```

**Why the random part?** If 1,000 clients fail at the same moment and all wait exactly one second, they hit the service again together. Spread out, it can recover.

**Retries multiply.** If three services in a row each try three times, the last one gets up to 27 calls, just when it's struggling. Retry in one place only.

**What not to repeat:** errors such as 400 or 403, which won't get better, and payments without an idempotency key.

In a Spring project, use Resilience4j, or the `@Retryable` and `@ConcurrencyLimit` annotations that Spring Framework 7 includes.

</details>

## Likely follow-ups

- **What are the states of a circuit breaker?** *Closed*: calls go through. *Open*: they fail at once. *Half-open*: after a pause, a few test calls decide what comes next.
- **What if the call doesn't have to happen right away?** Put it in a queue and do it later. Then a failure is no longer urgent.
- **What is exponential backoff?** Wait longer before each new attempt, for example 1, 2, 4 and 8 seconds, plus a random part. The random part (*jitter*) prevents all clients from coming back at the same moment.

## Common trap

Adding retries everywhere, without timeouts. Every attempt then waits just as long, and you use up your own threads.

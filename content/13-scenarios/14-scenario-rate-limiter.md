---
id: scenario-rate-limiter
title: How would you build a rate limiter?
level: hard
java: any
---

## Short answer

The token bucket is a good choice: a bucket holds up to N tokens and is refilled at a steady rate. Each request takes one, and if it's empty, the answer is 429. It allows short bursts and needs only two numbers per client. With several servers, keep them in Redis.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.function.LongSupplier;

public class ScenarioRateLimiter {
    static class TokenBucket {
        private final double capacity, perNano;
        private final LongSupplier clock;                  // replaceable, so you can test it
        private double tokens;
        private long last;

        TokenBucket(int capacity, double perSecond, LongSupplier clock) {
            this.capacity = this.tokens = capacity;
            this.perNano = perSecond / 1_000_000_000.0;
            this.clock = clock;
            this.last = clock.getAsLong();
        }

        synchronized boolean tryAcquire() {
            long now = clock.getAsLong();
            tokens = Math.min(capacity, tokens + (now - last) * perNano);    // refill for the time that passed
            last = now;
            if (tokens < 1) return false;
            tokens -= 1;
            return true;
        }
    }

    public static void main(String[] args) {
        long[] time = {0};
        TokenBucket bucket = new TokenBucket(3, 1, () -> time[0]);
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < 5; i++) out.append(bucket.tryAcquire() ? "ok " : "429 ");
        time[0] += 2_000_000_000L;                                            // two seconds later
        for (int i = 0; i < 3; i++) out.append(bucket.tryAcquire() ? "ok " : "429 ");
        System.out.println(out.toString().trim());
    }
}
```

```output
ok ok ok 429 429 ok ok 429
```

No thread is needed to refill the bucket. The tokens are calculated when someone asks.

| Method | Advantage | Disadvantage |
|---|---|---|
| Fixed window: "100 per minute" | Very simple | 100 at the end of one minute and 100 at the start of the next are 200 within seconds |
| Sliding window | Exact | Must remember the time of each request |
| Token bucket | Allows bursts, little memory | Two settings to explain |
| Leaky bucket | A very even flow | Bursts have to wait |

**Questions to ask before you design it:** per user, per IP address or per key? What happens above the limit? How exact must it be? How many servers?

**With several servers,** reading and writing must be one atomic step, for example a Lua script in Redis. Or give each server its share of the limit, which is less exact but needs no network call.

</details>

## Likely follow-ups

- **What should the answer contain?** Status 429 and a `Retry-After` header, so clients know when to try again.
- **What if Redis is down?** Decide beforehand. Letting requests through keeps the service usable. Blocking them protects what's behind it.
- **Would you build it yourself?** Usually not. API gateways have it, and for Java there are Bucket4j and Resilience4j.

## Common trap

Forgetting the clients. A map with a bucket for each IP address grows without limit. Remove those that haven't been used for a while.

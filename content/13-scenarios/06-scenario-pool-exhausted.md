---
id: scenario-pool-exhausted
title: Your service reports "Connection is not available, request timed out". What's wrong?
level: medium
java: any
---

## Short answer

All database connections are in use, and new requests wait in vain. Usually the pool isn't too small. Connections are held for too long: by slow queries, by calls to other services inside a transaction, or by code that doesn't give them back.

<details>
<summary><strong>Deep dive</strong></summary>

**The classic mistake**

```
@Transactional
public void placeOrder(Order order) {
    orders.save(order);              // takes a connection
    payment.charge(order);           // waits 3 seconds for another company
    orders.markPaid(order);
}                                    // gives it back only here
```

With 10 connections, only about 3 orders per second are possible, no matter how fast the database is.

**Better:** save the order and commit. Call the payment service without a transaction. Then store the result in a second short transaction.

```java
public class ScenarioPoolExhausted {
    static double maxPerSecond(int connections, double secondsHeld) { return connections / secondsHeld; }
    static double needed(double perSecond, double secondsHeld)      { return perSecond * secondsHeld; }

    public static void main(String[] args) {
        System.out.printf(java.util.Locale.ROOT, "%.1f per second%n", maxPerSecond(10, 3.05));
        System.out.printf(java.util.Locale.ROOT, "%.0f per second%n", maxPerSecond(10, 0.05));
        System.out.printf(java.util.Locale.ROOT, "%.1f connections for 100 per second%n", needed(100, 0.05));
    }
}
```

```output
3.3 per second
200 per second
5.0 connections for 100 per second
```

**Other causes**

| Cause | How to find it |
|---|---|
| A connection isn't closed | Set `leakDetectionThreshold` in HikariCP. It logs where it was taken |
| `REQUIRES_NEW` inside a transaction | Each request needs two at once |
| Open session in view | Held until the response is written |
| Virtual threads without a limit | Thousands of threads for a few connections |
| Slow queries or locks | Look at the active queries in the database |

**Why not simply 200 connections?** The database has only so many CPU cores and disks. Too many at once make all of them slower. A common starting point is twice the number of cores of the database, plus a few. And remember: 10 instances with 20 connections each are 200.

</details>

## Likely follow-ups

- **Which numbers do you watch?** Active connections, waiting threads, and how long it takes to get one.
- **What should the timeout be?** Shorter than HikariCP's default of 30 seconds. Failing after 2 to 5 seconds is better than letting requests pile up.

## Common trap

Increasing the pool size without asking why the connections are in use. The problem then moves into the database.

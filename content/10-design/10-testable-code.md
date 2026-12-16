---
id: testable-code
title: How do you write code that is easy to test?
level: medium
java: all versions
---

## Short answer

Pass dependencies in through the constructor, and keep calculations apart from input and output. Anything that differs from run to run, such as the time, random numbers or the network, should be replaceable from outside.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;

public class TestableCode {
    // Hard to test: the result depends on the day you run it.
    static boolean expiredBad(LocalDate validUntil) { return LocalDate.now().isAfter(validUntil); }

    // Easy to test: the clock comes from outside.
    record Coupons(Clock clock) {
        boolean expired(LocalDate validUntil) { return LocalDate.now(clock).isAfter(validUntil); }
    }

    public static void main(String[] args) {
        Clock newYear = Clock.fixed(Instant.parse("2027-01-01T00:00:00Z"), ZoneOffset.UTC);
        Coupons coupons = new Coupons(newYear);
        System.out.println(coupons.expired(LocalDate.of(2026, 12, 31)));
        System.out.println(coupons.expired(LocalDate.of(2027, 1, 1)));

        Coupons production = new Coupons(Clock.systemDefaultZone());
        System.out.println(production.expired(LocalDate.of(2000, 1, 1)));
    }
}
```

```output
true
false
true
```

**Signs that code is hard to test**

- `new` for a service inside a method
- Static methods that reach a database or the file system
- A constructor that does real work
- A test that needs ten mocks

**Functional core, thin shell:** put the decisions in functions that only take values and return values. A thin layer around them reads and writes. The first part needs no mocks, the second few tests.

**For asynchronous code,** don't use `Thread.sleep(2000)` in a test. It's slow and still fails now and then. Wait for a condition, for example with Awaitility, or pass in an executor that runs tasks directly.

</details>

## Likely follow-ups

- **Should you test private methods?** No. Test them through the public ones. If that's hard, the private method may belong in a class of its own.
- **What is test-driven development?** You write a failing test first, then just enough code, then clean up. Even without doing it strictly, the order shows early whether a design can be tested.

## Common trap

Adding a method "only for tests" that changes the inner state. It's better to change how the object is created.

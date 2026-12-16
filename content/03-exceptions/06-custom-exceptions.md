---
id: custom-exceptions
title: How do you design a good custom exception?
level: medium
java: all versions
---

## Short answer

Create one only if callers need to handle it differently. Extend `RuntimeException` unless you want to force handling, always accept a cause, and carry useful data as fields instead of only in the message.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class CustomExceptions {
    static class PaymentDeclinedException extends RuntimeException {
        private final String orderId;
        private final boolean canRetry;

        PaymentDeclinedException(String orderId, boolean canRetry, Throwable cause) {
            super("Payment declined for order " + orderId, cause);
            this.orderId = orderId;
            this.canRetry = canRetry;
        }
        String orderId()   { return orderId; }
        boolean canRetry() { return canRetry; }
    }

    public static void main(String[] args) {
        try {
            throw new PaymentDeclinedException("A-17", true, new java.io.IOException("timeout"));
        } catch (PaymentDeclinedException e) {
            if (e.canRetry()) System.out.println("Retry order " + e.orderId());
            System.out.println("Cause: " + e.getCause().getMessage());
        }
    }
}
```

```output
Retry order A-17
Cause: timeout
```

- **Use a standard exception first.** `IllegalArgumentException`, `IllegalStateException`, `UnsupportedOperationException` and `NoSuchElementException` cover most cases.
- **Write messages for the person reading the log at 3 a.m.** Include the values that caused the problem. Leave out passwords and personal data.
- **Match the level of the layer.** A service should throw `PaymentDeclinedException`, not leak an `SQLException` from deep inside.

</details>

## Likely follow-ups

- **How do you turn exceptions into HTTP responses?** In Spring, with one `@RestControllerAdvice` class that maps each exception type to a status, so controllers don't need `try` blocks.
- **Are exceptions slow?** The expensive part is recording the stack trace, which grows with stack depth. That doesn't matter for real errors, but don't use them for normal control flow.

## Common trap

Leaving out the constructor that takes a cause. The original stack trace is then lost, and it's the part you need most.

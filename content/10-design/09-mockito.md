---
id: mockito
title: What is a mock, and when should you not use one?
level: medium
java: all versions
---

## Short answer

A mock stands in for a dependency. You define what it returns and can check how it was called. Use it for things that are slow or outside your control, such as a payment service. Don't mock values, simple classes or libraries you don't own.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.*;

public class MockitoDemo {
    interface PaymentGateway { boolean charge(String card, int cents); }
    interface Mailer         { void send(String text); }

    record Checkout(PaymentGateway gateway, Mailer mailer) {
        String pay(String card, int cents) {
            if (!gateway.charge(card, cents)) return "declined";
            mailer.send("Thanks for paying " + cents);
            return "paid";
        }
    }

    public static void main(String[] args) {
        PaymentGateway gateway = mock();
        Mailer mailer = mock();
        when(gateway.charge(eq("good"), anyInt())).thenReturn(true);
        Checkout checkout = new Checkout(gateway, mailer);

        System.out.println(checkout.pay("good", 500));
        verify(mailer).send("Thanks for paying 500");

        System.out.println(checkout.pay("bad", 500));       // not defined, so it returns false
        verifyNoMoreInteractions(mailer);
        System.out.println("verified");
    }
}
```

```output
paid
declined
verified
```

| Kind | Meaning |
|---|---|
| Stub | Gives fixed answers |
| Mock | Also checks how it was called |
| Spy | A real object, with some methods replaced |
| Fake | A simple working version, such as a repository with a map |

**Too many mocks** make tests that only repeat the code. They fail with every change to the code, even if it still works. Check results where you can, and calls only if the call *is* the result, such as a sent email.

</details>

## Likely follow-ups

- **What's the difference between `@Mock` and `@MockitoBean`?** `@Mock` creates a mock for a plain unit test. `@MockitoBean` replaces a bean in the Spring context. It took the place of `@MockBean`, which Spring Boot 4 no longer has.
- **Can Mockito mock `final` classes and static methods?** Yes, since version 5 by default for `final`, and with `mockStatic` for static methods. If you need it often, look at the design.
- **What is an `ArgumentCaptor`?** It stores the argument that was passed, so you can look at it more closely.

## Common trap

Mixing plain values and matchers: `charge("good", anyInt())` fails. If one argument uses a matcher, all must: `eq("good")`.

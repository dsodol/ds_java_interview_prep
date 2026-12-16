---
id: cqrs-event-sourcing
title: What are CQRS and event sourcing?
level: hard
java: any
---

## Short answer

CQRS separates writing from reading: two models, each suited to its job. Event sourcing stores every change as an event and works out the current state from them. They're often mentioned together, but each works without the other.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class CqrsEventSourcing {
    sealed interface Event permits Deposited, Withdrawn {}
    record Deposited(int cents) implements Event {}
    record Withdrawn(int cents) implements Event {}

    static class Account {                                         // the writing side
        private final List<Event> events = new ArrayList<>();
        int balance() {                                            // replay all events
            int sum = 0;
            for (Event e : events) sum += switch (e) { case Deposited d -> d.cents(); case Withdrawn w -> -w.cents(); };
            return sum;
        }
        void withdraw(int cents) {
            if (balance() < cents) throw new IllegalStateException("not enough money");
            events.add(new Withdrawn(cents));
        }
        void deposit(int cents) { events.add(new Deposited(cents)); }
    }

    static Map<String, Integer> statistics(List<Event> events) {   // a reading side, built from the same events
        Map<String, Integer> count = new TreeMap<>();
        for (Event e : events) count.merge(e.getClass().getSimpleName(), 1, Integer::sum);
        return count;
    }

    public static void main(String[] args) {
        Account account = new Account();
        account.deposit(1000);
        account.withdraw(300);
        try { account.withdraw(5000); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
        System.out.println(account.balance() + " " + statistics(account.events));
    }
}
```

```output
not enough money
700 {Deposited=1, Withdrawn=1}
```

| | Advantage | Price |
|---|---|---|
| CQRS | Fast, simple queries. Reading scales separately | Two models, and reading lags a little behind |
| Event sourcing | Complete history, new views afterwards, any past state | Old events must stay readable forever, deleting personal data is difficult |

**Event sourcing suits** areas where the history itself matters: accounts, warehouses, bookings. For a customer's address, it's too much.

**Snapshots** store the state from time to time, so you don't replay thousands of events.

**CQRS can be very simple:** entities for writing, and SQL with records for reading, in the same database. That's enough in many cases.

</details>

## Likely follow-ups

- **How do you change an event that's been stored?** You don't. You convert old versions when reading, or add a correcting event.
- **How do you delete personal data?** Store it outside the events, or encrypt it with a key for each person and delete the key.

## Common trap

Suggesting event sourcing for a whole system. Use it for the part that really needs the history.

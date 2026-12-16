---
id: kafka-delivery-guarantees
title: What do at most once, at least once and exactly once mean?
level: medium
java: any
---

## Short answer

At most once: nothing comes twice, but something may be lost. At least once: nothing is lost, but something may come twice. This is the usual choice, with consumers that can handle duplicates. Exactly once exists in Kafka for the path from topic to topic, not for your database or email.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class KafkaDeliveryGuarantees {
    record Payment(String id, int cents) {}

    static class Account {
        private final Set<String> seen = new HashSet<>();        // in real life: a table with a unique key
        private int balance;
        void handle(Payment p) {
            if (!seen.add(p.id())) { System.out.println("ignored " + p.id()); return; }
            balance += p.cents();
        }
    }

    public static void main(String[] args) {
        Account account = new Account();
        for (Payment p : List.of(new Payment("p1", 100), new Payment("p2", 50), new Payment("p1", 100)))   // p1 comes twice
            account.handle(p);
        System.out.println(account.balance);
    }
}
```

```output
ignored p1
150
```

| Guarantee | How | Good for |
|---|---|---|
| At most once | Commit, then process | Measurements where a gap doesn't matter |
| At least once | Process, then commit | Nearly everything, with an idempotent receiver |
| Exactly once | Kafka transactions | Reading from Kafka, calculating, writing to Kafka |

**Ways to make a receiver idempotent**

1. Store the IDs of handled messages, in the *same* transaction as the change.
2. Set values and don't add: "status = PAID" can run twice.
3. `insert ... on conflict do nothing`.
4. Compare version numbers and ignore old ones.

**The idempotent producer** prevents a retry from writing a record twice. The broker notices this by a sequence number. This only concerns retries by the producer itself. If your code calls `send` twice, there are two records.

**Transactions:** with `transactional.id`, records on several topics and the offsets become visible together. Readers need `isolation.level=read_committed`. Kafka Streams does this with one setting, `exactly_once_v2`.

</details>

## Likely follow-ups

- **How do you send exactly one email?** You can't guarantee it. Store "sent" and accept the small gap, or use a service that accepts an idempotency key.
- **Where does the unique ID come from?** From the sender, in the record. Topic, partition and offset also work, but not if the sender sends twice.

## Common trap

Answering "Kafka has exactly once" and leaving it at that. As soon as another system is involved, you have to take care of it yourself.

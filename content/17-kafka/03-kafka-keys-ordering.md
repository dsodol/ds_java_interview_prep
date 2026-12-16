---
id: kafka-keys-ordering
title: How does Kafka guarantee the order of messages?
level: medium
java: any
---

## Short answer

Only within a partition. Records with the same key go to the same partition, so use the ID of the thing whose order matters, such as the order ID, as the key. Without a key, records are spread over the partitions.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.apache.kafka.clients.producer.*;
import org.apache.kafka.common.*;
import org.apache.kafka.common.serialization.*;
import java.util.*;

public class KafkaKeysOrdering {
    public static void main(String[] args) throws Exception {
        Node node = new Node(0, "localhost", 9092);
        List<PartitionInfo> partitions = new ArrayList<>();
        for (int p = 0; p < 3; p++) partitions.add(new PartitionInfo("orders", p, node, new Node[] {node}, new Node[] {node}));
        Cluster cluster = new Cluster("test", List.of(node), partitions, Set.of(), Set.of());

        // MockProducer comes with Kafka for tests. It picks partitions like the real one.
        MockProducer<String, String> producer = new MockProducer<>(cluster, true, null, new StringSerializer(), new StringSerializer());
        Map<String, Set<Integer>> used = new TreeMap<>();
        for (String event : List.of("created", "paid", "shipped")) {
            for (String key : List.of("order-17", "order-18")) {
                int partition = producer.send(new ProducerRecord<>("orders", key, event)).get().partition();
                used.computeIfAbsent(key, k -> new TreeSet<>()).add(partition);
            }
        }
        used.forEach((key, set) -> System.out.println(key + " used " + set.size() + " partition"));
        System.out.println(producer.history().size() + " records sent");
    }
}
```

```output
order-17 used 1 partition
order-18 used 1 partition
6 records sent
```

**What can still mix up the order**

| Cause | Solution |
|---|---|
| A retry overtakes a later record | Idempotent producer, on by default since Kafka 3.0 |
| More partitions were added | Choose enough from the start |
| The consumer works with several threads | One thread for each key |
| A failed record goes to a retry topic | Hold back later records with the same key, or accept it |

**Hot partitions:** if one customer causes half of all events, their partition is overloaded. Then choose a finer key, such as the order in place of the customer.

**Do you really need the order?** Often it's enough if each event has a version number, and the receiver ignores older ones.

</details>

## Likely follow-ups

- **What happens to records without a key?** The producer fills a batch for one partition and then takes another one. That's called *sticky*.
- **How do you get a total order?** With a single partition. Then only one consumer can work.

## Common trap

Using a key with few different values, such as the country. Most partitions stay empty.

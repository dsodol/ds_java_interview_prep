---
id: kafka-offsets
title: How do consumers confirm what they've read?
level: medium
java: any
---

## Short answer

The group stores the offset of the next record in Kafka. With automatic commits, this happens at intervals during `poll`. With manual commits, you decide. Commit after processing, and a crash causes repeats. Commit before, and it causes losses.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.apache.kafka.clients.consumer.*;
import org.apache.kafka.common.TopicPartition;
import java.time.Duration;
import java.util.*;

public class KafkaOffsets {
    public static void main(String[] args) {
        TopicPartition partition = new TopicPartition("orders", 0);
        MockConsumer<String, String> consumer = new MockConsumer<>("earliest");     // Kafka's own consumer for tests
        consumer.assign(List.of(partition));
        consumer.updateBeginningOffsets(Map.of(partition, 0L));
        for (int i = 0; i < 4; i++) consumer.addRecord(new ConsumerRecord<>("orders", 0, i, "key", "event" + i));

        for (var record : consumer.poll(Duration.ZERO)) {
            if (record.offset() == 2) { System.out.println("crash at " + record.value()); break; }
            System.out.println("handled " + record.value());
            consumer.commitSync(Map.of(partition, new OffsetAndMetadata(record.offset() + 1)));   // the NEXT one
        }

        long restart = consumer.committed(Set.of(partition)).get(partition).offset();
        System.out.println("after a restart, it continues at " + restart);
    }
}
```

```output
handled event0
handled event1
crash at event2
after a restart, it continues at 2
```

| | Automatic | Manual |
|---|---|---|
| Setting | `enable.auto.commit=true`, the default | `false` |
| When | Every 5 seconds, inside `poll` | When you call `commitSync` or `commitAsync` |
| Risk | If you pass work to other threads, records count as done too early | More code |

**`auto.offset.reset`** only matters if there's no stored offset: `latest` (default) starts at the end, `earliest` at the beginning. A new group with `latest` ignores everything that's already there.

**Reading again:** set the offsets of the group back with `kafka-consumer-groups.sh --reset-offsets`, while its consumers are stopped.

**In Spring Kafka,** the container commits after each batch by default, and not with Kafka's own timer.

</details>

## Likely follow-ups

- **`commitSync` or `commitAsync`?** Async while running, because it doesn't wait. Sync at the end and before partitions are taken away.
- **How long are offsets kept?** Seven days by default after the group has become empty. Then `auto.offset.reset` applies.

## Common trap

Storing the offset of the *last* record. You store the next one, so last + 1.

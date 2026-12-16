---
id: kafka-concepts
title: What are topics, partitions, offsets and brokers in Kafka?
level: easy
java: any
---

## Short answer

A topic is a named stream of records. It's split into partitions, each of which is an ordered log. The offset is the number of a record within its partition. Brokers are the servers that store the partitions, with copies on several of them.

<details>
<summary><strong>Deep dive</strong></summary>

```
topic "orders"
  partition 0:  [0][1][2][3][4] ──► new records at the end
  partition 1:  [0][1][2]
  partition 2:  [0][1][2][3]
                       ▲
                       offset 2 of partition 2
```

| Term | Meaning |
|---|---|
| Record | Key, value, headers, time |
| Producer, consumer | Writes, reads |
| Consumer group | Consumers that share the work |
| Leader, follower | The copy that's written to, and the ones that follow |
| Controller | Manages the cluster |

**Partitions are the unit of parallel work.** Within a group, each partition is read by exactly one consumer. With 6 partitions, at most 6 consumers have something to do.

**How many partitions?** Estimate the throughput you need, divide it by what one consumer can do, and add a reserve. You can add some later, but not remove any. And adding changes which partition a key belongs to.

**ZooKeeper is gone.** Since Kafka 4.0, the cluster manages itself with KRaft. Older articles still describe ZooKeeper.

**Why Kafka is fast:** it only appends at the end of files, uses the cache of the operating system, sends many records at once, and passes data from the disk to the network without copying it through the JVM.

</details>

## Likely follow-ups

- **What does a topic name look like?** Give it a scheme, such as `orders.order-placed.v1`.
- **Does the producer send to any broker?** No, to the leader of the partition. It learns from the cluster which one that is.

## Common trap

Saying that a topic is ordered. Only each partition is.

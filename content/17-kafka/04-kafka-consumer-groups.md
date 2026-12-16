---
id: kafka-consumer-groups
title: How do consumer groups and rebalancing work?
level: medium
java: any
---

## Short answer

The partitions of a topic are divided among the consumers of a group. If a consumer joins or leaves, they're divided again. That's a rebalance. Extra consumers beyond the number of partitions have nothing to do. Different groups each read everything.

<details>
<summary><strong>Deep dive</strong></summary>

```
topic with 4 partitions

group "billing"      consumer A: 0, 1     consumer B: 2, 3
group "analytics"    consumer C: 0, 1, 2, 3
```

**When does a rebalance happen?**

- A consumer starts or stops, for example during a release.
- It sends no sign of life within `session.timeout.ms` (default 45 seconds).
- **It takes too long between two calls of `poll()`:** more than `max.poll.interval.ms`, default 5 minutes. This is the most frequent surprise.
- Partitions were added.

**Too slow? What helps**

1. Fetch fewer records at a time: `max.poll.records` (default 500).
2. Make the work faster, for example with one database call for many records.
3. Raise `max.poll.interval.ms`.

| Assignment | During a rebalance |
|---|---|
| Eager (old) | Everyone stops, all partitions are given out again |
| Cooperative sticky | Only those that move are stopped |
| New protocol (KIP-848), since Kafka 4.0 | The broker decides. Turn it on with `group.protocol=consumer` |

**Static membership:** with a fixed `group.instance.id`, a short restart causes no rebalance.

**After a rebalance, records can come twice,** if they were handled but not yet confirmed.

</details>

## Likely follow-ups

- **How do you read only a certain partition?** With `assign()` in place of `subscribe()`. Then there's no group management, and no rebalance.
- **Can two consumers of a group read the same partition?** No. Kafka 4 adds *share groups* for this, which work more like a queue.

## Common trap

Starting 20 consumers for 10 partitions and wondering why it doesn't get faster.

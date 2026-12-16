---
id: kafka-retention
title: How long does Kafka keep messages, and what is compaction?
level: medium
java: any
---

## Short answer

By default seven days, whether they've been read or not. You can limit by time or by size. With compaction, Kafka keeps at least the latest record for each key instead, so the topic holds the current state of everything.

<details>
<summary><strong>Deep dive</strong></summary>

| `cleanup.policy` | Keeps | Good for |
|---|---|---|
| `delete` | Everything for a time or up to a size | Events: "order placed" |
| `compact` | The latest value for each key | States: "address of customer 5" |
| `compact,delete` | The latest, but not forever | Large states |

```
before:  k1=A  k2=B  k1=C  k3=D  k2=null
after:   k1=C  k3=D                          k2=null is a tombstone, and is removed later
```

**Compaction runs in the background.** Until then, you still see old values. So it isn't a guarantee of exactly one record for each key.

**A record with the value `null`** is a *tombstone*. It deletes the key, after a waiting time (`delete.retention.ms`, one day) so that all readers notice.

**Settings to know**

| Setting | Default |
|---|---|
| `retention.ms` | 7 days |
| `retention.bytes` | Unlimited, counted *per partition* |
| `segment.bytes` | 1 GB. Only finished segments are deleted |

**How much disk space?** Records per second × size × time × copies. 1,000 records of 1 KB each, for 7 days with 3 copies: about 1.8 TB, before compression.

**Tiered storage** moves old segments to cheap storage such as S3, so you can keep them for months.

</details>

## Likely follow-ups

- **How do you delete the data of one person?** With compaction and a tombstone for their key. Or encrypt the data with a key for each person, and delete that.
- **Where does Kafka itself use compaction?** For the topic `__consumer_offsets`.

## Common trap

Believing that a record is deleted once it's been read. That's how a queue works, not Kafka.

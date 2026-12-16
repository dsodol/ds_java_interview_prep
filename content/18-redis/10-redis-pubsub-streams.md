---
id: redis-pubsub-streams
title: When do you use Redis Pub/Sub, Streams or Kafka?
level: medium
java: any
---

## Short answer

Pub/Sub delivers a message only to those listening right now, and nothing is stored. Streams keep messages and have consumer groups with confirmation. Kafka does the same for much larger amounts, for a longer time and with more safety.

<details>
<summary><strong>Deep dive</strong></summary>

| | Pub/Sub | Streams | Kafka |
|---|---|---|---|
| Stored | No | Yes, in memory | Yes, on disk |
| Receiver offline | Message is lost | Waits | Waits |
| Consumer groups | No | Yes | Yes |
| Read again | No | Yes | Yes |
| Amount | Small | Medium | Very large |
| Good for | Live notifications, clearing local caches | Queues when Redis is already there | Central event platform |

**A stream with a group**

```
XADD orders * id 17 status paid
XGROUP CREATE orders billing 0
XREADGROUP GROUP billing worker1 COUNT 10 STREAMS orders >
XACK orders billing 1700000000000-0
```

Messages that haven't been confirmed stay in a list (`XPENDING`). Another worker can take them over with `XAUTOCLAIM`. So here too: at least once, and receivers must be idempotent.

**Limit the length** with `XADD orders MAXLEN ~ 100000`. Otherwise the memory fills up.

**A list as a queue:** `LPUSH` and `BRPOP` is the simplest way. But if the worker crashes after taking the entry, it's lost. `LMOVE` moves it to a second list for safety.

**A typical use of Pub/Sub:** each server has a local cache. When something changes, a message tells all of them to delete the entry. If one gets lost, a short lifetime helps.

</details>

## Likely follow-ups

- **When is it worth moving to Kafka?** If you want to keep events for days, if several teams read them, or if the memory is no longer enough.
- **Can Pub/Sub work in a cluster?** Yes, messages go to all servers. With *sharded Pub/Sub*, since Redis 7, only to one part.

## Common trap

Using Pub/Sub for orders. A short break in the connection, and an order is gone.

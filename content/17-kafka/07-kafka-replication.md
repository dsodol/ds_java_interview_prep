---
id: kafka-replication
title: How does Kafka protect data from loss?
level: medium
java: any
---

## Short answer

Each partition has several copies on different brokers. The leader accepts writes, the followers copy. With `acks=all`, the producer waits for all copies that are in sync. Typical for important data: 3 copies, `min.insync.replicas=2` and `acks=all`.

<details>
<summary><strong>Deep dive</strong></summary>

| `acks` | Waits for | Lost if |
|---|---|---|
| `0` | Nothing | Anything goes wrong |
| `1` | The leader | It fails before the others have copied |
| `all` (default since 3.0) | All copies in sync | Practically never, with the settings below |

**ISR,** *in-sync replicas*, are the copies that keep up with the leader. One that falls behind drops out until it has caught up.

**`min.insync.replicas` is the part that's often forgotten.** With `acks=all` and only the leader left in the ISR, "all" means just one. With a minimum of 2, Kafka then refuses to write (`NotEnoughReplicasException`). Better an error than lost data.

| Copies | Minimum | Can fail without stopping writes |
|---|---|---|
| 3 | 2 | 1 broker |
| 3 | 1 | 2, but with a risk of losing data |
| 3 | 3 | None |

**If the leader fails,** a copy from the ISR takes over, usually within seconds. Producers and consumers find the new one themselves.

**`unclean.leader.election.enable=false`,** the default, forbids a copy that's behind from becoming leader. It prefers being unavailable over losing data.

**In the producer,** `send` is asynchronous. Check the result in the callback. Otherwise you won't notice that a record was never written. And call `flush()` or `close()` at the end.

</details>

## Likely follow-ups

- **Does Kafka write to the disk immediately?** It writes to the cache of the operating system. The safety comes from the copies on other machines.
- **How do you protect against the failure of a whole data center?** Spread the copies over several zones (`broker.rack`), or copy to a second cluster with MirrorMaker.

## Common trap

Setting `acks=all` and believing that's enough. With one copy, it means nothing.

---
id: redis-cluster
title: What is the difference between replication, Sentinel and Cluster?
level: medium
java: any
---

## Short answer

Replication copies data from a main server to others, for reading and as a reserve. Sentinel watches and makes a copy the new main server if needed. Cluster also spreads the data over several main servers, using 16,384 slots.

<details>
<summary><strong>Deep dive</strong></summary>

| | Copies | Switches by itself | More memory and writes |
|---|---|---|---|
| Replication | Yes | No | No |
| Sentinel | Yes | Yes | No |
| Cluster | Yes | Yes | Yes |

**Cluster:** the slot of a key is `CRC16(key) mod 16384`. Each main server is responsible for some of the slots. If the client asks the wrong one, it's told the right one (`MOVED`). Good clients remember the assignment.

**Commands with several keys only work if all are in the same slot.** With a *hash tag*, you can force that. Only the part in braces counts:

```
MGET {user:5}:name {user:5}:cart      same slot, works
MGET user:5:name user:6:name          CROSSSLOT error
```

**Replication is asynchronous.** If the main server fails right after a write, the write may be lost, although the client got "OK". `WAIT 1 100` waits for a copy and makes this less likely.

**Old values when reading from copies:** they're usually milliseconds behind.

**Do you need Cluster?** Only if the data doesn't fit into one server, or one can't handle the writes. One Redis server can do about 100,000 simple operations per second.

</details>

## Likely follow-ups

- **How many Sentinels do you need?** At least three, so that a majority can decide.
- **What happens to connections during the switch?** They break. The client has to connect again, and your code needs retries.

## Common trap

Choosing Cluster "for availability". Sentinel or a managed service does that with far fewer restrictions.

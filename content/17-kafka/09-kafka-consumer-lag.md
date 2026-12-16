---
id: kafka-consumer-lag
title: What is consumer lag, and what do you do about it?
level: medium
java: any
---

## Short answer

The lag is the number of records written but not yet handled by the group. A short peak is normal. If it keeps growing, consumers are slower than producers. Make the processing faster first. Then add consumers, up to the number of partitions.

<details>
<summary><strong>Deep dive</strong></summary>

```
end of the partition:   1 000 500
committed offset:         995 000
lag:                        5 500
```

Check it with `kafka-consumer-groups.sh --describe --group billing`, or with monitoring such as Grafana.

| Picture | Likely cause |
|---|---|
| Grows on all partitions | Too little capacity, or a slow database |
| Grows on one only | A hot key, or a poison pill |
| Sawtooth | Batches or constant rebalancing. Often normal |
| Jumps after a release | A bug or a slower query |

**What to do, in order**

1. Look at what takes the time. Usually it's one database call for each record. Handle the whole batch with one statement.
2. Start more consumers, up to the number of partitions.
3. Process several records in parallel, with one thread for each key, or with virtual threads.
4. Add partitions. This changes the assignment of the keys.

**Measure the time too.** "5,500 records" says little. "The oldest is 4 minutes old" is what the business wants to know. Alert on that.

**Danger:** if the lag grows beyond the retention time, Kafka deletes records that were never read.

</details>

## Likely follow-ups

- **How do you catch up after a long failure?** Start more consumers for a while, and turn off work that isn't urgent.
- **Can Kubernetes react to it automatically?** Yes, KEDA starts more Pods depending on the lag.

## Common trap

Adding consumers without end. Beyond the number of partitions, they stand idle.

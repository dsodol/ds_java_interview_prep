---
id: kafka-producer-tuning
title: How do you get more throughput from a Kafka producer?
level: medium
java: any
---

## Short answer

Send larger batches and compress them: raise `linger.ms` and `batch.size`, and set `compression.type` to `lz4` or `zstd`. A little waiting before sending gives much more throughput. Reuse one producer for the whole application. It's thread-safe.

<details>
<summary><strong>Deep dive</strong></summary>

| Setting | Default | For throughput | For short delay |
|---|---|---|---|
| `linger.ms` | 5 (0 before Kafka 4.0) | 20–100 | 0 |
| `batch.size` | 16 KB | 64–256 KB | 16 KB |
| `compression.type` | `none` | `lz4`, `zstd` | `none`, `lz4` |
| `buffer.memory` | 32 MB | More | – |
| `acks` | `all` | Keep it | Keep it |

**How a batch works:** the producer collects records for the same partition until the batch is full or `linger.ms` is over. Compression works on the whole batch, so larger batches also compress better. Brokers store them compressed, and only the consumer unpacks them.

**If the buffer is full,** `send` blocks for up to `max.block.ms` (one minute) and then throws an exception. This means that the cluster is too slow or not reachable.

**On the consumer side,** `fetch.min.bytes` and `fetch.max.wait.ms` do the same: wait a moment, and fetch more.

**Large messages:** the limit is about 1 MB. Don't raise it for files. Store the file in S3, and send only the address. This is the *claim check* pattern.

**The time for sending** is limited by `delivery.timeout.ms`, two minutes by default, including all retries.

</details>

## Likely follow-ups

- **Which format should the value have?** JSON is easy to read. Avro and Protobuf are smaller and come with a schema that can change in an orderly way.
- **Is one producer for each thread faster?** Usually not. One shared producer makes larger batches.

## Common trap

Calling `send(...).get()` after each record. Every record then waits for its own trip over the network.

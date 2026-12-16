---
id: redis-basics
title: What is Redis, and why is it so fast?
level: easy
java: any
---

## Short answer

A store for keys and values that keeps everything in memory. Simple operations on fitting data structures and one thread for all commands, without locks, make it fast. Typically, an answer takes less than a millisecond, and most of that is the network.

<details>
<summary><strong>Deep dive</strong></summary>

**Reasons for the speed**

1. Data is in memory, not on disk.
2. One thread runs all commands, one after the other. So there are no locks and no waiting between threads.
3. Non-blocking I/O: this one thread serves thousands of connections.
4. Data structures made for their purpose.

**One thread also means: each command is atomic.** `INCR` never loses a count. But a slow command, such as `KEYS *`, stops everyone.

Since version 6, additional threads can help with reading and writing on the network. The commands themselves still run one by one.

| What for | Example |
|---|---|
| Cache | Products, results of slow queries |
| Sessions | Login state for several servers |
| Counters and limits | Requests per minute |
| Leaderboards | Sorted set |
| Locks | Only one server runs the job |
| Simple queues | Lists or streams |

**Redis or Memcached?** Memcached only stores simple values, but uses several threads. Redis has data structures, can save to disk and make copies.

**Valkey** is an open fork of Redis, started in 2024 after a change of license. The commands are the same, and many cloud providers offer it.

</details>

## Likely follow-ups

- **Can Redis be your main database?** It's possible, but everything must fit in memory, and after a crash the last second may be missing. Usually it stands next to a real database.
- **What isn't it good for?** Searching by content and relationships, very large values, and data you must never lose.

## Common trap

Explaining the speed only with "it's in memory". A `HashMap` in your application is faster still. The point is that many servers share it.

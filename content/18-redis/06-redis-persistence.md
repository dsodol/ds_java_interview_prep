---
id: redis-persistence
title: How does Redis save data to disk?
level: medium
java: any
---

## Short answer

In two ways. RDB takes a snapshot from time to time: compact and quick to load, but the last minutes may be missing. AOF logs each write command: at most about one second is lost, but files are larger. Both can be combined.

<details>
<summary><strong>Deep dive</strong></summary>

| | RDB | AOF |
|---|---|---|
| Content | A picture of all the data | All write commands |
| Loss in a crash | Since the last snapshot | With `everysec`: about a second |
| Restart | Fast | Slower |
| File | Small | Larger, rewritten from time to time |
| Good for | Backups, caches | Data you want to keep |

**AOF settings:** `appendfsync always` (safe, slow), `everysec` (default, a good compromise), `no` (the operating system decides).

**How a snapshot works:** Redis starts a copy of its process with `fork()`. Both share the memory. Only what changes in the meantime is copied. With many writes, memory use can nearly double for a short time. That's why you leave some free.

**What suits what?**

| Use | Setting |
|---|---|
| Pure cache | Nothing, or RDB |
| Sessions | RDB plus AOF |
| Anything you can't lose | Put it in a real database as well |

**A backup** is simply a copy of the RDB file, stored elsewhere. Test regularly whether you can restore it.

</details>

## Likely follow-ups

- **Doesn't replication make this unnecessary?** No. A `FLUSHALL` by mistake is copied to all the others at once.
- **Why can a restart be dangerous without persistence?** An empty main server starts, and the copies become empty too.

## Common trap

Believing Redis is safe like a database because AOF is on. With `everysec`, the last second can be missing.

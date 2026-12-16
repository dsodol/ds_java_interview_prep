---
id: redis-distributed-lock
title: How do you build a distributed lock with Redis?
level: hard
java: any
---

## Short answer

`SET lock:job <random> NX EX 30` creates the lock only if it doesn't exist, with an end time. To release it, check that the random value is still yours and delete it, both in one Lua script. Such a lock avoids double work, but it isn't a guarantee.

<details>
<summary><strong>Deep dive</strong></summary>

```
SET lock:invoice 7f3a... NX EX 30        OK → I have it.   nil → someone else does.

-- release: only if it's still mine
if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) end
```

**Why each part?**

| Part | Without it |
|---|---|
| `NX` | Everyone gets the lock |
| `EX 30` | After a crash, it stays forever |
| Random value | You delete the lock of someone else after yours has expired |
| Lua script | Between checking and deleting, it can expire |

**What can still go wrong**

```
A gets the lock for 30 s
A stops for 40 s (garbage collection, network)
the lock expires, B gets it
A wakes up and goes on working → both are working
```

**A fencing token** solves this: with each lock, you get a higher number. The database accepts only writes with a number at least as high as the last one. Then A, with its old number, is refused.

**Redlock** asks several independent Redis servers and needs a majority. It helps if one fails, but not against the pause above. Experts disagree about how much it's worth.

**In Java, use Redisson:** `RLock lock = redisson.getLock("invoice")`. It renews the lock automatically while your process is alive, and can be taken several times by the same thread.

**Do you need it?** If it only avoids double work: yes, fine. If it's about money: use a unique key or `SELECT FOR UPDATE` in the database.

</details>

## Likely follow-ups

- **How do you run a scheduled job only once in a cluster?** With ShedLock. It uses exactly such a lock, in a database or Redis.
- **What about ZooKeeper or etcd?** They're made for this and safer, but slower and one more system.

## Common trap

Using `SETNX` and then `EXPIRE` as two commands. If the process crashes in between, the lock stays forever.

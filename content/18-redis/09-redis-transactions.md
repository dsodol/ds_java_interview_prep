---
id: redis-transactions
title: Does Redis have transactions?
level: medium
java: any
---

## Short answer

`MULTI` and `EXEC` run several commands together, without others in between. But there's no rollback: if one fails, the rest still run. For conditions, use a Lua script. Pipelining only saves round trips over the network and isn't a transaction.

<details>
<summary><strong>Deep dive</strong></summary>

| | Together, without others in between | Can use results in between | Saves network |
|---|---|---|---|
| `MULTI` / `EXEC` | Yes | No | Yes, with pipelining |
| Lua script | Yes | Yes | Yes |
| Pipeline | No | No | Yes |

**A condition with `WATCH`** is optimistic locking. If the key changes before `EXEC`, nothing is executed, and you try again:

```
WATCH stock:17
GET stock:17            → 3
MULTI
DECR stock:17
EXEC                    → nil if someone else has changed it
```

**The same with Lua, in one step:**

```
local n = tonumber(redis.call('get', KEYS[1]) or '0')
if n > 0 then return redis.call('decr', KEYS[1]) end
return -1
```

Redis runs the script completely before the next command. So keep it short. A long one blocks everyone.

**Pipelining:** 1,000 single commands with 1 ms of network time each take a second. Sent together, they take a few milliseconds.

**A rate limit** in two commands: `INCR limit:user5:12:31`, and with the first one `EXPIRE ... 60`. Put both into a Lua script, so the second one is never missing. For limits without jumps at the minute, use a sorted set with times, or the token bucket.

</details>

## Likely follow-ups

- **Why is there no rollback?** According to the authors, errors at run time come from wrong code, such as the wrong type. A rollback would make everything slower.
- **What replaces `EVAL` in newer versions?** Functions, since Redis 7. They're stored on the server.

## Common trap

Comparing them with database transactions. Only "nobody in between" is the same.

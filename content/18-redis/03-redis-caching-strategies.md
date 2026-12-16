---
id: redis-caching-strategies
title: Which caching strategies are there?
level: medium
java: any
---

## Short answer

Cache-aside is the most common: the application looks in the cache, loads from the database if it's missing, and stores it. After a change, it deletes the entry. Other strategies are read-through, write-through and write-behind. Always set a lifetime.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class RedisCachingStrategies {
    static final Map<Integer, String> database = new HashMap<>(Map.of(1, "tea"));
    static final Map<Integer, String> cache = new HashMap<>();            // stands for Redis

    static String read(int id) {
        String value = cache.get(id);
        if (value != null) return value + " (cache)";
        value = database.get(id);
        if (value != null) cache.put(id, value);                          // with Redis: plus a lifetime
        return value + " (database)";
    }
    static void change(int id, String value) {
        database.put(id, value);                                          // first the database
        cache.remove(id);                                                 // then delete, don't overwrite
    }

    public static void main(String[] args) {
        System.out.println(read(1));
        System.out.println(read(1));
        change(1, "green tea");
        System.out.println(read(1));
    }
}
```

```output
tea (database)
tea (cache)
green tea (database)
```

| Strategy | Who loads or writes | For | Against |
|---|---|---|---|
| Cache-aside | The application | Simple, works without the cache too | First read is slow |
| Read-through | The cache itself | Simple code | Needs support from the library |
| Write-through | Cache and database together | Cache is always current | Writing takes longer |
| Write-behind | First the cache, later the database | Very fast writing | Data lost if the cache fails |

**Why delete and not overwrite?** If two changes arrive at nearly the same time, the older one could be written to the cache last. After deleting, the next reader gets the current value.

**A small gap remains:** a reader loads the old value, someone changes it and deletes the entry, and only then does the reader store the old value. The lifetime limits the damage. If that isn't enough, read important values directly from the database.

**What should you cache?** Data that's read often, changes rarely and is slow to get. Measure the hit rate. Below about 50%, the cache is hardly worth it.

</details>

## Likely follow-ups

- **Where else can you cache?** In the browser, in a CDN, and in the memory of the application with Caffeine. Two levels, Caffeine before Redis, are common.
- **How do you fill the cache after a restart?** Load the most important values before traffic arrives (*warming*).

## Common trap

Using a cache to hide a missing index. Fix the query first.

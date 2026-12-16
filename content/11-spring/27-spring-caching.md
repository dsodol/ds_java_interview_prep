---
id: spring-caching
title: How does caching with @Cacheable work?
level: medium
java: all versions
---

## Short answer

Turn it on with `@EnableCaching`. With `@Cacheable`, Spring looks in the cache first and runs the method only if the value is missing. `@CacheEvict` removes entries, and `@CachePut` always runs the method and stores the result. It works through a proxy.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.*;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.*;

public class SpringCaching {
    @Configuration @EnableCaching @Import(Prices.class)
    static class AppConfig { @Bean CacheManager cacheManager() { return new ConcurrentMapCacheManager("prices"); } }

    static class Prices {
        private int tea = 3;
        @Cacheable("prices") public int price(String item)           { System.out.println("  loading " + item); return tea; }
        @CacheEvict(cacheNames = "prices", key = "#item")
        public void change(String item, int price)                    { tea = price; }
        public int twice(String item)                                 { return price(item) + price(item); }
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(AppConfig.class)) {
            Prices prices = context.getBean(Prices.class);
            System.out.println(prices.price("tea"));
            System.out.println(prices.price("tea"));
            prices.change("tea", 4);
            System.out.println(prices.price("tea"));
            System.out.println(prices.twice("tea"));                  // same class: the cache isn't used
        }
    }
}
```

```output
  loading tea
3
3
  loading tea
4
  loading tea
  loading tea
8
```

**What to watch for**

| Trap | What helps |
|---|---|
| Calls in the same class skip the cache | Put the method in another bean |
| No expiry by default | Configure Caffeine or Redis with a lifetime |
| The same key for different users | Make the user part of the key |
| Many threads load the same value at once | `@Cacheable(sync = true)` |
| Cached objects are changed | Store immutable objects |

**The key** is made from all the parameters, or from an expression such as `key = "#user.id"`.

**`condition` and `unless`:** the first decides before the call, the second afterwards, for example `unless = "#result == null"`.

</details>

## Likely follow-ups

- **Which cache should you use?** Caffeine in the same process for speed. Redis if several servers should share the values.
- **How do you test it?** Call the method twice and check with a mock that the source was asked only once.

## Common trap

Adding `@Cacheable` without thinking about removal. The question "why does it still show the old price?" is sure to come.

---
id: decorator-pattern
title: How do you add behavior to a class without changing it?
level: medium
java: all versions
---

## Short answer

Wrap it in another object with the same interface that does something extra and passes the call on. This is the decorator pattern. Wrappers can be combined freely, which avoids a subclass for each combination.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.HashMap;
import java.util.Map;

public class DecoratorPattern {
    interface Weather { String forecast(String city); }

    static class RemoteWeather implements Weather {
        public String forecast(String city) { System.out.println("  (calling the service)"); return "sunny in " + city; }
    }

    record Cached(Weather inner, Map<String, String> cache) implements Weather {
        public String forecast(String city) { return cache.computeIfAbsent(city, inner::forecast); }
    }

    record Logged(Weather inner) implements Weather {
        public String forecast(String city) { System.out.println("asking for " + city); return inner.forecast(city); }
    }

    public static void main(String[] args) {
        Weather weather = new Logged(new Cached(new RemoteWeather(), new HashMap<>()));
        weather.forecast("Oslo");
        System.out.println(weather.forecast("Oslo"));
    }
}
```

```output
asking for Oslo
  (calling the service)
asking for Oslo
sunny in Oslo
```

**The order matters.** Here, every question is logged, also those answered from the cache. With `new Cached(new Logged(...))`, only real calls would be logged.

With inheritance, you'd need `CachedWeather`, `LoggedWeather`, `CachedLoggedWeather`, and so on.

**In the JDK:** `new BufferedInputStream(new GZIPInputStream(file))` and `Collections.unmodifiableList(list)`.

</details>

## Likely follow-ups

- **What's the downside?** Many small layers make debugging harder, and the wrapped object isn't equal to the wrapper.
- **How does Spring do it with `@Cacheable`?** It creates the wrapper at run time, as a proxy, so you don't write it.

## Common trap

Forgetting that calls *inside* the wrapped object don't go through the wrapper. This is also why `@Transactional` sometimes has no effect.

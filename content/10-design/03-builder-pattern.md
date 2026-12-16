---
id: builder-pattern
title: When do you use the builder pattern?
level: medium
java: all versions
---

## Short answer

When an object has many parameters, especially optional ones or several of the same type. The calling code then reads like a description, and `build()` can check everything before the object exists. For a few required values, a constructor or record is enough.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.time.Duration;
import java.util.Objects;

public class BuilderPattern {
    record Request(String url, String method, Duration timeout, int retries) {
        static Builder to(String url) { return new Builder(url); }

        static class Builder {
            private final String url;                       // required, so it's in the constructor
            private String method = "GET";                  // optional, with defaults
            private Duration timeout = Duration.ofSeconds(10);
            private int retries = 0;

            private Builder(String url)      { this.url = Objects.requireNonNull(url); }
            Builder method(String m)         { method = m; return this; }
            Builder timeout(Duration t)      { timeout = t; return this; }
            Builder retries(int n)           { retries = n; return this; }

            Request build() {
                if (method.equals("POST") && retries > 0) throw new IllegalStateException("don't repeat a POST automatically");
                return new Request(url, method, timeout, retries);
            }
        }
    }

    public static void main(String[] args) {
        System.out.println(Request.to("/orders").retries(3).build());
        try {
            Request.to("/orders").method("POST").retries(1).build();
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

```output
Request[url=/orders, method=GET, timeout=PT10S, retries=3]
don't repeat a POST automatically
```

**What it avoids**

- `new Request("/orders", "GET", null, 3, true, false)`, where nobody knows what `true` means
- A long row of constructors with one more parameter each
- An object with setters, which is incomplete for a while and can change at any time

</details>

## Likely follow-ups

- **What does Lombok's `@Builder` do?** It writes this code for you. Required fields aren't checked, unless you add `@NonNull`.
- **What's the downside?** More code, and the compiler doesn't notice if a required value is missing. That's why they belong in the constructor of the builder.

## Common trap

Using a builder for a class with two fields.

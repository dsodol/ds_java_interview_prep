---
id: recursive-generics
title: Why is Enum declared as Enum<E extends Enum<E>>?
level: hard
java: 5 and later
---

## Short answer

It lets methods in the parent class refer to the exact subclass. `compareTo(E other)` then accepts only constants of the same enum. The same idea lets a builder in a parent class return the child's type.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class RecursiveGenerics {
    static abstract class Request<T extends Request<T>> {
        private final StringBuilder log = new StringBuilder();
        protected abstract T self();

        T header(String h) { log.append(h).append(' '); return self(); }
        String show()      { return log.toString().trim(); }
        void add(String s) { log.append(s).append(' '); }
    }

    static class PostRequest extends Request<PostRequest> {
        protected PostRequest self() { return this; }
        PostRequest body(String b)   { add("body=" + b); return this; }
    }

    public static void main(String[] args) {
        System.out.println(new PostRequest().header("json").body("{}").show());
        // Thread.State.NEW.compareTo(java.time.DayOfWeek.MONDAY);   // doesn't compile
        System.out.println(Thread.State.NEW.compareTo(Thread.State.RUNNABLE) < 0);
    }
}
```

```output
json body={}
true
```

If `header` returned plain `Request`, the call to `.body(...)` after it wouldn't compile. With the recursive bound, `header` returns `PostRequest`.

Read `T extends Request<T>` as "`T` is a request type that uses itself as the argument". It isn't a perfect guarantee. Someone could still write `class A extends Request<PostRequest>`.

</details>

## Likely follow-ups

- **What is this pattern called?** A recursive type bound, or sometimes "self type". In C++ a similar idea is called CRTP.
- **Where have you seen it?** In builder hierarchies and fluent test libraries such as AssertJ.

## Common trap

Trying to explain it in the abstract. Show the builder problem first, and the odd declaration makes sense.

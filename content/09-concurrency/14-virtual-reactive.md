---
id: virtual-reactive
title: Do virtual threads replace reactive programming?
level: medium
java: 21 and later
---

## Short answer

For many applications, yes. If you only used it to serve many waiting requests with few threads, virtual threads give you that with simple code. Reactive libraries are still good for streams of data, backpressure and complex combinations of events.

<details>
<summary><strong>Deep dive</strong></summary>

**The same task in two styles:** load a user, then the orders.

```
Reactive:   return users.findById(id)
                    .flatMap(u -> orders.findByUser(u).collectList().map(list -> new Page(u, list)));

Virtual:    User u = users.findById(id);
            return new Page(u, orders.findByUser(u));
```

| | Reactive (WebFlux, Reactor) | Virtual threads |
|---|---|---|
| Code style | Chains of operators | Normal code that waits |
| Stack traces and debugging | Difficult | Normal |
| Libraries | Must not block, such as R2DBC | Any, also JDBC and JPA |
| Backpressure | Built in | With a limited queue or a semaphore |
| Streams of events | Very good | More work by hand |
| Learning curve | Steep | Small |

**The weak point of reactive code** is a single blocking call on an event loop thread. It stops all other requests on that thread. With virtual threads, blocking is fine.

**When would you stay with reactive?** If a project uses it successfully, there's usually no reason to rewrite it. It's also a good fit for server-sent events, for combining several live sources, and where backpressure across a network matters.

</details>

## Likely follow-ups

- **What is backpressure?** The receiver tells the sender how much it can take, so that it isn't flooded.
- **Can the two be combined?** Yes. Spring MVC on virtual threads can use the reactive `WebClient` or the simpler `RestClient`.

## Common trap

Declaring one side dead. Say which problem each solves and what the project already uses.

---
id: spring-webflux
title: What are Spring WebFlux, Mono and Flux?
level: medium
java: 17 and later
---

## Short answer

WebFlux is Spring's reactive web framework. A few threads serve many connections, because nothing is allowed to block. A `Mono` delivers at most one value, a `Flux` any number. Nothing runs until someone subscribes.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import reactor.core.publisher.*;
import java.time.Duration;
import java.util.List;

public class SpringWebflux {
    static Mono<String> user(int id)         { return id == 0 ? Mono.error(new IllegalStateException("no user")) : Mono.just("user" + id); }
    static Flux<String> orders(String user)  { return Flux.just(user + "-a", user + "-b", user + "-c"); }

    public static void main(String[] args) {
        Mono<String> lazy = Mono.fromSupplier(() -> { System.out.println("working"); return "done"; });
        System.out.println("nothing has happened yet");
        System.out.println(lazy.block());                                         // block() only in tests and examples

        List<String> result = user(1).flatMapMany(u -> orders(u)).filter(o -> !o.endsWith("b")).map(String::toUpperCase).collectList().block();
        System.out.println(result);

        System.out.println(user(0).onErrorReturn("guest").block());
        System.out.println(Mono.zip(user(1), user(2), (a, b) -> a + "+" + b).block());
        System.out.println(Flux.interval(Duration.ofMillis(5)).take(3).collectList().block());
        Flux.range(1, 100).limitRate(10).take(2).subscribe(n -> System.out.print(n + " "));
        System.out.println();
    }
}
```

```output
nothing has happened yet
working
done
[USER1-A, USER1-C]
guest
user1+user2
[0, 1, 2]
1 2 
```

| | Spring MVC | Spring WebFlux |
|---|---|---|
| Threads | One per request | A few for all |
| Server | Tomcat, Jetty | Netty and others |
| Database | JDBC, JPA | R2DBC, MongoDB reactive |
| HTTP client | `RestClient` | `WebClient` |
| Test | `MockMvc` | `WebTestClient` |
| Good for | Nearly everything, also with virtual threads | Streams of data, gateways, very many connections |

**Backpressure:** the receiver asks for as much as it can handle, for example with `limitRate`.

**The most important rule:** never block. One JDBC call on an event loop thread holds up all the other requests there. If you can't avoid it, move it with `subscribeOn(Schedulers.boundedElastic())`.

</details>

## Likely follow-ups

- **Can you use both in one application?** You choose either MVC or WebFlux. But `WebClient` also works in an MVC application.
- **Is it faster?** A single request isn't. It needs fewer threads for many waiting requests. Since virtual threads, that's less of an advantage.

## Common trap

Calling a method that returns a `Mono` and ignoring the result. Without a subscription, nothing is done at all.

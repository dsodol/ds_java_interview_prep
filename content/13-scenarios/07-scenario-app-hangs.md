---
id: scenario-app-hangs
title: The application is running but no longer answers. How do you proceed?
level: medium
java: any
---

## Short answer

Take three thread dumps ten seconds apart, before anyone restarts it. Look at what the request threads are doing. Usually they're all waiting for the same thing: a lock, a connection, or another service without a timeout.

<details>
<summary><strong>Deep dive</strong></summary>

**What the dumps tell you**

| Picture | Meaning | Fix |
|---|---|---|
| `Found one Java-level deadlock` | Deadlock | Always take the locks in the same order |
| Many `BLOCKED` on the same address | Fight over one lock. Find the thread that holds it | Shorter locks |
| All in `socketRead` | Another system doesn't answer | Set timeouts |
| All in `HikariPool.getConnection` | No connections left | Shorter transactions |
| All idle, waiting for work | Requests don't arrive | Look at the network and the load balancer |
| Very few threads make progress | The JVM is collecting garbage all the time | Look at the memory |

**The most common cause is a missing timeout.** The classic `HttpURLConnection` waits forever by default, and so do many JDBC drivers. One slow partner is enough: every request that calls it occupies a thread. After a few minutes, all threads are in use, and pages that don't need the partner fail too.

```java
import java.io.IOException;
import java.net.*;
import java.net.http.*;
import java.time.Duration;

public class ScenarioAppHangs {
    public static void main(String[] args) throws Exception {
        try (ServerSocket silent = new ServerSocket(0, 50, InetAddress.getLoopbackAddress())) {    // accepts, never answers
            HttpClient client = HttpClient.newBuilder().proxy(HttpClient.Builder.NO_PROXY).connectTimeout(Duration.ofSeconds(1)).build();
            HttpRequest request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + silent.getLocalPort()))
                    .timeout(Duration.ofMillis(200)).build();
            try {
                client.send(request, HttpResponse.BodyHandlers.ofString());
            } catch (HttpTimeoutException e) {
                System.out.println("gave up after 200 ms, the thread is free again");
            }
        }
    }
}
```

```output
gave up after 200 ms, the thread is free again
```

**Two different timeouts:** connecting should take a second at most. How long to wait for the *answer* depends on the service. You need both.

</details>

## Likely follow-ups

- **How do you keep one slow partner from blocking everything?** Timeouts, a limit on calls at the same time (bulkhead), and a circuit breaker.
- **Why did the health check stay green?** It probably runs on another port or thread. Let the readiness check use the same path as real requests.

## Common trap

Looking only at the logs. A thread that waits doesn't log anything.

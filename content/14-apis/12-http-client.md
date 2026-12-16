---
id: http-client
title: How do you call an HTTP service from Java?
level: medium
java: 11 and later
---

## Short answer

With `java.net.http.HttpClient`, part of the JDK since Java 11. It supports HTTP/2, timeouts and asynchronous calls. Create one client and reuse it. In Spring, `RestClient` is the usual choice. `RestTemplate` is the older one.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.*;
import java.time.Duration;

public class HttpClientDemo {
    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        server.createContext("/hello", exchange -> {
            byte[] body = ("hi " + exchange.getRequestMethod()).getBytes();
            exchange.sendResponseHeaders(200, body.length);
            try (var out = exchange.getResponseBody()) { out.write(body); }
        });
        server.start();
        String base = "http://127.0.0.1:" + server.getAddress().getPort();

        HttpClient client = HttpClient.newBuilder().proxy(HttpClient.Builder.NO_PROXY).connectTimeout(Duration.ofSeconds(2)).build();
        HttpRequest get = HttpRequest.newBuilder(URI.create(base + "/hello")).timeout(Duration.ofSeconds(5)).build();
        HttpResponse<String> response = client.send(get, HttpResponse.BodyHandlers.ofString());
        System.out.println(response.statusCode() + " " + response.body());

        HttpRequest post = HttpRequest.newBuilder(URI.create(base + "/hello")).POST(HttpRequest.BodyPublishers.ofString("{}")).build();
        System.out.println(client.sendAsync(post, HttpResponse.BodyHandlers.ofString()).thenApply(HttpResponse::body).join());

        HttpRequest missing = HttpRequest.newBuilder(URI.create(base + "/nope")).build();
        System.out.println(client.send(missing, HttpResponse.BodyHandlers.discarding()).statusCode());
        server.stop(0);
    }
}
```

```output
200 hi GET
hi POST
404
```

- **A 404 is not an exception.** Check the status yourself. Only network problems throw an `IOException`.
- **Always set both timeouts.** Without them, a request can wait forever.
- **Reuse the client.** It keeps connections open, which saves setting them up again.

**Below HTTP** there are sockets: `ServerSocket` and `Socket` for TCP, `DatagramSocket` for UDP. TCP delivers everything, in order. UDP just sends, which is faster, but packets can get lost.

</details>

## Likely follow-ups

- **What's the difference between `RestTemplate`, `RestClient` and `WebClient`?** `RestTemplate` is old. `RestClient`, since Spring 6.1, is its modern replacement for blocking code. `WebClient` is for reactive code.
- **What is an HTTP interface client?** You write a Java interface with annotations such as `@GetExchange`, and Spring creates the implementation. OpenFeign works in a similar way.

## Common trap

Creating a new `HttpClient` for each call. Each one starts its own threads and connections.

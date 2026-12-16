---
id: exception-advice
title: How do you handle errors in a REST API?
level: medium
java: all versions
---

## Short answer

With one class marked `@RestControllerAdvice` that maps exceptions to HTTP responses. Return a uniform format such as `ProblemDetail`, log unexpected errors with their stack trace, and never send internal details to the client.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

public class ExceptionAdvice {
    static class OrderNotFound extends RuntimeException {
        OrderNotFound(int id) { super("Order " + id + " doesn't exist"); }
    }

    @RestController static class OrderController {
        @GetMapping("/orders/{id}") String order(@PathVariable int id) {
            if (id == 0) throw new IllegalStateException("password=secret in jdbc url");
            throw new OrderNotFound(id);
        }
    }

    @RestControllerAdvice static class Errors {
        @ExceptionHandler ProblemDetail notFound(OrderNotFound e) {
            return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
        }
        @ExceptionHandler ProblemDetail unexpected(Exception e) {
            // log.error("Unexpected error", e);
            return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong");
        }
    }

    public static void main(String[] args) throws Exception {
        var mvc = MockMvcBuilders.standaloneSetup(new OrderController()).setControllerAdvice(new Errors()).build();
        for (String path : new String[] {"/orders/7", "/orders/0"}) {
            var response = mvc.perform(get(path)).andReturn().getResponse();
            System.out.println(response.getStatus() + " " + response.getContentAsString());
        }
    }
}
```

```output
404 {"detail":"Order 7 doesn't exist","status":404,"title":"Not Found"}
500 {"detail":"Something went wrong","status":500,"title":"Internal Server Error"}
```

`ProblemDetail` follows a standard, RFC 9457. Clients can handle errors from different services the same way. You can add your own fields, such as an error code.

**Which status for what?**

| Situation | Status |
|---|---|
| Input can't be read or is invalid | 400 |
| Not logged in, or not allowed | 401, 403 |
| Doesn't exist | 404 |
| Conflicts with the current state, such as a duplicate | 409 |
| Too many requests | 429 |
| A bug on your side | 500 |
| A service behind you fails or is too slow | 502, 504 |

</details>

## Likely follow-ups

- **How does the client report an error to you?** Give each request an ID, put it into the logs and the response. Support can then find the right entry.
- **Which handler wins if several match?** The one with the most specific exception type.

## Common trap

Returning 200 with `{"success": false}`. Monitoring, caches and client libraries all take it for a success.

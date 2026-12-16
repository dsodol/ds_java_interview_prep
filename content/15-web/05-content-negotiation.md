---
id: content-negotiation
title: What is content negotiation?
level: medium
java: any
---

## Short answer

The client says in the `Accept` header which format it wants, and the server picks one it can deliver. `Content-Type` says which format the body really has. If nothing fits, the answer is 406. If the server can't read what was sent, it's 415.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

public class ContentNegotiation {
    @RestController static class Report {
        @GetMapping(path = "/report", produces = MediaType.APPLICATION_JSON_VALUE) Map<String, Integer> json() { return Map.of("total", 5); }
        @GetMapping(path = "/report", produces = "text/csv") String csv() { return "total\n5"; }
        @PostMapping(path = "/report", consumes = MediaType.APPLICATION_JSON_VALUE) String create(@RequestBody Map<String, Object> body) { return "ok"; }
    }

    public static void main(String[] args) throws Exception {
        var mvc = MockMvcBuilders.standaloneSetup(new Report()).build();
        for (String accept : new String[] {"application/json", "text/csv", "application/pdf"}) {
            var r = mvc.perform(get("/report").accept(accept)).andReturn().getResponse();
            System.out.println(accept + " -> " + r.getStatus() + " " + r.getContentAsString().replace("\n", "/"));
        }
        System.out.println(mvc.perform(post("/report").contentType("text/plain").content("x")).andReturn().getResponse().getStatus());
    }
}
```

```output
application/json -> 200 {"total":5}
text/csv -> 200 total/5
application/pdf -> 406 
415
```

| Header | Says |
|---|---|
| `Accept` | What I'd like to get |
| `Content-Type` | What I'm sending |
| `Accept-Language` | Preferred languages |
| `Accept-Encoding` | Compression I understand, such as gzip |

**In Spring,** `HttpMessageConverter`s do the conversion. For XML, add the Jackson XML library, and the same objects can be delivered in both formats.

**`Vary: Accept`** in the answer tells caches that the result depends on this header. Without it, a cache may give the CSV to someone who wants JSON.

</details>

## Likely follow-ups

- **What's a *representation*?** One form of a resource. The order is the resource, its JSON and its PDF are two representations.
- **What does `*/*` mean?** "Anything." The server then picks its default.
- **What is a MIME type?** The name of a format, such as `application/json` or `image/png`. It's also called a *media type*.

## Common trap

Forgetting `Content-Type` when testing with `curl`. With `-d`, it sends `application/x-www-form-urlencoded`, and the answer is 415.

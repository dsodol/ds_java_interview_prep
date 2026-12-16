---
id: http-caching
title: How does HTTP caching with ETag and Cache-Control work?
level: medium
java: any
---

## Short answer

`Cache-Control` says how long an answer may be reused. After that, the client asks with the `ETag` whether anything has changed. If not, the server answers 304 without a body. The same ETag also prevents lost updates with `If-Match`.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import java.time.Duration;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

public class HttpCaching {
    @RestController static class ProductController {
        private String text = "tea";
        private int version = 1;

        @GetMapping("/product") ResponseEntity<String> read() {
            return ResponseEntity.ok().eTag("v" + version).cacheControl(CacheControl.maxAge(Duration.ofSeconds(60))).body(text);
        }
        @PutMapping("/product") ResponseEntity<Void> change(@RequestHeader("If-Match") String expected, @RequestBody String newText) {
            if (!expected.equals("\"v" + version + "\"")) return ResponseEntity.status(HttpStatus.PRECONDITION_FAILED).build();
            text = newText;
            version++;
            return ResponseEntity.noContent().build();
        }
    }

    public static void main(String[] args) throws Exception {
        var mvc = MockMvcBuilders.standaloneSetup(new ProductController()).build();
        var first = mvc.perform(get("/product")).andReturn().getResponse();
        String tag = first.getHeader("ETag");
        System.out.println(first.getStatus() + " " + tag + " " + first.getHeader("Cache-Control"));

        var again = mvc.perform(get("/product").header("If-None-Match", tag)).andReturn().getResponse();
        System.out.println(again.getStatus() + " [" + again.getContentAsString() + "]");

        System.out.println(mvc.perform(put("/product").header("If-Match", tag).content("coffee")).andReturn().getResponse().getStatus());
        System.out.println(mvc.perform(put("/product").header("If-Match", tag).content("water")).andReturn().getResponse().getStatus());
    }
}
```

```output
200 "v1" max-age=60
304 []
204
412
```

The last request fails with 412, because someone changed the product in between. That's optimistic locking over HTTP.

| `Cache-Control` | Meaning |
|---|---|
| `max-age=60` | Reuse for 60 seconds |
| `no-cache` | Store it, but ask each time |
| `no-store` | Don't store it, for personal data |
| `private` | Only the browser, no shared cache |
| `immutable` | Never changes. For files with a version in the name |

**For JavaScript and CSS:** put a hash in the file name and cache for a year. A new version has a new name.

</details>

## Likely follow-ups

- **What is a CDN?** A network of caches close to the users. It follows the same headers.
- **`ETag` or `Last-Modified`?** The time is simpler but only exact to the second. An ETag notices every change.

## Common trap

Reading `no-cache` as "don't cache". It means "ask first". To forbid storing, use `no-store`.

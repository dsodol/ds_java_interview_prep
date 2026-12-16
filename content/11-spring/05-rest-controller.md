---
id: rest-controller
title: How do you build a REST endpoint with Spring?
level: easy
java: all versions
---

## Short answer

A class with `@RestController`, and methods with `@GetMapping`, `@PostMapping` and so on. Values come from the path with `@PathVariable`, from the query with `@RequestParam`, and from the JSON body with `@RequestBody`. The return value is written as JSON.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.http.*;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

public class RestControllerDemo {
    record NewBook(String title) {}
    record Book(int id, String title) {}

    @RestController @RequestMapping("/books")
    static class BookController {
        private final Map<Integer, Book> books = new TreeMap<>(Map.of(1, new Book(1, "Dune")));

        @GetMapping("/{id}")
        ResponseEntity<Book> one(@PathVariable int id) {
            return ResponseEntity.of(Optional.ofNullable(books.get(id)));
        }

        @PostMapping
        ResponseEntity<Book> create(@RequestBody NewBook request) {
            Book book = new Book(books.size() + 1, request.title());
            books.put(book.id(), book);
            return ResponseEntity.created(URI.create("/books/" + book.id())).body(book);
        }
    }

    public static void main(String[] args) throws Exception {
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new BookController()).build();
        var found = mvc.perform(get("/books/1")).andReturn().getResponse();
        System.out.println(found.getStatus() + " " + found.getContentAsString());
        System.out.println(mvc.perform(get("/books/9")).andReturn().getResponse().getStatus());
        var created = mvc.perform(post("/books").contentType(MediaType.APPLICATION_JSON).content("{\"title\":\"Emma\"}")).andReturn().getResponse();
        System.out.println(created.getStatus() + " " + created.getHeader("Location"));
    }
}
```

```output
200 {"id":1,"title":"Dune"}
404
201 /books/2
```

| Method | For | Repeating it is harmless (idempotent) | Usual status |
|---|---|---|---|
| `GET` | Reading | Yes | 200 |
| `POST` | Creating | No | 201 with `Location` |
| `PUT` | Replacing completely | Yes | 200 or 204 |
| `PATCH` | Changing a part | Not necessarily | 200 |
| `DELETE` | Removing | Yes | 204 |

**Don't return JPA entities.** Use a separate class for the API. Otherwise each change to the database also changes your interface, private fields may get out, and lazy loading runs during JSON conversion.

</details>

## Likely follow-ups

- **What's the difference between 401 and 403?** 401: we don't know who you are. 403: we know, but you aren't allowed.
- **How do you validate input?** With `@Valid` on the parameter and annotations such as `@NotBlank` on the fields. Spring then answers 400 for invalid data.

## Common trap

Putting verbs in the address, such as `/createBook`. The verb is the HTTP method.

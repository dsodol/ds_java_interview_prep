---
id: spring-validation
title: How do you validate input in Spring?
level: medium
java: all versions
---

## Short answer

Put constraints such as `@NotBlank` and `@Email` on the fields of the request class, and `@Valid` on the parameter. Invalid input leads to a 400 before your code runs. In an `@ExceptionHandler`, you turn the errors into a clear answer.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import jakarta.validation.*;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

public class SpringValidation {
    record Signup(@NotBlank String name, @Email String email, @Min(18) int age) {}

    @RestController static class SignupController {
        @PostMapping("/signup") String signup(@Valid @RequestBody Signup s) { return "welcome " + s.name(); }
    }
    @RestControllerAdvice static class Errors {
        @ResponseStatus(HttpStatus.BAD_REQUEST)
        @ExceptionHandler Map<String, String> invalid(MethodArgumentNotValidException e) {
            Map<String, String> fields = new TreeMap<>();
            e.getBindingResult().getFieldErrors().forEach(f -> fields.put(f.getField(), f.getDefaultMessage()));
            return fields;
        }
    }

    public static void main(String[] args) throws Exception {
        Locale.setDefault(Locale.ENGLISH);
        var mvc = MockMvcBuilders.standaloneSetup(new SignupController()).setControllerAdvice(new Errors()).build();
        for (String json : List.of("{\"name\":\"Ada\",\"email\":\"ada@x.com\",\"age\":36}", "{\"name\":\" \",\"email\":\"nope\",\"age\":5}")) {
            var r = mvc.perform(post("/signup").contentType(MediaType.APPLICATION_JSON).content(json)).andReturn().getResponse();
            System.out.println(r.getStatus() + " " + r.getContentAsString());
        }
    }
}
```

```output
200 welcome Ada
400 {"age":"must be greater than or equal to 18","email":"must be a well-formed email address","name":"must not be blank"}
```

**Details that are often asked**

- `@NotNull` forbids only `null`, `@NotEmpty` also an empty text, `@NotBlank` also spaces.
- **Most constraints accept `null`.** `@Email` is fine with a missing address. Add `@NotNull` if it's required.
- Nested objects are only checked if the field has `@Valid`.
- For server-side pages, add a `BindingResult` parameter right after the form. Then no exception is thrown, and you show the form again.
- For service methods, put `@Validated` on the class.

**Your own constraint** is an annotation plus a class that implements `ConstraintValidator`.

**Validation isn't everything.** "The name isn't empty" belongs here. "The customer has enough credit" is a business rule and belongs in the service. And the most important rules also belong in the database as constraints.

</details>

## Likely follow-ups

- **Why validate on the server if the browser already does?** Anyone can send a request without your page.
- **How do you have different rules for creating and changing?** With two request classes. Validation groups also work, but are harder to understand.

## Common trap

Adding the annotations but forgetting `@Valid`. Nothing is checked, and nothing tells you.

---
id: spring-testing
title: How do you test a Spring Boot application?
level: medium
java: all versions
---

## Short answer

Test logic with plain JUnit and no Spring. Use test slices for one layer: `@WebMvcTest` for controllers, `@DataJpaTest` for queries. Use `@SpringBootTest` for a few tests of the whole application, with a real database in Testcontainers.

<details>
<summary><strong>Deep dive</strong></summary>

| | Loads | Use it for |
|---|---|---|
| No Spring | Nothing | Business logic. Most of your tests |
| `@WebMvcTest(OrderController.class)` | Only the web layer | Addresses, JSON, validation, error responses |
| `@DataJpaTest` | Only JPA and the database | Your own queries and mappings |
| `@SpringBootTest` | Everything | Do the parts fit together? |

**A test of the web layer**

```
@WebMvcTest(OrderController.class)
class OrderControllerTest {
    @Autowired MockMvc mvc;
    @MockitoBean OrderService service;

    @Test void returns404ForUnknownOrder() throws Exception {
        when(service.find(7)).thenReturn(Optional.empty());
        mvc.perform(get("/orders/7")).andExpect(status().isNotFound());
    }
}
```

**Why test suites get slow:** Spring keeps a started context and reuses it for tests with the *same configuration*. Every different combination of `@MockitoBean`, profiles or properties starts a new one. So use one common base class, and avoid `@DirtiesContext`.

**`@Transactional` on a test** rolls everything back at the end, which is handy. But it also hides errors: lazy loading works in the test and fails in production, and constraints may never be checked because nothing is written. Call `flush()` before you check.

</details>

## Likely follow-ups

- **Why not H2 for tests?** Your production database understands other SQL and behaves differently with locks and types. With `@ServiceConnection`, a Testcontainer takes one line of code.
- **How do you replace another HTTP service?** With WireMock or `MockRestServiceServer`. That also tests your timeouts and how you handle errors.
- **How do you compare JSON in a test?** With JSONAssert or `MockMvc`'s `content().json(...)`. Both ignore the order of the fields and, if you want, additional ones.

## Common trap

Using `@SpringBootTest` for everything. The tests are then slow, and people stop running them.

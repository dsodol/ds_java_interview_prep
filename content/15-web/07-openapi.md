---
id: openapi
title: How do you document a REST API?
level: easy
java: any
---

## Short answer

With OpenAPI, a standard description in YAML or JSON. From it you get readable pages with Swagger UI, clients in many languages, and tests. In Spring, springdoc creates the description from your controllers.

<details>
<summary><strong>Deep dive</strong></summary>

```
paths:
  /orders/{id}:
    get:
      summary: Find an order
      parameters:
        - { name: id, in: path, required: true, schema: { type: integer } }
      responses:
        '200': { description: The order }
        '404': { description: No such order }
```

**Swagger or OpenAPI?** The specification used to be called Swagger. Since version 3, it's OpenAPI. Swagger is now the name of tools for it, such as Swagger UI, where you can try out the API in the browser.

**With Spring Boot,** add `springdoc-openapi-starter-webmvc-ui`. The description is then at `/v3/api-docs` and the pages at `/swagger-ui.html`. Add details with `@Operation` and `@ApiResponse`.

| Code first | Contract first |
|---|---|
| The description is created from the code | The code is created from the description |
| Quick, always up to date | Teams can agree before anyone programs |
| The design happens by the way | More planning |

**Good documentation also has:** an example for each call, all possible errors, how to log in, limits, and a list of changes.

**Protect it:** turn Swagger UI off in production, or put it behind a login, if the API isn't public.

</details>

## Likely follow-ups

- **How do you notice breaking changes?** Compare the new description with the old one in the build, for example with openapi-diff.
- **And for events?** AsyncAPI is the counterpart for Kafka and similar systems.

## Common trap

Writing the documentation by hand in a wiki. After a few weeks, it no longer matches.

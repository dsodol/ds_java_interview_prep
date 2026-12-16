---
id: cors
title: What is CORS, and why does the browser block your request?
level: medium
java: any
---

## Short answer

A browser doesn't let a page read answers from another origin (scheme, host and port) unless that server allows it with headers such as `Access-Control-Allow-Origin`. It's a rule of the browser. `curl` and other servers don't care about it.

<details>
<summary><strong>Deep dive</strong></summary>

**What happens**

1. The page at `https://shop.example` calls `https://api.example`.
2. For anything but simple requests, the browser first asks with `OPTIONS`. This is the *preflight*.
3. The server answers which origins, methods and headers are allowed.
4. If it fits, the browser sends the real request.

```
OPTIONS /orders                              204 No Content
Origin: https://shop.example                 Access-Control-Allow-Origin: https://shop.example
Access-Control-Request-Method: PUT           Access-Control-Allow-Methods: GET, PUT
Access-Control-Request-Headers: Authorization   Access-Control-Allow-Headers: Authorization
                                             Access-Control-Max-Age: 3600
```

**In Spring:** `@CrossOrigin(origins = "https://shop.example")` on a controller, or centrally in a `WebMvcConfigurer`. With Spring Security, also turn on `http.cors(withDefaults())`. Otherwise the security filter rejects the preflight, because it carries no login.

**CORS doesn't protect your API.** It protects the *users*: a foreign page can't read their data with their cookies. Anyone can call the API directly.

| | CORS | CSRF |
|---|---|---|
| About | Reading answers from another origin | Triggering actions with someone's cookie |
| Solution | Headers from the server | A token, or `SameSite` cookies |

**Never combine** "allow all origins" with "send cookies". Browsers refuse `*` with cookies. Some servers work around this by repeating any origin, and that's a security hole.

</details>

## Likely follow-ups

- **Why does it work in Postman but not in the browser?** Postman isn't a browser and doesn't check.
- **How can you avoid CORS altogether?** Deliver the page and the API from the same origin, for example through a gateway.

## Common trap

Setting `mode: 'no-cors'` in the JavaScript. The request is sent, but you still can't read the answer.

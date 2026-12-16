---
id: http-basics
title: What happens in an HTTP request, and which methods and status codes should you know?
level: easy
java: any
---

## Short answer

The client sends a method, a path, headers and perhaps a body. The server answers with a status code, headers and a body. `GET` reads, `POST` creates, `PUT` replaces, `PATCH` changes a part, `DELETE` removes. 2xx means success, 3xx go elsewhere, 4xx your mistake, 5xx ours.

<details>
<summary><strong>Deep dive</strong></summary>

```
POST /orders HTTP/1.1                       HTTP/1.1 201 Created
Host: shop.example                          Location: /orders/17
Content-Type: application/json              Content-Type: application/json
Accept: application/json
Authorization: Bearer eyJ...                {"id": 17, "item": "tea"}

{"item": "tea"}
```

| Code | Meaning |
|---|---|
| 200, 201, 202, 204 | OK, created, accepted for later, no content |
| 301, 302, 304 | Moved for good, moved for now, not changed since last time |
| 400, 401, 403, 404 | Bad input, not logged in, not allowed, not found |
| 405, 409, 415, 422, 429 | Wrong method, conflict, unknown format, invalid content, too many requests |
| 500, 502, 503, 504 | Bug, bad answer from behind, overloaded, timeout behind |

**Safe and idempotent**

- *Safe:* changes nothing on the server: `GET`, `HEAD`, `OPTIONS`.
- *Idempotent:* several identical requests have the same effect as one: the safe ones plus `PUT` and `DELETE`. `POST` isn't, so you can't simply repeat it.

A second `DELETE` may answer 404. It's still idempotent, because the *state* of the server is the same.

**HTTP versions:** 1.1 handles one request after the other on a connection. HTTP/2 mixes many on one connection. HTTP/3 uses QUIC over UDP, so a lost packet doesn't stop all of them.

</details>

## Likely follow-ups

- **What's the difference between 401 and 403?** 401: log in first. 403: we know who you are, and you may not.
- **What is `HEAD` for?** Like `GET`, but without the body. Useful to check whether something exists or how large it is.
- **Can a `GET` have a body?** It's not forbidden, but has no defined meaning, and many servers ignore it.

## Common trap

Changing data with a `GET`. Search engines and browsers load such links by themselves.

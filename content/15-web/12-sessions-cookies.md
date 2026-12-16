---
id: sessions-cookies
title: How do sessions and cookies work?
level: medium
java: any
---

## Short answer

HTTP forgets everything between requests. After login, the server creates a session and sends its ID in a cookie. The browser returns it with each request. Mark the cookie as `HttpOnly`, `Secure` and `SameSite`, and change the ID after login.

<details>
<summary><strong>Deep dive</strong></summary>

```
Set-Cookie: SESSION=k3J9x...; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=1800
```

| Attribute | Protects against |
|---|---|
| `HttpOnly` | JavaScript reading it, for example after an XSS attack |
| `Secure` | Sending it without encryption |
| `SameSite=Lax` or `Strict` | Other sites sending it along (CSRF) |
| `Max-Age` | Living forever |

**Several servers**

| Solution | Advantage | Disadvantage |
|---|---|---|
| Sticky sessions: always the same server | Simple | If it fails, its sessions are lost |
| Shared store, such as Redis with Spring Session | Any server can answer | One more system |
| Token on the client (JWT) | Nothing on the server | Hard to revoke |

**Attacks**

- **Session hijacking:** someone steals the ID. HTTPS and `HttpOnly` help.
- **Session fixation:** someone gives you an ID before you log in. So create a new one at login. Spring Security does this.

**Where should a browser keep a JWT?** In an `HttpOnly` cookie rather than in `localStorage`, which any script on the page can read. Then you need protection against CSRF again.

**If cookies are turned off,** old applications put the ID in the address (*URL rewriting*). Don't do that: it ends up in logs and in links that people share.

</details>

## Likely follow-ups

- **When does a session end?** After a time without requests, on logout through `invalidate()`, or when the server restarts without a store.
- **How much belongs in a session?** Little: the user ID and perhaps the language. Everything else is in the database.

## Common trap

Believing that closing the browser ends the session. On the server, it lives until the time is up.

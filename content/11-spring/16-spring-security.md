---
id: spring-security
title: How does Spring Security protect an application?
level: medium
java: all versions
---

## Short answer

A chain of filters runs before your controllers. First it finds out who is calling (authentication), for example from a session or token. Then it checks what they may do (authorization). Without your own rules, Spring Boot locks every endpoint.

<details>
<summary><strong>Deep dive</strong></summary>

**A typical setup for an API**

```
@Bean
SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http
        .authorizeHttpRequests(a -> a
            .requestMatchers("/health").permitAll()
            .requestMatchers("/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated())                 // everything else needs a login
        .oauth2ResourceServer(o -> o.jwt(withDefaults()))
        .sessionManagement(s -> s.sessionCreationPolicy(STATELESS))
        .csrf(c -> c.disable())                             // fine here, see below
        .build();
}
```

Rules are checked from top to bottom, and the first match counts. Finish with a rule for everything else, so new endpoints are protected by default.

**Session or token?**

| | Session | JWT |
|---|---|---|
| State | On the server | In the token |
| Log out at once | Easy | Hard, the token is valid until it expires |
| Several servers | Need a shared store | No problem |
| Good for | Classic web applications | APIs and several services |

**When is CSRF a concern?** If the browser sends the login by itself, as it does with cookies. Another website could then trigger actions in your user's name. If the client adds a token in the `Authorization` header, that can't happen.

**Passwords** are stored with a slow hash function such as bcrypt or Argon2, never encrypted or in plain text.

**Checks on methods:** `@PreAuthorize("#userId == authentication.name")` protects the business logic too, not only the address. Checking whether *this* user may see *this* order is often forgotten, and it's one of the most common security holes in APIs.

</details>

## Likely follow-ups

- **What is inside a JWT?** A header, claims such as user and expiry, and a signature. Anyone can *read* it. The signature only stops changes. So put no secrets in it.
- **What's the difference between OAuth 2 and OpenID Connect?** OAuth 2 gives an application limited access. OpenID Connect adds who the user is.

## Common trap

Mixing up the two words. *Authentication*: who are you? *Authorization*: what may you do?

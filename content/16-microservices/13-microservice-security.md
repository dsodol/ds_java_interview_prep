---
id: microservice-security
title: How do you handle login and permissions across microservices?
level: medium
java: any
---

## Short answer

A central service, such as Keycloak, handles the login and issues a signed JWT. Each service checks the signature with the public key, without asking anyone. Services call each other with tokens of their own or with mTLS.

<details>
<summary><strong>Deep dive</strong></summary>

```
1. user ──► login (Keycloak) ──► JWT, valid for 10 minutes
2. user ──► gateway ──► orders: checks signature, issuer, audience, expiry
3. orders ──► payments: passes the token on, or uses its own
```

| Question | Who answers it |
|---|---|
| Who is it? | The login service |
| Is the token genuine and still valid? | Gateway and each service |
| May this role do that? | The service |
| Does this order belong to this user? | Only the service that has the order |

**In Spring:** `spring-boot-starter-oauth2-resource-server` and the address of the issuer are enough. Boot fetches the public keys itself.

**Short tokens, long refresh tokens:** an access token can't be called back, so it lives for a few minutes. The refresh token gets a new one and can be blocked.

**OAuth 2 flows to know**

| Flow | For |
|---|---|
| Authorization code with PKCE | People, in web and mobile apps |
| Client credentials | Service to service, without a user |

**Zero trust:** don't trust a request just because it comes from inside the network. One hacked service shouldn't open all the others.

**Passwords and keys** belong in a vault with automatic renewal, and not in the code or the image.

</details>

## Likely follow-ups

- **How do you lock out a user immediately?** With short tokens and a list of blocked ones for the rest of their time.
- **What do you check in a JWT?** Signature, algorithm, issuer, audience and expiry. Never accept the algorithm `none`.

## Common trap

Checking only at the gateway. Anyone who gets inside can then call everything.

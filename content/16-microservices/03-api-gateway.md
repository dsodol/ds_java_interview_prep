---
id: api-gateway
title: What is an API gateway?
level: medium
java: any
---

## Short answer

One entrance for all clients in front of many services. It forwards requests to the right one and handles what all of them need: login, rate limits, TLS, CORS and logging. It should contain no business logic.

<details>
<summary><strong>Deep dive</strong></summary>

```
web, app ──► gateway ──┬──► orders
                       ├──► payments
                       └──► customers
```

| Task | Why at the gateway |
|---|---|
| Routing | Clients don't need to know the services |
| Checking the token | Once, and not in each service in a different way |
| Rate limits | Protects everything behind it |
| TLS, CORS, compression | Configured in one place |
| Trace ID | Created where the request comes in |
| Old paths | Can be redirected to new services |

**A route in Spring Cloud Gateway**

```
spring.cloud.gateway.server.webmvc.routes:
  - id: orders
    uri: http://orders:8080
    predicates: [ Path=/api/orders/** ]
    filters:    [ StripPrefix=1 ]
```

**The risk:** if it's down, everything is down. So run several instances, keep it simple, and measure it well.

**Services should still check** what a user may do. The gateway knows *who* it is. Only the order service knows whether the order belongs to them.

**Backend for frontend:** a gateway of its own for each kind of client, for example one for the app that collects data from several services.

</details>

## Likely follow-ups

- **What's the difference from a load balancer?** A load balancer spreads requests over equal instances. A gateway decides by content which service is meant.
- **What products are there?** Spring Cloud Gateway, Kong, Envoy, and those of the cloud providers.

## Common trap

Collecting more and more logic in the gateway. It then becomes a monolith that every team has to change.

---
id: rest-principles
title: What makes an API RESTful?
level: easy
java: any
---

## Short answer

It's built around resources with their own addresses, uses HTTP methods and status codes as intended, and is stateless: each request carries everything the server needs. The client works with representations of the resource, mostly JSON.

<details>
<summary><strong>Deep dive</strong></summary>

**The principles of REST**

| Principle | Meaning |
|---|---|
| Client and server | Separate, so both can change independently |
| Stateless | The server keeps no session between requests |
| Cacheable | Answers say whether they may be cached |
| Uniform interface | Resources, methods and formats work the same everywhere |
| Layered | There may be proxies and gateways in between |

**Why stateless?** Any server can answer any request. You can add servers, or restart one, without anyone losing their session. Data such as a shopping cart is stored in the database, not in the memory of one server.

**Naming resources**

| Good | Less good |
|---|---|
| `GET /orders/17` | `GET /getOrder?id=17` |
| `GET /customers/5/orders` | `GET /ordersOfCustomer5` |
| `POST /orders` | `POST /createOrder` |
| `GET /orders?status=open&sort=-created` | `POST /searchOpenOrders` |

Use nouns in the plural, small letters and hyphens. The verb is the method. For actions that don't fit, such as "cancel an order", `POST /orders/17/cancellation` is a good compromise.

**The Richardson model** describes how RESTful an API is: 0 one address for everything, 1 resources, 2 HTTP methods and status codes, 3 links in the answers. Most APIs reach level 2.

</details>

## Likely follow-ups

- **What is the difference between REST and HTTP?** HTTP is a protocol. REST is a style of designing APIs, usually with HTTP.
- **Is a JWT stateless?** Yes, if the server doesn't look anything up. Once you keep a list of revoked tokens, you have state again.

## Common trap

"REST means JSON over HTTP." An API with `POST /doEverything` sends JSON too.

---
id: graphql-grpc
title: When would you use GraphQL or gRPC instead of REST?
level: medium
java: any
---

## Short answer

With GraphQL, the client asks for exactly the fields it needs in one request, which is good for frontends with many views. gRPC sends compact binary messages over HTTP/2 with a fixed contract, and is good between services. REST stays the simplest choice for public APIs.

<details>
<summary><strong>Deep dive</strong></summary>

| | REST | GraphQL | gRPC |
|---|---|---|---|
| Format | Usually JSON | JSON | Protocol Buffers, binary |
| Contract | OpenAPI | Schema | `.proto` file |
| Who decides about the data | The server | The client | The server |
| In the browser | Simple | Simple | Only through a proxy |
| Caching | With HTTP | Difficult, everything is `POST` | No |
| Streams | Limited | Subscriptions | In both directions |
| Good for | Public APIs | Frontends with varying needs | Fast calls between services |

```
# GraphQL: one request, exactly these fields
{ order(id: 17) { total customer { name } } }

// gRPC: the contract
service Orders { rpc GetOrder (OrderRequest) returns (Order); }
```

**What REST is criticized for:** too much data (*over-fetching*), or many calls for one page (*under-fetching*).

**The price of GraphQL:** the N+1 problem moves to the server, where a `DataLoader` collects the calls. Very deep queries can overload it, so you need limits. Errors arrive with status 200.

**The price of gRPC:** you can't read the messages without tools, and load balancers must understand HTTP/2.

**For sending from server to browser,** there are also *server-sent events* (one direction, simple) and *WebSockets* (both directions).

</details>

## Likely follow-ups

- **How do you change a `.proto` file safely?** Never reuse or change the numbers of the fields. New fields are fine.
- **What is a *backend for frontend*?** A small API for one client, such as the mobile app, that collects data from several services. Often a simpler answer than GraphQL.

## Common trap

Choosing a technology for its speed without measuring. Between services, the database usually takes most of the time.

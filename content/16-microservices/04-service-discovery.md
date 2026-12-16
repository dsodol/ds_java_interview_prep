---
id: service-discovery
title: How do services find each other?
level: medium
java: any
---

## Short answer

Instances come and go, and so do their addresses. A registry keeps the current list. With client-side discovery, the caller asks the registry and picks one. With server-side discovery, it calls a fixed name, and a load balancer picks. Kubernetes works the second way.

<details>
<summary><strong>Deep dive</strong></summary>

| | Client-side | Server-side |
|---|---|---|
| Who picks the instance | The caller | A load balancer or the platform |
| Example | Eureka with Spring Cloud LoadBalancer | Kubernetes `Service`, AWS load balancer |
| Advantage | No station in between | The caller needs no extra library |
| Disadvantage | Logic in every client and language | One more component |

**In Kubernetes,** you simply call `http://orders:8080`. DNS turns the name into a stable address, and Kubernetes sends the request to a Pod that's ready.

**How does the registry know who's alive?** Instances send a sign of life (*heartbeat*), or the platform asks them through a health check. There's always a gap: an instance can be down and still be in the list for some seconds. That's why clients also need timeouts and retries.

**Ways to choose an instance:** in turn (*round robin*), the one with the fewest open requests, or by distance.

</details>

## Likely follow-ups

- **What happens with gRPC in Kubernetes?** A connection stays open, so all requests go to the same Pod. You need balancing in the client or a service mesh.
- **What if the registry is down?** Clients continue with their last known list. Eureka is built for this.

## Common trap

Building in IP addresses. After the next release, they're different.

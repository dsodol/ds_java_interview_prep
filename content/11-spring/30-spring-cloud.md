---
id: spring-cloud
title: What does Spring Cloud offer?
level: medium
java: all versions
---

## Short answer

Building blocks for systems with many services: Config for central settings, Gateway as the entrance, OpenFeign for calling other services, a load balancer, Eureka for finding them, and circuit breakers through Resilience4j. In Kubernetes, the platform already does some of this.

<details>
<summary><strong>Deep dive</strong></summary>

| Task | Spring Cloud | In Kubernetes |
|---|---|---|
| Finding services | Eureka, Consul | `Service` and DNS |
| Central settings | Config Server | `ConfigMap`, `Secret` |
| Spreading requests | Spring Cloud LoadBalancer | `Service` |
| Entrance | Spring Cloud Gateway | Ingress, Gateway API |
| Circuit breaker | Spring Cloud Circuit Breaker with Resilience4j | A service mesh such as Istio, or still in the code |
| Calling services | OpenFeign, or HTTP interfaces in Spring | – |
| Messages | Spring Cloud Stream for Kafka and RabbitMQ | – |

**A client with OpenFeign** is only an interface:

```
@FeignClient(name = "inventory", url = "${inventory.url}")
interface InventoryClient {
    @GetMapping("/stock/{sku}")
    Stock stock(@PathVariable String sku);
}
```

Spring itself offers nearly the same with `@HttpExchange`, and OpenFeign is no longer being extended with new features.

**Measuring:** Micrometer is for metrics what SLF4J is for logs: one interface, and behind it Prometheus, Datadog and others. Micrometer Tracing passes the trace ID on from service to service.

**Eureka in two sentences:** each service registers itself and sends a sign of life every 30 seconds. Clients get the list and choose an instance themselves.

</details>

## Likely follow-ups

- **Do you need Spring Cloud with Kubernetes?** Often only parts of it, such as the gateway or the circuit breaker. Two systems for the same task cause confusion.
- **How do versions fit together?** Each Spring Cloud release train supports certain Spring Boot versions. Use its BOM.

## Common trap

Listing the names from memory. Say which problem each one solves.

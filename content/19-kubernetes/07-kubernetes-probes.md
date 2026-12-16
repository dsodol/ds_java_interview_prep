---
id: kubernetes-probes
title: What are liveness, readiness and startup probes?
level: medium
java: any
---

## Short answer

Kubernetes asks the container regularly how it is. If liveness fails, the container is restarted. If readiness fails, it only stops getting requests. The startup probe gives slow applications time before the others begin. Never check the database in the liveness probe.

<details>
<summary><strong>Deep dive</strong></summary>

| Probe | Question | If it fails |
|---|---|---|
| Startup | Have you finished starting? | Keeps waiting, later a restart |
| Liveness | Are you stuck forever? | Restart |
| Readiness | Can you take requests now? | No requests until it's fine again |

```
startupProbe:
  httpGet: { path: /actuator/health/liveness, port: 8080 }
  periodSeconds: 5
  failureThreshold: 30          # up to 150 seconds to start
livenessProbe:
  httpGet: { path: /actuator/health/liveness, port: 8080 }
readinessProbe:
  httpGet: { path: /actuator/health/readiness, port: 8080 }
```

**Why no database in liveness?** If the database is gone for a minute, Kubernetes would restart all Pods at once. That doesn't bring the database back, and now all of them start cold and at the same time.

**And in readiness?** Be careful there too. If all Pods depend on the same database, all of them disappear from the Service, and users get a connection error in place of a helpful message.

**Shutting down cleanly**

1. The Pod is removed from the Service, and at the same time gets `SIGTERM`.
2. Because both happen at once, a few requests may still arrive. A short wait in a `preStop` hook helps.
3. Spring Boot finishes running requests (`server.shutdown=graceful`, the default since 3.4).
4. After `terminationGracePeriodSeconds` (30), it's killed.

</details>

## Likely follow-ups

- **Why not simply give liveness a long initial delay?** Then a real problem later is noticed no faster, and a slow start is still killed. The startup probe is made for this.
- **What should liveness check?** Whether the process itself can answer. Nothing else.

## Common trap

Setting the timeout to one second. During a longer garbage collection, healthy Pods are restarted, and the load on the others rises.

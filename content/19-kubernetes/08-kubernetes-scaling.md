---
id: kubernetes-scaling
title: How do scaling and updates without downtime work in Kubernetes?
level: medium
java: any
---

## Short answer

The Horizontal Pod Autoscaler changes the number of Pods by CPU use or other metrics. In a rolling update, new Pods start step by step, and old ones end only when the new ones are ready. If something goes wrong, `kubectl rollout undo` goes back.

<details>
<summary><strong>Deep dive</strong></summary>

```
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: shop }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: shop }
  minReplicas: 3
  maxReplicas: 12
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 60 } }
```

The percentage refers to the *request*, not to the limit. Without a CPU request, this can't work.

| Kind of scaling | Changes |
|---|---|
| HPA | Number of Pods |
| VPA | Size of the Pods |
| Cluster autoscaler | Number of servers |
| KEDA | Pods by events, such as Kafka lag, also down to zero |

**Ways to release**

| Way | How | Price |
|---|---|---|
| Rolling | Replace step by step | Two versions run at the same time |
| Blue-green | Start the new one completely, then switch | Twice the servers for a while |
| Canary | 5% of requests first, then more | More tooling, such as Argo Rollouts |
| Recreate | Stop the old, start the new | Downtime |

**Two versions at the same time** means that the new one must work with the old database structure, and the other way round. So change it in steps: *expand, migrate, contract*.

**Why scaling is hard for Java:** the first requests are slow until the JIT compiler has done its work. Keep a reserve, and don't react to each small peak. The AOT cache shortens the start.

**More Pods also means more database connections.** 12 Pods with a pool of 10 each need 120.

</details>

## Likely follow-ups

- **What is a PodDisruptionBudget?** It says how many Pods must stay available while servers are being maintained.
- **How do you spread Pods over several servers or zones?** With `topologySpreadConstraints`.

## Common trap

Scaling to more Pods when the database is the bottleneck. That makes it worse.

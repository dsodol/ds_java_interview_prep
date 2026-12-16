---
id: kubernetes-basics
title: What is Kubernetes, and what are Pods, Deployments and Nodes?
level: easy
java: any
---

## Short answer

Kubernetes runs containers on many servers. You describe the state you want, such as "three copies of version 1.4", and it makes sure that stays true. A Pod is the smallest unit with one or more containers. A Deployment manages the copies. A Node is a server.

<details>
<summary><strong>Deep dive</strong></summary>

```
Deployment ──► ReplicaSet ──► Pod, Pod, Pod        spread over several Nodes
```

```
apiVersion: apps/v1
kind: Deployment
metadata: { name: shop }
spec:
  replicas: 3
  selector: { matchLabels: { app: shop } }
  template:
    metadata: { labels: { app: shop } }
    spec:
      containers:
        - name: shop
          image: registry.example/shop:1.4.2
          ports: [{ containerPort: 8080 }]
```

**The parts of a cluster**

| Part | Task |
|---|---|
| API server | The entrance for all commands |
| etcd | Stores the wanted state |
| Scheduler | Chooses a Node for each new Pod |
| Controllers | Compare wanted and real state, and correct it |
| kubelet | Runs on each Node and starts the containers |

**What you get from it:** failed Pods are replaced, new versions arrive without downtime, traffic is spread, and the number of copies adapts.

**Why not create Pods directly?** Nobody replaces such a Pod if it fails.

**When is Kubernetes too much?** For one or two applications, a managed container service or a single server is often enough. Running a cluster is work.

</details>

## Likely follow-ups

- **Why can a Pod have several containers?** For helpers that need to be close to it, such as a log collector (*sidecar*). They share the network and can share files.
- **What's a ReplicaSet?** It keeps the number of copies. You don't use it directly. The Deployment creates one for each version.

## Common trap

Seeing a Pod as a server. It can disappear at any time, and the new one has a different address.

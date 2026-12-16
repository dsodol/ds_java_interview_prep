---
id: kubernetes-config
title: What are ConfigMaps, Secrets and namespaces?
level: medium
java: any
---

## Short answer

A ConfigMap holds settings, a Secret passwords and keys. Both reach the container as environment variables or files, so the same image works in every environment. Secrets are only Base64-encoded, not encrypted by default. Namespaces divide a cluster into areas.

<details>
<summary><strong>Deep dive</strong></summary>

```
apiVersion: v1
kind: ConfigMap
metadata: { name: shop }
data:
  SPRING_PROFILES_ACTIVE: production
  SHOP_CURRENCY: EUR
---
# in the Deployment
envFrom:
  - configMapRef: { name: shop }
  - secretRef:    { name: shop-db }
```

Spring Boot maps `SHOP_CURRENCY` to `shop.currency` by itself.

**What happens after a change?**

| Used as | Effect |
|---|---|
| Environment variable | Only after the Pod is restarted: `kubectl rollout restart deployment/shop` |
| File | The file is updated after about a minute. The application must read it again |

**Handling Secrets properly**

1. Turn on encryption for etcd.
2. Limit who may read them with RBAC.
3. Don't put them into Git as they are. Use Sealed Secrets, SOPS, or a vault with the External Secrets Operator.
4. Better still: no passwords at all. Cloud providers can give a Pod an identity.

**Namespaces** separate names, permissions and limits (*quotas*), for example for each team. They don't separate the network unless you add policies. For production, many use a cluster of its own.

</details>

## Likely follow-ups

- **How do you manage many similar files?** With Helm (templates with values) or Kustomize (a base with changes for each environment).
- **What is GitOps?** The wanted state is in Git, and a tool such as Argo CD or Flux brings the cluster in line with it.

## Common trap

"It's in a Secret, so it's safe." Base64 can be read by anyone with one command.

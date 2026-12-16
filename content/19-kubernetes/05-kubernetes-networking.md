---
id: kubernetes-networking
title: How do requests reach a Pod? What are Service and Ingress?
level: medium
java: any
---

## Short answer

A Service gives a group of Pods a fixed name and address, and spreads the requests over those that are ready. An Ingress, or the newer Gateway API, brings HTTP from outside to the right Service, by host name and path, and handles TLS.

<details>
<summary><strong>Deep dive</strong></summary>

```
internet ──► Ingress ──► Service "shop" ──► Pod 1, Pod 2, Pod 3
             shop.example/api               chosen by label: app=shop
```

| Type of Service | Reachable from |
|---|---|
| `ClusterIP` (default) | Only inside the cluster |
| `NodePort` | A port on each Node. For tests |
| `LoadBalancer` | Outside, through a load balancer of the cloud |
| Headless (`clusterIP: None`) | Inside, with the address of each Pod. For databases |

```
apiVersion: v1
kind: Service
metadata: { name: shop }
spec:
  selector: { app: shop }
  ports: [{ port: 80, targetPort: 8080 }]
```

**Names:** in the same namespace `http://shop`, from another one `http://shop.production.svc.cluster.local`.

**Labels connect everything.** The Service doesn't know the Deployment. It simply finds all Pods with fitting labels. A typo, and the Service has no targets. Check with `kubectl get endpointslices`.

**Network policies** decide who may talk to whom. Without them, every Pod can reach every other one.

</details>

## Likely follow-ups

- **Why not one `LoadBalancer` for each service?** Each costs money. One Ingress can serve many.
- **Why does an Ingress alone do nothing?** You need a controller for it in the cluster, for example Traefik, or one from your cloud provider.

## Common trap

Mixing up `port` and `targetPort`. The first is the port of the Service, the second that of the container.

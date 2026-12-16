---
id: kubernetes-troubleshooting
title: A Pod isn't running. How do you find out why?
level: medium
java: any
---

## Short answer

Go from the outside in: `kubectl get pods` shows the state, `describe` the events, `logs --previous` the last words before a crash. Each state has typical causes: `ImagePullBackOff` a wrong image name, `CrashLoopBackOff` a crash at startup, `Pending` too few resources.

<details>
<summary><strong>Deep dive</strong></summary>

```
kubectl get pods
kubectl describe pod shop-7d9f-x2k          events are at the bottom
kubectl logs shop-7d9f-x2k --previous       of the container that crashed
kubectl get events --sort-by=.lastTimestamp
```

| State | Likely cause |
|---|---|
| `Pending` | No server has enough free CPU or memory, or the volume is missing |
| `ImagePullBackOff` | Typo in the image, or no access to the registry |
| `CreateContainerConfigError` | ConfigMap or Secret doesn't exist |
| `CrashLoopBackOff` | The application ends right after starting. Look at the logs |
| `OOMKilled` (exit code 137) | Memory limit exceeded |
| `Running`, but not `Ready` | The readiness probe fails |

**It's running, but not reachable?**

1. Does the Service have targets? `kubectl get endpointslices`
2. Does it work directly? `kubectl port-forward pod/shop-7d9f-x2k 8080:8080`
3. Does it work from inside? `kubectl run test --rm -it --image=busybox -- wget -qO- http://shop`
4. Only then look at the Ingress.

**Looking into a running JVM**

```
kubectl exec shop-7d9f-x2k -- jcmd 1 Thread.print
kubectl exec shop-7d9f-x2k -- jcmd 1 GC.heap_info
kubectl debug -it shop-7d9f-x2k --image=eclipse-temurin:25-jdk --target=shop
```

A JRE image has no `jcmd`. Then `kubectl debug` helps, which adds a container with tools.

**If it happened after a release:** first `kubectl rollout undo`, then search for the cause in peace.

</details>

## Likely follow-ups

- **What does the number behind "BackOff" mean?** Kubernetes waits longer after each crash, up to five minutes.
- **How do you find slow requests across several Pods?** Not with `kubectl logs`, but with central logs and traces.

## Common trap

Deleting the Pod as the first step. The new one has the same problem, and the traces of the old one are gone.

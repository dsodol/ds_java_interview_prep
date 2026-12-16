---
id: kubernetes-state
title: When do you need a StatefulSet, a Job or a DaemonSet?
level: medium
java: any
---

## Short answer

A Deployment fits applications whose Pods are all equal. A StatefulSet gives each Pod a fixed name and its own storage, for databases and Kafka. A Job runs until it's finished, a CronJob on a schedule, and a DaemonSet once on each server.

<details>
<summary><strong>Deep dive</strong></summary>

| Kind | Pods | Good for |
|---|---|---|
| Deployment | Equal, replaceable | Web applications |
| StatefulSet | `db-0`, `db-1`, each with its own volume, started in order | Databases, Kafka |
| DaemonSet | One on each Node | Collecting logs, monitoring |
| Job | Runs to the end, with retries | Migration of data |
| CronJob | Creates a Job on a schedule | Nightly reports |

**Storage**

| Term | Meaning |
|---|---|
| PersistentVolume | A piece of storage |
| PersistentVolumeClaim | "I need 20 GB" |
| StorageClass | Which kind is created, such as fast SSD |

If a Pod of a StatefulSet moves to another server, its volume follows.

**Should a database run in Kubernetes?** It's possible, best with an operator such as CloudNativePG, which handles backups and failures. If your team is small, a managed database from the cloud provider is usually the better choice.

**A CronJob can overlap itself.** With `concurrencyPolicy: Forbid`, a new run doesn't start while the old one is running. And it can, in rare cases, start twice. So make the job idempotent.

**Database migrations with several Pods:** Flyway and Liquibase use a lock, so only one does it. For long migrations, use a separate Job.

</details>

## Likely follow-ups

- **What is an operator?** A program in the cluster that knows how to run a certain application, and extends Kubernetes with its own kinds.
- **What happens to the volumes when you delete a StatefulSet?** They stay by default, so you don't lose data.

## Common trap

Storing uploaded files inside the Pod. They're gone after the next release, and other Pods never saw them. Use object storage such as S3.

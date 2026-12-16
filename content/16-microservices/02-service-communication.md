---
id: service-communication
title: How should microservices communicate?
level: medium
java: any
---

## Short answer

Synchronously, with REST or gRPC, when you need the answer right away. Asynchronously, with messages or events, when the other side can do the work later. Asynchronous communication makes services less dependent on each other, but harder to follow.

<details>
<summary><strong>Deep dive</strong></summary>

| | Synchronous | Asynchronous |
|---|---|---|
| Example | `GET /stock/17` | Event `OrderPlaced` in Kafka |
| If the other one is down | Your request fails too | The message waits |
| Result | At once | Later, *eventual consistency* |
| Finding errors | Simple | Needs trace IDs |
| Good for | Queries, quick checks | Notifications, long tasks, several receivers |

**Why long chains are dangerous:** if A calls B, B calls C, and each is available 99.9% of the time, the chain is only available 99.7%. The times add up too.

**Command or event?** A command says what should happen: `SendInvoice`. It has one receiver. An event says what has happened: `OrderPlaced`. The sender doesn't know who's interested.

**Two kinds of events**

- *Thin:* only the ID. The receiver asks for the rest. Always current, but creates calls.
- *Fat:* all the data. The receiver needs nothing else, but the contract is larger.

**Keep copies of data.** If shipping needs the customer's address, it can listen to `CustomerMoved` and keep its own copy. Then it works even when the customer service is down.

</details>

## Likely follow-ups

- **How do you share code between services?** As little as possible. A shared library with business classes ties them together again. Technical things such as logging are fine.
- **What is a service mesh?** Infrastructure such as Istio that handles encryption, retries and measuring between services, outside your code.

## Common trap

Building everything with events. "Is the password correct?" needs an answer now.

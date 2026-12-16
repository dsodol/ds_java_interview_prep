---
id: monolith-microservices
title: What are the advantages and disadvantages of microservices?
level: easy
java: any
---

## Short answer

Microservices can be released and scaled separately, and teams work independently. In return, every call goes over a network that can fail, data is spread over many databases, and running it all is much harder. Start with a well-structured monolith unless you have a clear reason.

<details>
<summary><strong>Deep dive</strong></summary>

| | Monolith | Microservices |
|---|---|---|
| Release | Everything together | Each service alone |
| A call to another part | A method call, nanoseconds | Network, milliseconds, can fail |
| Transactions | One database, ACID | Several databases, sagas |
| Scaling | The whole application | Only what needs it |
| Finding errors | One log, one stack trace | Traces across many services |
| Fits | Small and medium teams | Many teams |

**The main reason is usually the organization,** not technology. If ten teams wait for each other with every release, independent services help. One team with ten services has only the disadvantages.

**A modular monolith** is a good middle way: one application, but with clear modules that use only each other's interfaces. Spring Modulith checks these boundaries. If needed, a module can become a service later.

**How to find the boundaries:** along business areas, such as orders, payment and shipping. In *domain-driven design*, they're called *bounded contexts*. The same word can mean different things in each: a "product" in the shop has pictures, in the warehouse a weight.

**A sign of wrong boundaries:** a change always needs three services at the same time. That's a *distributed monolith*, with the disadvantages of both.

</details>

## Likely follow-ups

- **How large should a service be?** As large as one team can look after. Counting lines doesn't help.
- **What does each service need?** Its own database, automatic builds and releases, monitoring, and a team that's responsible.

## Common trap

Praising microservices as the modern way and nothing more. Interviewers want to hear about the costs.

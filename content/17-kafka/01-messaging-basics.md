---
id: messaging-basics
title: Why use a message broker, and how do Kafka and RabbitMQ differ?
level: easy
java: any
---

## Short answer

A broker stands between sender and receiver, so neither has to wait for the other, and load peaks are absorbed. RabbitMQ is a post office: it delivers a message and then deletes it. Kafka is a log: messages stay, and any number of readers can read them, even again.

<details>
<summary><strong>Deep dive</strong></summary>

| | RabbitMQ (classic queues) | Kafka |
|---|---|---|
| Idea | Queue that distributes work | Log that keeps events |
| After reading | Message is deleted | Message stays until its time is up |
| Read again | No | Yes |
| Order | Per queue | Per partition |
| Who remembers the position | The broker | The consumer group |
| Routing | Flexible, with exchanges | Simple, by topic and key |
| Throughput | High | Very high |
| Good for | Jobs, priorities, single delivery | Event streams, many receivers, history |

**Point-to-point or publish-subscribe?** With the first, each message goes to *one* receiver. With the second, every interested one gets it. Kafka does both: inside a consumer group, the work is shared. Every further group gets everything.

**JMS** is the Java interface for classic brokers, such as ActiveMQ. Kafka doesn't use it and has clients of its own.

**The price of a broker:** one more system to run, results that arrive later, and messages that can come twice.

**When don't you need one?** If you only want to run something in the background of one application. A thread pool or a table with jobs is often enough.

</details>

## Likely follow-ups

- **What is Kafka used for?** Connecting services, collecting logs and measurements, copying data to a warehouse, and processing streams.
- **Is Kafka a database?** It stores data safely, but you can't search it by content.

## Common trap

Choosing Kafka for 100 messages a day. A simple queue, or even a table, is less work.

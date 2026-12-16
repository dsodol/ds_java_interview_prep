---
id: kafka-error-handling
title: What do you do with a message that can't be processed?
level: medium
java: any
---

## Short answer

Tell temporary errors from permanent ones. Repeat temporary ones with growing waiting times. Send permanent ones, such as broken JSON, to a dead letter topic, and continue. Otherwise one bad record blocks its whole partition.

<details>
<summary><strong>Deep dive</strong></summary>

**Such a record is called a *poison pill*:** the consumer fails, starts again at the same offset, and fails again, forever.

| Error | Example | What to do |
|---|---|---|
| Temporary | Database not reachable | Try again, waiting longer each time |
| Permanent | Invalid format, unknown customer | Dead letter topic at once |
| In your own code | `NullPointerException` | Dead letter topic, fix it, and process again |

**In Spring Kafka**

```
@Bean
DefaultErrorHandler errors(KafkaTemplate<Object, Object> template) {
    var handler = new DefaultErrorHandler(
            new DeadLetterPublishingRecoverer(template),      // topic name + "-dlt"
            new ExponentialBackOff(1000, 2.0));
    handler.addNotRetryableExceptions(ValidationException.class);
    return handler;
}
```

Also set a limit for the back-off, such as `setMaxElapsedTime`. Otherwise it never gives up.

For errors when reading the bytes, use the `ErrorHandlingDeserializer`. The normal deserializer fails before your code is even reached.

**Waiting without blocking:** `@RetryableTopic` moves the record to a retry topic with a delay, and the partition goes on. The order is lost.

**A dead letter topic needs an owner:** an alert when something arrives, the reason in the headers, and a way to send records back after the fix.

</details>

## Likely follow-ups

- **What if the target system is down for an hour?** Don't put everything into the dead letter topic. Pause the consumer. The records wait in Kafka.
- **How do you prevent broken records?** With a schema registry that checks the format when *writing*, for example with Avro.

## Common trap

Catching the exception, logging it and moving on. The record is gone, and nobody notices.

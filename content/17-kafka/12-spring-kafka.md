---
id: spring-kafka
title: How do you use Kafka in Spring Boot?
level: medium
java: 17 and later
---

## Short answer

Send with `KafkaTemplate`, receive with a method marked `@KafkaListener`. Boot creates everything from a few settings. Test with a real Kafka in a container. Records you don't need are best filtered before the method, or directly in the topic design.

<details>
<summary><strong>Deep dive</strong></summary>

```
@Service
class OrderEvents {
    private final KafkaTemplate<String, OrderPlaced> kafka;

    void publish(OrderPlaced event) {
        kafka.send("orders", event.orderId(), event)
             .whenComplete((result, error) -> { if (error != null) log.error("not sent: {}", event, error); });
    }
}

@Component
class Billing {
    @KafkaListener(topics = "orders", groupId = "billing", concurrency = "3")
    void on(OrderPlaced event, @Header(KafkaHeaders.RECEIVED_PARTITION) int partition) {
        invoices.createOnce(event.orderId());          // must be idempotent
    }
}
```

```
spring.kafka.bootstrap-servers=kafka:9092
spring.kafka.consumer.auto-offset-reset=earliest
spring.kafka.producer.value-serializer=org.springframework.kafka.support.serializer.JacksonJsonSerializer
spring.kafka.consumer.value-deserializer=org.springframework.kafka.support.serializer.JacksonJsonDeserializer
spring.kafka.consumer.properties.spring.json.trusted.packages=com.shop.events
```

**Good to know**

- `concurrency = "3"` starts three consumers in this instance. With four instances, that's twelve, so you need at least twelve partitions.
- For batches, use `batch = "true"` and a `List<OrderPlaced>` parameter.
- For filtering, set a `RecordFilterStrategy`. The records are still transferred over the network. If most are thrown away, use separate topics.
- Read a fixed partition with `@TopicPartition`.

**Larger processing:** Kafka Streams is a library for joining, counting and time windows. Kafka Connect copies data between Kafka and other systems without your own code.

</details>

## Likely follow-ups

- **How do you test it?** With Testcontainers and `@ServiceConnection`. `@EmbeddedKafka` works without Docker.
- **How do you pass on the trace ID?** Turn on `spring.kafka.listener.observation-enabled` and the same for the template. It then travels in the headers.

## Common trap

Trusting all packages with `*` for JSON. The type comes from a header that someone else writes. Name your own packages.

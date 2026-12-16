---
id: spring-configuration
title: How do you configure a Spring Boot application for different environments?
level: easy
java: all versions
---

## Short answer

Put defaults into `application.yml` and override them from outside, with environment variables or profile-specific files. Read related settings into a class with `@ConfigurationProperties`. Never keep passwords in the repository.

<details>
<summary><strong>Deep dive</strong></summary>

**What wins, from weakest to strongest**

1. `application.yml` inside the JAR
2. `application-prod.yml`, if the profile `prod` is active
3. Environment variables such as `SHOP_TIMEOUT`
4. Command line arguments such as `--shop.timeout=5s`

```java spring
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.*;
import org.springframework.core.env.MapPropertySource;
import java.time.Duration;
import java.util.Map;

public class SpringConfiguration {
    @ConfigurationProperties("shop")
    record ShopSettings(String currency, Duration timeout, int maxItems) {}

    @Configuration @EnableConfigurationProperties(ShopSettings.class)
    static class AppConfig {
        @Bean @Profile("prod")  String mode()     { return "real payments"; }
        @Bean @Profile("!prod") String testMode() { return "test payments"; }
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext()) {
            context.getEnvironment().setActiveProfiles("prod");
            context.getEnvironment().getPropertySources().addFirst(new MapPropertySource("demo",
                    Map.of("shop.currency", "CAD", "shop.timeout", "5s", "shop.max-items", "20")));
            context.register(AppConfig.class);
            context.refresh();
            System.out.println(context.getBean(ShopSettings.class));
            System.out.println(context.getBean(String.class));
        }
    }
}
```

```output
ShopSettings[currency=CAD, timeout=PT5S, maxItems=20]
real payments
```

**`@ConfigurationProperties` or `@Value`?** The class keeps settings together, converts types such as `5s`, can be validated at startup and is easy to create in a test. `@Value("${shop.currency}")` is fine for a single value.

**Passwords and keys** come from environment variables or a store such as HashiCorp Vault or Kubernetes secrets.

</details>

## Likely follow-ups

- **What is relaxed binding?** `shop.max-items`, `shop.maxItems` and `SHOP_MAXITEMS` all fill the same field.
- **How should profiles be used?** Sparingly. Use them to switch a few beans. If every environment has a long file of its own, differences are found only in production.

## Common trap

Using `if (profile.equals("prod"))` in business code. Change the configuration, not the logic.

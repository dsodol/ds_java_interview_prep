---
id: spring-boot-packaging
title: How do you package and start a Spring Boot application?
level: easy
java: all versions
---

## Short answer

As an executable JAR with an embedded server: `java -jar app.jar`. The server is Tomcat by default, and you can switch to Jetty by changing a dependency. A WAR is only needed if you must deploy to an existing application server.

<details>
<summary><strong>Deep dive</strong></summary>

| | JAR | WAR |
|---|---|---|
| Server | Inside, Tomcat by default | Already installed |
| Start | `java -jar app.jar` | Copy it to the server |
| Good for | Containers, the cloud, nearly everything | Companies with central application servers |

**Starting a project**

- **start.spring.io** (Spring Initializr) creates a project with the dependencies you choose.
- **`spring-boot-starter-parent`** sets the Java version, plugins and versions of libraries that fit together.
- **DevTools** restarts the application when you change code. It's left out of the finished JAR.

**Common settings** in `application.properties` or `application.yml`:

```
server.port=8081
spring.datasource.url=jdbc:postgresql://localhost/shop
logging.level.com.shop=DEBUG
```

Both formats do the same. YAML is easier to read with nested settings, but sensitive to wrong indentation.

**An application without a web server:** implement `CommandLineRunner` or `ApplicationRunner`. It runs after the start. Without a web dependency, the program ends afterwards.

**For containers,** Boot can split the JAR into layers, so a small code change doesn't send all libraries again. `mvn spring-boot:build-image` even creates an image without a Dockerfile.

</details>

## Likely follow-ups

- **How do you use a random port?** `server.port=0`. Handy for tests.
- **What's inside the JAR?** Your classes, all libraries as JARs of their own, and a small loader that starts everything.
- **What other frameworks are there?** Quarkus and Micronaut do more at build time, so they start faster and need less memory. Javalin is small and simple. Play comes from the Scala world.

## Common trap

Building a WAR because "that's how it's done in companies". Ask whether there's really a server that needs it.

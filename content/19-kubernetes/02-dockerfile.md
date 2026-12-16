---
id: dockerfile
title: How do you write a good Dockerfile for a Java application?
level: medium
java: any
---

## Short answer

With two stages: one with a JDK to build, one with only a JRE to run. Copy what changes rarely first, so layers can be reused. Don't run as root, and use the form `ENTRYPOINT ["java", ...]`, so Java gets the stop signal.

<details>
<summary><strong>Deep dive</strong></summary>

```
FROM eclipse-temurin:25-jdk AS build
WORKDIR /src
COPY pom.xml mvnw ./
COPY .mvn .mvn
RUN ./mvnw -q dependency:go-offline        # only repeated if pom.xml changes
COPY src src
RUN ./mvnw -q package -DskipTests

FROM eclipse-temurin:25-jre
WORKDIR /app
RUN useradd --system app
USER app
COPY --from=build /src/target/shop.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
```

| Instruction | What it does |
|---|---|
| `FROM` | The image to start from |
| `RUN` | Runs a command when *building* |
| `COPY` | Copies files. `ADD` can also unpack and download. Prefer `COPY` |
| `ENV`, `ARG` | Variable at run time, variable only when building |
| `EXPOSE` | Only documentation. The port is opened by `-p` |
| `ENTRYPOINT` | The program |
| `CMD` | Default arguments, which you can replace at `docker run` |

**Why the form with brackets?** `ENTRYPOINT java -jar app.jar` starts a shell first. The shell may not pass on the stop signal. Then Java doesn't shut down cleanly and is killed after ten seconds.

**Why the order matters:** each instruction makes a layer. If one changes, all the following ones are built again.

**Without a Dockerfile:** `mvn spring-boot:build-image` or Jib do all this for you.

**Passwords don't belong in the image,** not even in a layer that's deleted later. Anyone with the image can read all its layers.

</details>

## Likely follow-ups

- **How do you make the image smaller?** With a JRE in place of the JDK, a slim base image, or `jlink` with only the modules you need.
- **What is `.dockerignore` for?** It keeps `target`, `.git` and secrets out of the build.

## Common trap

Copying everything first and then loading the dependencies. Every change to the code then downloads them all again.

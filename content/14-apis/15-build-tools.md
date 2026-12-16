---
id: build-tools
title: What do Maven and Gradle do?
level: medium
java: all versions
---

## Short answer

They download dependencies, compile, test and package your project, in the same way on every computer. Maven uses a fixed lifecycle and XML. Gradle uses scripts, is more flexible and often faster, because it skips what hasn't changed.

<details>
<summary><strong>Deep dive</strong></summary>

**The Maven lifecycle:** `validate → compile → test → package → verify → install → deploy`. Each phase runs all the ones before it. So `mvn package` also compiles and tests.

| Maven scope | Compile | Test | Run | Example |
|---|---|---|---|---|
| `compile` (default) | Yes | Yes | Yes | Jackson |
| `provided` | Yes | Yes | No | Servlet API, Lombok |
| `runtime` | No | Yes | Yes | JDBC driver |
| `test` | No | Yes | No | JUnit |

In Gradle, the matching names are `implementation`, `compileOnly`, `runtimeOnly` and `testImplementation`.

**Version conflicts:** two libraries need different versions of a third. Maven takes the one that's *nearest* in the tree, Gradle the *newest*. Look with `mvn dependency:tree`.

**A BOM** (bill of materials) is a list of versions that fit together. Spring Boot brings one. That's why you leave out the version for most dependencies.

**Good habits**

- Use the wrapper (`./mvnw`, `./gradlew`), so everyone has the same version of the tool.
- `mvn clean verify` on the build server, not `install`.
- Check dependencies for known security holes, for example with Dependabot.

</details>

## Likely follow-ups

- **What is a SNAPSHOT version?** One that's still being developed and can change. A release never changes.
- **What's the difference between `dependencyManagement` and `dependencies`?** The first only sets versions. The second really adds the library.
- **What is Bazel?** A build tool from Google for very large repositories with several languages.

## Common trap

Solving a conflict by trying versions at random. The dependency tree shows where each one comes from.

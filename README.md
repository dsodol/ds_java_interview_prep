# Java Interview Deep Dive

200 Java interview questions, from the basics to Spring, SQL and production scenarios. Each has a short answer you can say out loud, plus an optional deep dive.

Every Java sample is a complete program that is run automatically, so what it prints is what the answer says.

**Study site: https://dsodol.github.io/ds_java_interview_prep/**

## Questions

<!-- questions:start -->

### Language basics and strings

- [Is Java pass-by-value or pass-by-reference?](content/01-language-basics/01-pass-by-value.md) (easy)
- [What is the difference between the JDK, the JRE and the JVM?](content/01-language-basics/04-jdk-jre-jvm.md) (easy)
- [What is the difference between == and equals() for strings?](content/01-language-basics/05-string-equality.md) (easy)
- [Why is String immutable?](content/01-language-basics/06-string-immutable.md) (easy)
- [When would you use StringBuilder instead of +?](content/01-language-basics/07-string-builder.md) (easy)
- [What does final mean on a variable, a method and a class?](content/01-language-basics/08-final-keyword.md) (easy)
- [Does var make Java dynamically typed?](content/01-language-basics/12-var.md) (easy)
- [Why can == be true for one pair of equal Integers and false for another?](content/01-language-basics/02-integer-cache.md) (medium)
- [Why does b = b + 1 fail to compile for a byte, while b += 1 works?](content/01-language-basics/09-numeric-promotion.md) (medium)
- [Why is 0.1 + 0.2 not equal to 0.3, and how should you store money?](content/01-language-basics/10-floating-point.md) (medium)
- [How is a switch expression different from a switch statement?](content/01-language-basics/11-switch.md) (medium)
- [What is the value of i after i = i++?](content/01-language-basics/14-increment.md) (medium)
- [Does reading a static final field always initialize its class?](content/01-language-basics/03-constant-inlining.md) (hard)
- [Why can length() return 2 for a string that shows one character?](content/01-language-basics/13-string-length-unicode.md) (hard)
- [Which strings end up in the string pool?](content/01-language-basics/15-string-pool.md) (hard)

### OOP, records and sealed types

- [What are the four principles of object-oriented programming?](content/02-oop/01-oop-principles.md) (easy)
- [What is the difference between overloading and overriding?](content/02-oop/02-overloading-overriding.md) (easy)
- [When do you use an abstract class and when an interface?](content/02-oop/03-abstract-class-interface.md) (easy)
- [Can you override a static method?](content/02-oop/04-static-methods.md) (easy)
- [What are Java's access levels?](content/02-oop/05-access-modifiers.md) (easy)
- [In what order do constructors run in a class hierarchy?](content/02-oop/06-constructors.md) (medium)
- [Why must you override hashCode() when you override equals()?](content/02-oop/07-equals-hashcode.md) (medium)
- [Why is composition often preferred over inheritance?](content/02-oop/08-composition-inheritance.md) (medium)
- [What is a record, and is it immutable?](content/02-oop/09-records.md) (medium)
- [What problem do sealed classes and interfaces solve?](content/02-oop/10-sealed-types.md) (medium)
- [What can a Java enum do beyond listing constants?](content/02-oop/11-enums.md) (medium)
- [What is the difference between a static nested class and an inner class?](content/02-oop/12-nested-classes.md) (medium)
- [What happens if a constructor calls a method that a subclass overrides?](content/02-oop/13-initialization-order.md) (hard)
- [Which overload is called when you pass an int to methods taking long, Integer and int...?](content/02-oop/14-overload-resolution.md) (hard)
- [Can you add a field in a subclass and still keep the equals() contract?](content/02-oop/15-equals-inheritance.md) (hard)

### Exceptions and null

- [What is the difference between checked and unchecked exceptions?](content/03-exceptions/01-exception-hierarchy.md) (easy)
- [Does the finally block always run?](content/03-exceptions/02-try-catch-finally.md) (easy)
- [What is the difference between throw and throws?](content/03-exceptions/03-throw-throws.md) (easy)
- [How do you avoid NullPointerExceptions?](content/03-exceptions/09-null-handling.md) (easy)
- [How does try-with-resources work, and why is it better than finally?](content/03-exceptions/04-try-with-resources.md) (medium)
- [How do you design a good custom exception?](content/03-exceptions/06-custom-exceptions.md) (medium)
- [What are common mistakes in exception handling?](content/03-exceptions/07-exception-best-practices.md) (medium)
- [When should you use Optional?](content/03-exceptions/08-optional.md) (medium)
- [What does a method return if both try and finally have a return statement?](content/03-exceptions/05-finally-return.md) (hard)
- [What is the difference between StackOverflowError and OutOfMemoryError?](content/03-exceptions/10-stack-overflow-oom.md) (hard)

### Generics

- [What problem do generics solve?](content/04-generics/01-why-generics.md) (easy)
- [How do you write a generic method?](content/04-generics/06-generic-method.md) (easy)
- [What is type erasure?](content/04-generics/02-type-erasure.md) (medium)
- [Why can you assign a String\[\] to an Object\[\], but not a List\<String\> to a List\<Object\>?](content/04-generics/04-arrays-generics-variance.md) (medium)
- [What does \<T extends Comparable\<T\>\> mean?](content/04-generics/05-bounded-types.md) (medium)
- [Why can't you use int as a type argument, and what does it cost?](content/04-generics/09-generics-primitives.md) (medium)
- [How do you keep type information at run time when generics are erased?](content/04-generics/10-reifiable-class-token.md) (medium)
- [What do ? extends T and ? super T mean, and when do you use each?](content/04-generics/03-wildcards-pecs.md) (hard)
- [What is heap pollution, and what does @SafeVarargs do?](content/04-generics/07-generic-array-varargs.md) (hard)
- [Why is Enum declared as Enum\<E extends Enum\<E\>\>?](content/04-generics/08-recursive-generics.md) (hard)

### Collections

- [How do you choose between a List, a Set, a Queue and a Map?](content/05-collections/01-choosing-collection.md) (easy)
- [When is LinkedList better than ArrayList?](content/05-collections/02-arraylist-linkedlist.md) (easy)
- [What is the difference between HashMap, LinkedHashMap and TreeMap?](content/05-collections/03-map-types.md) (easy)
- [How does HashSet make sure there are no duplicates?](content/05-collections/04-hashset.md) (easy)
- [What is the difference between Comparable and Comparator?](content/05-collections/05-comparable-comparator.md) (easy)
- [What is the difference between List.of, Arrays.asList and Collections.unmodifiableList?](content/05-collections/06-immutable-lists.md) (easy)
- [Which class do you use for a stack or a queue?](content/05-collections/07-stack-queue-deque.md) (easy)
- [Why do you get a ConcurrentModificationException with only one thread?](content/05-collections/08-concurrent-modification.md) (medium)
- [How does HashMap work internally?](content/05-collections/09-hashmap-internals.md) (medium)
- [What happens when a HashMap grows, and should you set its initial capacity?](content/05-collections/10-hashmap-capacity.md) (medium)
- [What happens if you change an object that is used as a HashMap key?](content/05-collections/11-mutable-map-key.md) (medium)
- [How do you count words with a Map in modern Java?](content/05-collections/12-map-compute-merge.md) (medium)
- [How does PriorityQueue work, and how would you find the 10 largest of a million numbers?](content/05-collections/13-priority-queue.md) (medium)
- [What can TreeMap do that HashMap can't?](content/05-collections/14-treemap.md) (medium)
- [How would you implement an LRU cache in Java?](content/05-collections/15-lru-cache.md) (medium)
- [What are sequenced collections?](content/05-collections/16-sequenced-collections.md) (medium)
- [What is the difference between synchronized collections and concurrent collections?](content/05-collections/17-thread-safe-collections.md) (medium)
- [Is HashMap.get() always O(1)?](content/05-collections/18-hashmap-collisions.md) (hard)
- [How does ConcurrentHashMap allow parallel access?](content/05-collections/19-concurrent-hash-map.md) (hard)
- [What goes wrong if compareTo is inconsistent with equals?](content/05-collections/20-comparator-equals.md) (hard)

### Lambdas and streams

- [What is a lambda expression?](content/06-streams/01-lambda-basics.md) (easy)
- [Which functional interfaces should you know?](content/06-streams/02-functional-interfaces.md) (easy)
- [What is a stream, and what are intermediate and terminal operations?](content/06-streams/03-stream-basics.md) (easy)
- [What kinds of method references are there?](content/06-streams/04-method-references.md) (easy)
- [What is the difference between map and flatMap?](content/06-streams/05-map-flatmap.md) (easy)
- [When is a loop better than a stream?](content/06-streams/06-stream-vs-loop.md) (easy)
- [How do you group and summarize data with streams?](content/06-streams/07-collect-grouping.md) (medium)
- [What happens if Collectors.toMap finds the same key twice?](content/06-streams/08-stream-to-map.md) (medium)
- [What is the difference between reduce and collect?](content/06-streams/09-stream-reduce.md) (medium)
- [Why must variables used in a lambda be effectively final?](content/06-streams/10-lambda-capture.md) (medium)
- [In what order are stream operations executed?](content/06-streams/11-stream-laziness.md) (medium)
- [What is the difference between stream.toList() and collect(Collectors.toList())?](content/06-streams/12-stream-tolist.md) (medium)
- [Why should functions in a stream have no side effects?](content/06-streams/14-stream-side-effects.md) (medium)
- [When does a parallel stream make things faster?](content/06-streams/13-parallel-streams.md) (hard)
- [How would you split a stream into groups of three?](content/06-streams/15-custom-collector.md) (hard)

### JVM, memory and garbage collection

- [What is the difference between the stack and the heap?](content/07-jvm/01-stack-heap.md) (easy)
- [When can an object be garbage collected?](content/07-jvm/02-gc-basics.md) (easy)
- [What do System.gc() and finalize() do, and should you use them?](content/07-jvm/03-system-gc-finalize.md) (easy)
- [How can Java have memory leaks if it has a garbage collector?](content/07-jvm/04-memory-leak.md) (easy)
- [How do you set the heap size, especially in a container?](content/07-jvm/05-heap-size.md) (medium)
- [What are the young and old generations?](content/07-jvm/06-gc-generations.md) (medium)
- [Which garbage collectors does Java have, and how do you choose?](content/07-jvm/07-garbage-collectors.md) (medium)
- [How does the G1 garbage collector work?](content/07-jvm/08-g1.md) (medium)
- [What is a stop-the-world pause?](content/07-jvm/09-gc-pauses.md) (medium)
- [What is metaspace?](content/07-jvm/10-metaspace.md) (medium)
- [How does class loading work?](content/07-jvm/11-class-loading.md) (medium)
- [What is the difference between ClassNotFoundException and NoClassDefFoundError?](content/07-jvm/12-class-not-found.md) (medium)
- [What does the JIT compiler do?](content/07-jvm/13-jit.md) (medium)
- [Which tools do you use to look inside a running JVM?](content/07-jvm/14-jvm-tools.md) (medium)
- [What is reflection, and what are its downsides?](content/07-jvm/15-reflection.md) (medium)
- [Why is Java's built-in serialization discouraged?](content/07-jvm/16-java-serialization.md) (medium)
- [How can you make a Java application start faster?](content/07-jvm/17-startup-time.md) (medium)
- [What are soft, weak and phantom references?](content/07-jvm/18-reference-types.md) (hard)
- [How much memory does a Java object use?](content/07-jvm/19-object-layout.md) (hard)
- [What is escape analysis?](content/07-jvm/20-escape-analysis.md) (hard)

### Threads, locks and the memory model

- [What is the difference between a process and a thread?](content/08-threads/01-process-thread.md) (easy)
- [How do you run code on another thread?](content/08-threads/02-create-thread.md) (easy)
- [What happens if you call run() instead of start()?](content/08-threads/03-start-run.md) (easy)
- [What states can a thread be in?](content/08-threads/04-thread-states.md) (easy)
- [What is the difference between sleep() and wait()?](content/08-threads/05-sleep-wait.md) (easy)
- [What is a race condition?](content/08-threads/06-race-condition.md) (easy)
- [What exactly does synchronized do?](content/08-threads/07-synchronized.md) (medium)
- [What does volatile guarantee, and what doesn't it?](content/08-threads/08-volatile.md) (medium)
- [What is a deadlock, and how do you prevent it?](content/08-threads/09-deadlock.md) (medium)
- [Why must wait() be called in a loop?](content/08-threads/10-wait-notify.md) (medium)
- [When would you use ReentrantLock instead of synchronized?](content/08-threads/11-reentrant-lock.md) (medium)
- [When is a ReadWriteLock useful?](content/08-threads/12-read-write-lock.md) (medium)
- [How do atomic classes work without locks?](content/08-threads/13-atomic-cas.md) (medium)
- [What is a ThreadLocal, and why is it dangerous with thread pools?](content/08-threads/14-thread-local.md) (medium)
- [How do you stop a thread correctly?](content/08-threads/15-thread-interrupt.md) (medium)
- [How do you design a thread-safe class?](content/08-threads/16-thread-safe-class.md) (medium)
- [How do you implement a producer and consumer in Java?](content/08-threads/17-producer-consumer.md) (medium)
- [What is the Java Memory Model, and what does "happens-before" mean?](content/08-threads/18-happens-before.md) (hard)
- [Why does double-checked locking need volatile, and how would you write a lazy singleton?](content/08-threads/19-double-checked-locking.md) (hard)
- [Why can two threads slow each other down without sharing any data?](content/08-threads/20-false-sharing.md) (hard)

### Executors, async and virtual threads

- [What is an ExecutorService, and why use one?](content/09-concurrency/01-executor-basics.md) (easy)
- [What is a Future?](content/09-concurrency/02-callable-future.md) (easy)
- [What are virtual threads, and when do you use them?](content/09-concurrency/03-virtual-threads.md) (medium)
- [How large should a thread pool be?](content/09-concurrency/04-thread-pool-size.md) (medium)
- [In what order does ThreadPoolExecutor use core threads, the queue and maximum threads?](content/09-concurrency/05-thread-pool-executor.md) (medium)
- [How do you shut down an ExecutorService properly?](content/09-concurrency/06-executor-shutdown.md) (medium)
- [How do you combine asynchronous calls with CompletableFuture?](content/09-concurrency/07-completable-future.md) (medium)
- [How do you handle errors and timeouts in CompletableFuture?](content/09-concurrency/08-completable-future-errors.md) (medium)
- [What are CountDownLatch, CyclicBarrier and Semaphore for?](content/09-concurrency/10-latch-barrier-semaphore.md) (medium)
- [What is the difference between scheduleAtFixedRate and scheduleWithFixedDelay?](content/09-concurrency/11-scheduled-executor.md) (medium)
- [Do virtual threads replace reactive programming?](content/09-concurrency/14-virtual-reactive.md) (medium)
- [On which thread do CompletableFuture steps run?](content/09-concurrency/09-completable-future-threads.md) (hard)
- [How does the fork/join framework work?](content/09-concurrency/12-fork-join.md) (hard)
- [What is pinning, and what should you watch for when moving to virtual threads?](content/09-concurrency/13-virtual-thread-pinning.md) (hard)
- [What are structured concurrency and scoped values?](content/09-concurrency/15-structured-concurrency.md) (hard)

### Design patterns and testing

- [What are the SOLID principles?](content/10-design/01-solid.md) (easy)
- [Which design patterns do you know from the JDK and Spring?](content/10-design/02-design-patterns-jdk.md) (easy)
- [What is the difference between unit, integration and end-to-end tests?](content/10-design/07-test-types.md) (easy)
- [What do you need to know about JUnit 5 and 6?](content/10-design/08-junit-basics.md) (easy)
- [When do you use the builder pattern?](content/10-design/03-builder-pattern.md) (medium)
- [How would you replace a long if/else or switch with the strategy pattern?](content/10-design/04-strategy-pattern.md) (medium)
- [How do you add behavior to a class without changing it?](content/10-design/05-decorator-pattern.md) (medium)
- [What is a mock, and when should you not use one?](content/10-design/09-mockito.md) (medium)
- [How do you write code that is easy to test?](content/10-design/10-testable-code.md) (medium)
- [How do frameworks add behavior to your objects at run time?](content/10-design/06-dynamic-proxy.md) (hard)

### Spring and Spring Boot

- [What are inversion of control and dependency injection?](content/11-spring/01-ioc-di.md) (easy)
- [Why is constructor injection better than field injection?](content/11-spring/02-constructor-injection.md) (easy)
- [What does Spring Boot add to Spring?](content/11-spring/03-spring-boot.md) (easy)
- [What is the difference between @Component, @Service, @Repository and @Controller?](content/11-spring/04-stereotype-annotations.md) (easy)
- [How do you build a REST endpoint with Spring?](content/11-spring/05-rest-controller.md) (easy)
- [How do you configure a Spring Boot application for different environments?](content/11-spring/06-spring-configuration.md) (easy)
- [Which bean scopes does Spring have?](content/11-spring/07-bean-scopes.md) (medium)
- [What happens during the life of a Spring bean?](content/11-spring/08-bean-lifecycle.md) (medium)
- [How does Spring Boot auto-configuration work?](content/11-spring/09-auto-configuration.md) (medium)
- [What happens if there are two beans of the same type?](content/11-spring/10-multiple-beans.md) (medium)
- [What do you do about a circular dependency between beans?](content/11-spring/11-circular-dependency.md) (medium)
- [What happens when an HTTP request reaches a Spring application?](content/11-spring/12-spring-mvc-flow.md) (medium)
- [How do you handle errors in a REST API?](content/11-spring/13-exception-advice.md) (medium)
- [When does @Transactional roll back?](content/11-spring/14-transactional-rollback.md) (medium)
- [What should you watch out for with @Async?](content/11-spring/15-spring-async.md) (medium)
- [How does Spring Security protect an application?](content/11-spring/16-spring-security.md) (medium)
- [How do you test a Spring Boot application?](content/11-spring/17-spring-testing.md) (medium)
- [What do you need to run a Spring Boot service in production?](content/11-spring/18-spring-actuator.md) (medium)
- [Why does @Transactional not work when you call the method from the same class?](content/11-spring/19-spring-proxies.md) (hard)
- [What happens if you inject a prototype bean into a singleton?](content/11-spring/20-prototype-in-singleton.md) (hard)

### SQL, JPA and transactions

- [What is the difference between INNER JOIN and LEFT JOIN?](content/12-data/01-sql-joins.md) (easy)
- [What is the difference between WHERE and HAVING?](content/12-data/02-sql-group-by.md) (easy)
- [What does ACID mean?](content/12-data/03-acid.md) (easy)
- [What is the relationship between JPA, Hibernate and Spring Data JPA?](content/12-data/04-jpa-hibernate.md) (easy)
- [What is SQL injection, and how do you prevent it?](content/12-data/05-sql-injection.md) (easy)
- [How does a database index work, and when is it not used?](content/12-data/06-sql-indexes.md) (medium)
- [What states can a JPA entity have?](content/12-data/07-entity-states.md) (medium)
- [What is the persistence context, and what is dirty checking?](content/12-data/08-dirty-checking.md) (medium)
- [What is the N+1 problem, and how do you fix it?](content/12-data/09-n-plus-one.md) (medium)
- [What causes a LazyInitializationException?](content/12-data/10-lazy-loading.md) (medium)
- [What is the owning side of a relationship, and what does mappedBy mean?](content/12-data/11-jpa-relationships.md) (medium)
- [What is the difference between optimistic and pessimistic locking?](content/12-data/12-optimistic-locking.md) (medium)
- [How do you insert 100,000 rows efficiently with JPA?](content/12-data/13-jpa-batch.md) (hard)
- [What problems do the transaction isolation levels prevent?](content/12-data/14-isolation-levels.md) (hard)
- [What is the difference between REQUIRED and REQUIRES\_NEW?](content/12-data/15-transaction-propagation.md) (hard)

### Production scenarios and mock rounds

- [How do you talk about a difficult problem you solved?](content/13-scenarios/01-project-story.md) (easy)
- [How should you approach a live coding task?](content/13-scenarios/02-live-coding.md) (easy)
- [An endpoint has become slow. How do you find out why?](content/13-scenarios/03-scenario-slow-endpoint.md) (medium)
- [A Java process uses 100% CPU. What do you do?](content/13-scenarios/04-scenario-high-cpu.md) (medium)
- [The memory use of a service grows until it's restarted. How do you investigate?](content/13-scenarios/05-scenario-memory-growth.md) (medium)
- [Your service reports "Connection is not available, request timed out". What's wrong?](content/13-scenarios/06-scenario-pool-exhausted.md) (medium)
- [The application is running but no longer answers. How do you proceed?](content/13-scenarios/07-scenario-app-hangs.md) (medium)
- [What can go wrong when you add a cache?](content/13-scenarios/09-scenario-cache.md) (medium)
- [You depend on an unreliable external service. How do you protect your application?](content/13-scenarios/10-scenario-external-service.md) (medium)
- [How do you process a 10 GB file with 512 MB of memory?](content/13-scenarios/11-scenario-large-file.md) (medium)
- [Page 1 of a list is fast, but page 10,000 takes seconds. Why, and what do you do?](content/13-scenarios/12-scenario-pagination.md) (medium)
- [A customer was charged twice. How do you prevent it?](content/13-scenarios/08-scenario-double-payment.md) (hard)
- [How do you rename a database column without downtime?](content/13-scenarios/13-scenario-zero-downtime.md) (hard)
- [How would you build a rate limiter?](content/13-scenarios/14-scenario-rate-limiter.md) (hard)
- [Review this class: which problems do you see?](content/13-scenarios/15-mock-code-review.md) (hard)

<!-- questions:end -->

## How progress works

- Rate each question **Knew it** or **Review again**. The tree and the overview show where you stand.
- **Continue** opens the last question you were on, or the next one without a rating.
- Questions you knew come back for review after 3 days, then after 7, 14, 30 and 60 days as you keep knowing them.
- Progress is saved in your browser. To share it between computers, make a folder just for this inside OneDrive, Dropbox or Google Drive, and choose it under **Saving and sync** on each computer. This needs Chrome or Edge on a computer.
- In any browser, you can export a backup and import it elsewhere.

## Add a question

Each question is one Markdown file in `content/`. Start from an existing one.

- `id` is how saved progress finds the question. Never change it, even if you rename the file or reword the title.
- `level` is `easy`, `medium` or `hard`.
- Every Java sample must be a complete program, followed by an `output` block with exactly what it prints.
- Start a sample with ```` ```java spring ```` if it needs Spring, Hibernate, H2, JUnit or Mockito. The versions are in `samples/pom.xml`.
- A new folder needs a title in `content/modules.json`.

On each change, GitHub Actions runs every sample on Java 25 and stops the update if any output doesn't match.

## Run it locally

You need Node 22 or later, Java 21 or later, and Maven.

```sh
npm ci
npm test            # test how progress is merged
npm run check       # run the Java samples
npm run readme      # update the question list above
npm run build       # create the site in dist/
npx serve dist      # open the site locally
```

## License

Code is under the [MIT License](LICENSE). The text in `content/` is under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

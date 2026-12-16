# Java Interview Deep Dive

348 Java interview questions: the language, collections, concurrency, the JVM, Spring, SQL, microservices, Kafka, Redis, Kubernetes, coding exercises and production scenarios. Each has a short answer you can say out loud, plus an optional deep dive.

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
- [What does "write once, run anywhere" mean, and is Java purely object-oriented?](content/01-language-basics/16-java-platform.md) (easy)
- [What primitive types does Java have, and what are their default values?](content/01-language-basics/17-primitive-types.md) (easy)
- [Why is the main method public static void?](content/01-language-basics/18-main-method.md) (easy)
- [What is the difference between an array and an ArrayList?](content/01-language-basics/19-arrays-basics.md) (easy)
- [How do break, continue and labels work in loops?](content/01-language-basics/20-control-flow.md) (easy)
- [Why can == be true for one pair of equal Integers and false for another?](content/01-language-basics/02-integer-cache.md) (medium)
- [Why does b = b + 1 fail to compile for a byte, while b += 1 works?](content/01-language-basics/09-numeric-promotion.md) (medium)
- [Why is 0.1 + 0.2 not equal to 0.3, and how should you store money?](content/01-language-basics/10-floating-point.md) (medium)
- [How is a switch expression different from a switch statement?](content/01-language-basics/11-switch.md) (medium)
- [What is the value of i after i = i++?](content/01-language-basics/14-increment.md) (medium)
- [What is the difference between \>\> and \>\>\>, and between && and &?](content/01-language-basics/21-bitwise-shift.md) (medium)
- [What are varargs?](content/01-language-basics/22-varargs.md) (medium)
- [What is the difference between upcasting and downcasting?](content/01-language-basics/23-type-casting.md) (medium)
- [What are packages and modules for?](content/01-language-basics/24-packages-modules.md) (medium)
- [Does reading a static final field always initialize its class?](content/01-language-basics/03-constant-inlining.md) (hard)
- [Why can length() return 2 for a string that shows one character?](content/01-language-basics/13-string-length-unicode.md) (hard)
- [Which strings end up in the string pool?](content/01-language-basics/15-string-pool.md) (hard)

### OOP, records and sealed types

- [What are the four principles of object-oriented programming?](content/02-oop/01-oop-principles.md) (easy)
- [What is the difference between overloading and overriding?](content/02-oop/02-overloading-overriding.md) (easy)
- [When do you use an abstract class and when an interface?](content/02-oop/03-abstract-class-interface.md) (easy)
- [Can you override a static method?](content/02-oop/04-static-methods.md) (easy)
- [What are Java's access levels?](content/02-oop/05-access-modifiers.md) (easy)
- [Which methods does every object inherit from Object?](content/02-oop/16-object-methods.md) (easy)
- [What is the difference between association, aggregation and composition?](content/02-oop/17-association-aggregation.md) (easy)
- [In what order do constructors run in a class hierarchy?](content/02-oop/06-constructors.md) (medium)
- [Why must you override hashCode() when you override equals()?](content/02-oop/07-equals-hashcode.md) (medium)
- [Why is composition often preferred over inheritance?](content/02-oop/08-composition-inheritance.md) (medium)
- [What is a record, and is it immutable?](content/02-oop/09-records.md) (medium)
- [What problem do sealed classes and interfaces solve?](content/02-oop/10-sealed-types.md) (medium)
- [What can a Java enum do beyond listing constants?](content/02-oop/11-enums.md) (medium)
- [What is the difference between a static nested class and an inner class?](content/02-oop/12-nested-classes.md) (medium)
- [What do coupling and cohesion mean?](content/02-oop/18-coupling-cohesion.md) (medium)
- [What is the difference between a shallow and a deep copy?](content/02-oop/19-shallow-deep-copy.md) (medium)
- [How do you write an immutable class?](content/02-oop/20-immutable-class.md) (medium)
- [How do you create your own annotation?](content/02-oop/21-annotations.md) (medium)
- [What happens if a constructor calls a method that a subclass overrides?](content/02-oop/13-initialization-order.md) (hard)
- [Which overload is called when you pass an int to methods taking long, Integer and int...?](content/02-oop/14-overload-resolution.md) (hard)
- [Can you add a field in a subclass and still keep the equals() contract?](content/02-oop/15-equals-inheritance.md) (hard)

### Exceptions and null

- [What is the difference between checked and unchecked exceptions?](content/03-exceptions/01-exception-hierarchy.md) (easy)
- [Does the finally block always run?](content/03-exceptions/02-try-catch-finally.md) (easy)
- [What is the difference between throw and throws?](content/03-exceptions/03-throw-throws.md) (easy)
- [How do you avoid NullPointerExceptions?](content/03-exceptions/09-null-handling.md) (easy)
- [What happens to an exception that nobody catches?](content/03-exceptions/11-exception-propagation.md) (easy)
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
- [What are bridge methods?](content/04-generics/11-bridge-methods.md) (hard)

### Collections

- [How do you choose between a List, a Set, a Queue and a Map?](content/05-collections/01-choosing-collection.md) (easy)
- [When is LinkedList better than ArrayList?](content/05-collections/02-arraylist-linkedlist.md) (easy)
- [What is the difference between HashMap, LinkedHashMap and TreeMap?](content/05-collections/03-map-types.md) (easy)
- [How does HashSet make sure there are no duplicates?](content/05-collections/04-hashset.md) (easy)
- [What is the difference between Comparable and Comparator?](content/05-collections/05-comparable-comparator.md) (easy)
- [What is the difference between List.of, Arrays.asList and Collections.unmodifiableList?](content/05-collections/06-immutable-lists.md) (easy)
- [Which class do you use for a stack or a queue?](content/05-collections/07-stack-queue-deque.md) (easy)
- [How is the collections framework organized?](content/05-collections/21-collections-framework.md) (easy)
- [What is the difference between Iterator, ListIterator, Enumeration and Iterable?](content/05-collections/22-iterators.md) (easy)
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
- [What does subList return, and what is a view?](content/05-collections/23-collection-views.md) (medium)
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
- [Which small stream exercises are often asked?](content/06-streams/16-stream-exercises.md) (easy)
- [How do you group and summarize data with streams?](content/06-streams/07-collect-grouping.md) (medium)
- [What happens if Collectors.toMap finds the same key twice?](content/06-streams/08-stream-to-map.md) (medium)
- [What is the difference between reduce and collect?](content/06-streams/09-stream-reduce.md) (medium)
- [Why must variables used in a lambda be effectively final?](content/06-streams/10-lambda-capture.md) (medium)
- [In what order are stream operations executed?](content/06-streams/11-stream-laziness.md) (medium)
- [What is the difference between stream.toList() and collect(Collectors.toList())?](content/06-streams/12-stream-tolist.md) (medium)
- [Why should functions in a stream have no side effects?](content/06-streams/14-stream-side-effects.md) (medium)
- [When does a parallel stream make things faster?](content/06-streams/13-parallel-streams.md) (hard)
- [How would you split a stream into groups of three?](content/06-streams/15-custom-collector.md) (hard)
- [What are stateful operations and stream characteristics?](content/06-streams/17-stream-internals.md) (hard)

### Dates, files, JDBC and everyday APIs

- [Which date and time classes should you use?](content/14-apis/01-date-time-api.md) (easy)
- [What is the difference between Period and Duration?](content/14-apis/03-date-arithmetic.md) (easy)
- [What is the difference between InputStream and Reader?](content/14-apis/04-io-streams.md) (easy)
- [Which string methods should you know?](content/14-apis/06-text-processing.md) (easy)
- [How do you create random numbers in Java?](content/14-apis/08-random-numbers.md) (easy)
- [How do you access a database with plain JDBC?](content/14-apis/09-jdbc-basics.md) (easy)
- [How do you document Java code?](content/14-apis/16-javadoc.md) (easy)
- [How do you handle time zones correctly?](content/14-apis/02-time-zones.md) (medium)
- [How do you work with files and directories in modern Java?](content/14-apis/05-nio-files.md) (medium)
- [How do you use regular expressions in Java?](content/14-apis/07-regex.md) (medium)
- [How do batches, savepoints and transactions work in JDBC?](content/14-apis/10-jdbc-advanced.md) (medium)
- [How should a Java application write logs?](content/14-apis/11-logging.md) (medium)
- [How do you call an HTTP service from Java?](content/14-apis/12-http-client.md) (medium)
- [What is the difference between encoding, hashing and encryption?](content/14-apis/13-hashing-encryption.md) (medium)
- [What do Maven and Gradle do?](content/14-apis/15-build-tools.md) (medium)
- [What are ByteBuffer, MemorySegment and Arena?](content/14-apis/14-buffers-native-memory.md) (hard)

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
- [How are threads scheduled, and what do priorities and daemon threads do?](content/08-threads/21-thread-scheduling.md) (easy)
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
- [Let two threads print odd and even numbers in turn. How?](content/08-threads/22-odd-even-threads.md) (medium)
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
- [What are the three categories of design patterns?](content/10-design/11-pattern-categories.md) (easy)
- [When do you use the builder pattern?](content/10-design/03-builder-pattern.md) (medium)
- [How would you replace a long if/else or switch with the strategy pattern?](content/10-design/04-strategy-pattern.md) (medium)
- [How do you add behavior to a class without changing it?](content/10-design/05-decorator-pattern.md) (medium)
- [What is a mock, and when should you not use one?](content/10-design/09-mockito.md) (medium)
- [How do you write code that is easy to test?](content/10-design/10-testable-code.md) (medium)
- [What is the difference between Factory Method and Abstract Factory?](content/10-design/12-factory-pattern.md) (medium)
- [How do you implement the observer pattern in Java?](content/10-design/13-observer-pattern.md) (medium)
- [Which anti-patterns do you know?](content/10-design/14-anti-patterns.md) (medium)
- [How do frameworks add behavior to your objects at run time?](content/10-design/06-dynamic-proxy.md) (hard)

### Spring and Spring Boot

- [What are inversion of control and dependency injection?](content/11-spring/01-ioc-di.md) (easy)
- [Why is constructor injection better than field injection?](content/11-spring/02-constructor-injection.md) (easy)
- [What does Spring Boot add to Spring?](content/11-spring/03-spring-boot.md) (easy)
- [What is the difference between @Component, @Service, @Repository and @Controller?](content/11-spring/04-stereotype-annotations.md) (easy)
- [How do you build a REST endpoint with Spring?](content/11-spring/05-rest-controller.md) (easy)
- [How do you configure a Spring Boot application for different environments?](content/11-spring/06-spring-configuration.md) (easy)
- [What is the difference between BeanFactory and ApplicationContext?](content/11-spring/21-application-context.md) (easy)
- [How do you package and start a Spring Boot application?](content/11-spring/22-spring-boot-packaging.md) (easy)
- [What is JdbcTemplate good for?](content/11-spring/28-jdbc-template.md) (easy)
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
- [What do aspect, advice, pointcut and join point mean?](content/11-spring/23-spring-aop.md) (medium)
- [How does Spring MVC work with server-side pages?](content/11-spring/24-spring-mvc-views.md) (medium)
- [How do you validate input in Spring?](content/11-spring/25-spring-validation.md) (medium)
- [What does Spring Data JPA do for you?](content/11-spring/26-spring-data-jpa.md) (medium)
- [How does caching with @Cacheable work?](content/11-spring/27-spring-caching.md) (medium)
- [What are Spring WebFlux, Mono and Flux?](content/11-spring/29-spring-webflux.md) (medium)
- [What does Spring Cloud offer?](content/11-spring/30-spring-cloud.md) (medium)
- [Why does @Transactional not work when you call the method from the same class?](content/11-spring/19-spring-proxies.md) (hard)
- [What happens if you inject a prototype bean into a singleton?](content/11-spring/20-prototype-in-singleton.md) (hard)

### Web, REST and HTTP

- [What happens in an HTTP request, and which methods and status codes should you know?](content/15-web/01-http-basics.md) (easy)
- [What makes an API RESTful?](content/15-web/02-rest-principles.md) (easy)
- [How do you document a REST API?](content/15-web/07-openapi.md) (easy)
- [What makes a REST API good to use?](content/15-web/03-rest-api-design.md) (medium)
- [How do you version a REST API?](content/15-web/04-api-versioning.md) (medium)
- [What is content negotiation?](content/15-web/05-content-negotiation.md) (medium)
- [What is HATEOAS?](content/15-web/06-hateoas.md) (medium)
- [What is CORS, and why does the browser block your request?](content/15-web/08-cors.md) (medium)
- [How does HTTPS work?](content/15-web/09-https-tls.md) (medium)
- [How does HTTP caching with ETag and Cache-Control work?](content/15-web/10-http-caching.md) (medium)
- [What is a servlet, and what is its life cycle?](content/15-web/11-servlets.md) (medium)
- [How do sessions and cookies work?](content/15-web/12-sessions-cookies.md) (medium)
- [What is SOAP, and how does it differ from REST?](content/15-web/13-soap-vs-rest.md) (medium)
- [When would you use GraphQL or gRPC instead of REST?](content/15-web/14-graphql-grpc.md) (medium)

### SQL, JPA and transactions

- [What is the difference between INNER JOIN and LEFT JOIN?](content/12-data/01-sql-joins.md) (easy)
- [What is the difference between WHERE and HAVING?](content/12-data/02-sql-group-by.md) (easy)
- [What does ACID mean?](content/12-data/03-acid.md) (easy)
- [What is the relationship between JPA, Hibernate and Spring Data JPA?](content/12-data/04-jpa-hibernate.md) (easy)
- [What is SQL injection, and how do you prevent it?](content/12-data/05-sql-injection.md) (easy)
- [What are keys, constraints and normal forms?](content/12-data/16-sql-keys-constraints.md) (easy)
- [How does a database index work, and when is it not used?](content/12-data/06-sql-indexes.md) (medium)
- [What states can a JPA entity have?](content/12-data/07-entity-states.md) (medium)
- [What is the persistence context, and what is dirty checking?](content/12-data/08-dirty-checking.md) (medium)
- [What is the N+1 problem, and how do you fix it?](content/12-data/09-n-plus-one.md) (medium)
- [What causes a LazyInitializationException?](content/12-data/10-lazy-loading.md) (medium)
- [What is the owning side of a relationship, and what does mappedBy mean?](content/12-data/11-jpa-relationships.md) (medium)
- [What is the difference between optimistic and pessimistic locking?](content/12-data/12-optimistic-locking.md) (medium)
- [When do you use a subquery, a join or a CTE?](content/12-data/17-sql-subqueries.md) (medium)
- [How do you optimize a slow SQL query?](content/12-data/18-slow-queries.md) (medium)
- [What do you do about deadlocks in the database?](content/12-data/20-database-deadlock.md) (medium)
- [How does JPA map inheritance to tables?](content/12-data/21-jpa-inheritance.md) (medium)
- [What are projections, and when do you use the Criteria API?](content/12-data/22-jpa-projections.md) (medium)
- [What is Hibernate's second-level cache?](content/12-data/23-second-level-cache.md) (medium)
- [When do you choose a NoSQL database over SQL?](content/12-data/24-sql-nosql.md) (medium)
- [How do you insert 100,000 rows efficiently with JPA?](content/12-data/13-jpa-batch.md) (hard)
- [What problems do the transaction isolation levels prevent?](content/12-data/14-isolation-levels.md) (hard)
- [What is the difference between REQUIRED and REQUIRES\_NEW?](content/12-data/15-transaction-propagation.md) (hard)
- [How do PostgreSQL's MVCC and VACUUM work?](content/12-data/19-mvcc-vacuum.md) (hard)

### Microservices and system design

- [What are the advantages and disadvantages of microservices?](content/16-microservices/01-monolith-microservices.md) (easy)
- [How should microservices communicate?](content/16-microservices/02-service-communication.md) (medium)
- [What is an API gateway?](content/16-microservices/03-api-gateway.md) (medium)
- [How do services find each other?](content/16-microservices/04-service-discovery.md) (medium)
- [Why should each microservice have its own database?](content/16-microservices/07-database-per-service.md) (medium)
- [How do you monitor a distributed system?](content/16-microservices/08-observability.md) (medium)
- [How do you move from a monolith to microservices?](content/16-microservices/09-strangler-fig.md) (medium)
- [How do you handle login and permissions across microservices?](content/16-microservices/13-microservice-security.md) (medium)
- [How do you test microservices?](content/16-microservices/14-testing-microservices.md) (medium)
- [How do you handle a transaction across several services?](content/16-microservices/05-saga-pattern.md) (hard)
- [How do you save data and send a message reliably?](content/16-microservices/06-outbox-pattern.md) (hard)
- [What does the CAP theorem say?](content/16-microservices/10-cap-theorem.md) (hard)
- [What are CQRS and event sourcing?](content/16-microservices/11-cqrs-event-sourcing.md) (hard)
- [What is the difference between partitioning, sharding and replication?](content/16-microservices/12-sharding-partitioning.md) (hard)

### Kafka and messaging

- [Why use a message broker, and how do Kafka and RabbitMQ differ?](content/17-kafka/01-messaging-basics.md) (easy)
- [What are topics, partitions, offsets and brokers in Kafka?](content/17-kafka/02-kafka-concepts.md) (easy)
- [How does Kafka guarantee the order of messages?](content/17-kafka/03-kafka-keys-ordering.md) (medium)
- [How do consumer groups and rebalancing work?](content/17-kafka/04-kafka-consumer-groups.md) (medium)
- [How do consumers confirm what they've read?](content/17-kafka/05-kafka-offsets.md) (medium)
- [What do at most once, at least once and exactly once mean?](content/17-kafka/06-kafka-delivery-guarantees.md) (medium)
- [How does Kafka protect data from loss?](content/17-kafka/07-kafka-replication.md) (medium)
- [What do you do with a message that can't be processed?](content/17-kafka/08-kafka-error-handling.md) (medium)
- [What is consumer lag, and what do you do about it?](content/17-kafka/09-kafka-consumer-lag.md) (medium)
- [How long does Kafka keep messages, and what is compaction?](content/17-kafka/10-kafka-retention.md) (medium)
- [How do you get more throughput from a Kafka producer?](content/17-kafka/11-kafka-producer-tuning.md) (medium)
- [How do you use Kafka in Spring Boot?](content/17-kafka/12-spring-kafka.md) (medium)

### Redis and caching

- [What is Redis, and why is it so fast?](content/18-redis/01-redis-basics.md) (easy)
- [Which data types does Redis have?](content/18-redis/02-redis-data-types.md) (easy)
- [Which caching strategies are there?](content/18-redis/03-redis-caching-strategies.md) (medium)
- [How does Redis remove old data?](content/18-redis/05-redis-expiration-eviction.md) (medium)
- [How does Redis save data to disk?](content/18-redis/06-redis-persistence.md) (medium)
- [What is the difference between replication, Sentinel and Cluster?](content/18-redis/08-redis-cluster.md) (medium)
- [Does Redis have transactions?](content/18-redis/09-redis-transactions.md) (medium)
- [When do you use Redis Pub/Sub, Streams or Kafka?](content/18-redis/10-redis-pubsub-streams.md) (medium)
- [What should you watch out for with Redis in production?](content/18-redis/11-redis-production.md) (medium)
- [What are cache stampede, penetration and avalanche?](content/18-redis/04-redis-cache-problems.md) (hard)
- [How do you build a distributed lock with Redis?](content/18-redis/07-redis-distributed-lock.md) (hard)

### Docker and Kubernetes

- [What is a container, and how does it differ from a virtual machine?](content/19-kubernetes/01-docker-basics.md) (easy)
- [What is Docker Compose used for?](content/19-kubernetes/03-docker-compose.md) (easy)
- [What is Kubernetes, and what are Pods, Deployments and Nodes?](content/19-kubernetes/04-kubernetes-basics.md) (easy)
- [How do you write a good Dockerfile for a Java application?](content/19-kubernetes/02-dockerfile.md) (medium)
- [How do requests reach a Pod? What are Service and Ingress?](content/19-kubernetes/05-kubernetes-networking.md) (medium)
- [What are ConfigMaps, Secrets and namespaces?](content/19-kubernetes/06-kubernetes-config.md) (medium)
- [What are liveness, readiness and startup probes?](content/19-kubernetes/07-kubernetes-probes.md) (medium)
- [How do scaling and updates without downtime work in Kubernetes?](content/19-kubernetes/08-kubernetes-scaling.md) (medium)
- [When do you need a StatefulSet, a Job or a DaemonSet?](content/19-kubernetes/10-kubernetes-state.md) (medium)
- [A Pod isn't running. How do you find out why?](content/19-kubernetes/11-kubernetes-troubleshooting.md) (medium)
- [How do you set memory and CPU for Java in Kubernetes?](content/19-kubernetes/09-kubernetes-java-resources.md) (hard)

### Coding exercises

- [What does big O mean, and which complexities should you know?](content/20-coding/01-big-o.md) (easy)
- [Reverse a string and check whether it's a palindrome](content/20-coding/02-strings-reverse-palindrome.md) (easy)
- [Check whether two strings are anagrams, and group anagrams](content/20-coding/03-strings-anagram.md) (easy)
- [Find duplicates and the first character that doesn't repeat](content/20-coding/04-strings-duplicates.md) (easy)
- [Find two numbers that add up to a target](content/20-coding/07-arrays-two-sum.md) (easy)
- [Fibonacci, primes, greatest common divisor and other number exercises](content/20-coding/18-number-exercises.md) (easy)
- [Convert numbers: binary, text to int, Roman numerals](content/20-coding/19-number-conversion.md) (easy)
- [Find the longest substring without repetition and the longest palindrome](content/20-coding/05-strings-substrings.md) (medium)
- [Print all permutations and all subsets](content/20-coding/06-strings-permutations.md) (medium)
- [Find the maximum subarray sum and the best day to buy and sell](content/20-coding/08-arrays-maximum-subarray.md) (medium)
- [Find a missing number, leaders, the second largest, and rotate an array](content/20-coding/09-arrays-exercises.md) (medium)
- [Implement binary search, also in a rotated array](content/20-coding/10-binary-search.md) (medium)
- [Explain and implement the common sorting algorithms](content/20-coding/11-sorting-algorithms.md) (medium)
- [Reverse a linked list, find its middle and detect a cycle](content/20-coding/12-linked-list-exercises.md) (medium)
- [Check brackets, and build a stack with a minimum and a queue from two stacks](content/20-coding/13-stack-queue-exercises.md) (medium)
- [Walk through a binary tree: in-order, pre-order, post-order and by level](content/20-coding/14-tree-traversal.md) (medium)
- [Work with a binary search tree: insert, delete, check, common ancestor](content/20-coding/15-bst-exercises.md) (medium)
- [Rotate a matrix, read it in a spiral, and multiply two](content/20-coding/17-matrix-exercises.md) (medium)
- [Build an LRU cache and a simple hash map](content/20-coding/20-lru-cache-exercise.md) (medium)
- [Merge overlapping intervals, and find out how many rooms or platforms you need](content/20-coding/22-intervals-exercises.md) (medium)
- [Find the shortest path in a graph](content/20-coding/16-graph-exercises.md) (hard)
- [Design a vending machine (object-oriented design)](content/20-coding/21-design-exercise.md) (hard)
- [What is dynamic programming? Solve climbing stairs, coin change and the longest common subsequence](content/20-coding/23-dynamic-programming.md) (hard)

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
- A new folder needs a title in `content/modules.json`. The order there is the order in the course.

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

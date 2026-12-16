---
id: pattern-categories
title: What are the three categories of design patterns?
level: easy
java: all versions
---

## Short answer

Creational patterns are about creating objects, such as Builder and Factory. Structural patterns combine objects, such as Adapter and Decorator. Behavioral patterns organize how they work together, such as Strategy and Observer. They come from the 1994 book by the "Gang of Four".

<details>
<summary><strong>Deep dive</strong></summary>

| Category | Patterns | You meet them in |
|---|---|---|
| Creational | Singleton, Factory Method, Abstract Factory, Builder, Prototype | Spring beans, `List.of`, `HttpRequest.newBuilder` |
| Structural | Adapter, Decorator, Proxy, Facade, Composite, Bridge, Flyweight | `Arrays.asList`, I/O streams, `@Transactional` |
| Behavioral | Strategy, Observer, Template Method, Iterator, Command, State, Chain of Responsibility, Visitor, Mediator, Memento, Interpreter | `Comparator`, events, servlet filters |

**The less known ones in a sentence**

- **Facade:** one simple entrance to a complicated system, such as SLF4J for logging.
- **Composite:** a single thing and a group of them are treated the same, such as files and folders.
- **Flyweight:** many places share the same object, such as `Integer.valueOf` for small numbers.
- **Chain of Responsibility:** a request passes several handlers, such as filters in a web application.
- **Command:** an action as an object, such as a `Runnable` in a queue.
- **Template Method:** the parent defines the steps, and the subclasses fill some of them in.

**Why learn them?** Mostly for the shared words. "That's a decorator" saves a long explanation.

</details>

## Likely follow-ups

- **What's the difference between Facade and Adapter?** A facade makes something *simpler*. An adapter makes it *fit* an interface that's expected.
- **Which do you use most?** Strategy, Builder, Factory and Observer are common honest answers, with an example for each.

## Common trap

Looking for a place to use a pattern. Begin with the problem. Many need no pattern.

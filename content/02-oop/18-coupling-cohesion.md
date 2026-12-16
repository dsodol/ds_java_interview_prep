---
id: coupling-cohesion
title: What do coupling and cohesion mean?
level: medium
java: all versions
---

## Short answer

Coupling is how strongly classes depend on each other. Cohesion is how well the things inside a class belong together. Aim for low coupling and high cohesion: then a change stays in one place.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class CouplingCohesion {
    record City(String name) {}
    record Address(City city) {}
    static class Customer {
        private final Address address;
        Customer(Address address) { this.address = address; }
        Address address()         { return address; }
        String cityName()         { return address.city().name(); }
    }

    public static void main(String[] args) {
        Customer c = new Customer(new Address(new City("Oslo")));
        System.out.println(c.address().city().name());    // knows the structure of three classes
        System.out.println(c.cityName());                 // knows only the customer
    }
}
```

```output
Oslo
Oslo
```

The first line breaks the **Law of Demeter**: talk only to your direct neighbors. If `Address` changes, all code with such chains has to change.

**Signs of high coupling:** a small change touches ten files, a test needs many mocks, two classes always change together.

**Signs of low cohesion:** names such as `Utils` or `Manager`, fields that only some of the methods use, a class with 2,000 lines, called a *God object*.

**What helps:** depend on interfaces, pass in dependencies, use events, and split a class where its groups of fields and methods don't touch each other.

</details>

## Likely follow-ups

- **How do you split a God object?** In small steps: write tests first, move one group of methods with its fields into a new class, and let the old class pass calls on until nobody uses it directly.
- **Does the Law of Demeter forbid streams and builders?** No. They return the same kind of object again. It's about reaching deep into the structure of others.

## Common trap

Trying to remove all coupling. Parts that work together must know something about each other. The question is how much.

---
id: factory-pattern
title: What is the difference between Factory Method and Abstract Factory?
level: medium
java: all versions
---

## Short answer

A factory method creates one kind of object and hides which class it is. An abstract factory creates a whole family of objects that fit together, such as all the controls for one look. Most of the time, a simple static factory method is enough.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class FactoryPattern {
    sealed interface Notification permits Email, Sms {
        String send(String text);
        static Notification of(String channel) {                  // simple static factory
            return switch (channel) {
                case "email" -> new Email();
                case "sms" -> new Sms();
                default -> throw new IllegalArgumentException("unknown channel: " + channel);
            };
        }
    }
    record Email() implements Notification { public String send(String t) { return "email: " + t; } }
    record Sms() implements Notification   { public String send(String t) { return "sms: " + t; } }

    interface Button { String draw(); }
    interface Window { String draw(); }
    interface Theme { Button button(); Window window(); }          // abstract factory: a matching family
    record Dark() implements Theme {
        public Button button() { return () -> "dark button"; }
        public Window window() { return () -> "dark window"; }
    }

    static String screen(Theme theme) { return theme.window().draw() + " with " + theme.button().draw(); }

    public static void main(String[] args) {
        System.out.println(Notification.of("sms").send("hello"));
        System.out.println(screen(new Dark()));
    }
}
```

```output
sms: hello
dark window with dark button
```

| | Who decides | Creates |
|---|---|---|
| Static factory method | An argument | One object |
| Factory Method | A subclass overrides a method | One object |
| Abstract Factory | The factory you pass in | Several that fit together |

**Advantages over a constructor:** it has a name, may return an existing object, and can return any subtype. `LocalDate.of`, `Optional.empty` and `Executors.newFixedThreadPool` all work like this.

**In Spring,** `@Bean` methods are factory methods, and the container is one large factory.

</details>

## Likely follow-ups

- **How do you add a new type without changing the `switch`?** Let each type register itself in a map, or inject all the implementations with Spring.
- **What is a Prototype?** Another creational pattern: new objects are made by copying an existing one.

## Common trap

Writing a factory for a class with only one implementation and a simple constructor.

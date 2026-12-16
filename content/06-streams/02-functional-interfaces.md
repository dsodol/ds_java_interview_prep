---
id: functional-interfaces
title: Which functional interfaces should you know?
level: easy
java: 8 and later
---

## Short answer

`Function<T, R>` turns a value into another, `Predicate<T>` answers yes or no, `Consumer<T>` uses a value and returns nothing, and `Supplier<T>` creates a value. `UnaryOperator` and `BinaryOperator` are for functions whose input and output have the same type.

<details>
<summary><strong>Deep dive</strong></summary>

| Interface | Method | Example |
|---|---|---|
| `Function<T, R>` | `R apply(T)` | `User::name` |
| `BiFunction<T, U, R>` | `R apply(T, U)` | `(a, b) -> a + b` |
| `Predicate<T>` | `boolean test(T)` | `s -> s.isEmpty()` |
| `Consumer<T>` | `void accept(T)` | `System.out::println` |
| `Supplier<T>` | `T get()` | `ArrayList::new` |
| `UnaryOperator<T>` | `T apply(T)` | `String::trim` |
| `BinaryOperator<T>` | `T apply(T, T)` | `Integer::sum` |
| `Runnable` | `void run()` | `() -> refresh()` |
| `Callable<V>` | `V call() throws Exception` | `() -> download()` |

They can be combined:

```java
import java.util.List;
import java.util.function.Function;
import java.util.function.Predicate;

public class FunctionalInterfaces {
    public static void main(String[] args) {
        Function<String, String> trim = String::trim;
        Function<String, Integer> length = trim.andThen(String::length);
        System.out.println(length.apply("  java "));

        Predicate<String> blank = String::isBlank;
        Predicate<String> isShort = s -> s.length() < 4;
        System.out.println(List.of("", "cat", "horse").stream().filter(blank.negate().and(isShort)).toList());
    }
}
```

```output
4
[cat]
```

There are versions for primitives that avoid boxing, such as `IntPredicate`, `ToIntFunction` and `IntBinaryOperator`.

</details>

## Likely follow-ups

- **What does `@FunctionalInterface` do?** The compiler checks that there's exactly one abstract method. It's optional, but stops someone from adding a second one by mistake.
- **What's the difference between `andThen` and `compose`?** `f.andThen(g)` runs `f` first. `f.compose(g)` runs `g` first.
- **What is a higher-order function?** One that takes a function or returns one, such as `map` or `Comparator.comparing`.

## Common trap

Creating your own interface for something the JDK already has. Do it only when the name makes the code clearer, or when you need a checked exception.

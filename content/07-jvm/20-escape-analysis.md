---
id: escape-analysis
title: What is escape analysis?
level: hard
java: all versions
---

## Short answer

The JIT compiler checks whether an object can be seen outside the method that creates it. If not, it doesn't need to create the object at all. It can keep the fields in CPU registers and remove locks on the object.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class EscapeAnalysis {
    record Point(double x, double y) {
        double distanceTo(Point other) { return Math.hypot(x - other.x, y - other.y); }
    }

    // Both points stay inside this method. After optimization, neither has to be created.
    static double length(double x, double y) {
        return new Point(0, 0).distanceTo(new Point(x, y));
    }

    static Point last;
    // This one escapes through a static field, so it must really exist.
    static void remember(double x, double y) { last = new Point(x, y); }

    public static void main(String[] args) {
        double total = 0;
        for (int i = 0; i < 100_000; i++) total += length(3, 4);
        System.out.println(total);
        remember(1, 2);
        System.out.println(last);
    }
}
```

```output
500000.0
Point[x=1.0, y=2.0]
```

**An object escapes when** it's returned, stored in a field or collection, or passed to a method that the compiler can't inline.

**What the compiler can do when it doesn't escape**

- *Scalar replacement:* the fields become simple local variables.
- *Lock elision:* `synchronized` on an object that only one thread can see is removed.

People often say that the object is "allocated on the stack". HotSpot doesn't do that. It doesn't create an object at all.

**What this means for you:** small helper objects, iterators and `Optional`s in busy code are often free. Write clear code first. If a profiler shows that too many objects are created, check whether one of them escapes.

</details>

## Likely follow-ups

- **Why does it depend on inlining?** If a method isn't inlined, the compiler doesn't know what happens to the object inside and must assume that it escapes.
- **Can you rely on it?** No. It's an optimization that can disappear after a small code change. Measure if it matters.

## Common trap

Saying "Java allocates objects on the stack if they're small". Size isn't the question. What counts is whether the object leaves the method.

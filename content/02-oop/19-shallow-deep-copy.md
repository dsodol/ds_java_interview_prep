---
id: shallow-deep-copy
title: What is the difference between a shallow and a deep copy?
level: medium
java: all versions
---

## Short answer

A shallow copy creates a new object, but shares the objects its fields refer to. A deep copy also copies those. Java's `clone()` makes a shallow copy and is easy to get wrong. Prefer a copy constructor, or immutable objects that needn't be copied.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.List;

public class ShallowDeepCopy {
    static class Item {
        String name;
        Item(String name) { this.name = name; }
        Item(Item other)  { this.name = other.name; }                 // copy constructor
    }
    static class Cart implements Cloneable {
        List<Item> items = new ArrayList<>();
        Cart() {}
        Cart(Cart other) { for (Item i : other.items) items.add(new Item(i)); }   // deep
        @Override public Cart clone() {                                           // shallow
            try { return (Cart) super.clone(); } catch (CloneNotSupportedException e) { throw new AssertionError(e); }
        }
    }

    public static void main(String[] args) {
        Cart original = new Cart();
        original.items.add(new Item("tea"));
        Cart shallow = original.clone();
        Cart deep = new Cart(original);

        original.items.getFirst().name = "coffee";
        original.items.add(new Item("milk"));
        System.out.println("shallow " + shallow.items.size() + " " + shallow.items.getFirst().name);
        System.out.println("deep " + deep.items.size() + " " + deep.items.getFirst().name);
    }
}
```

```output
shallow 2 coffee
deep 1 tea
```

**Problems with `clone()`**

- `Cloneable` has no methods. Without it, `clone()` throws a `CloneNotSupportedException`.
- It creates the object without calling a constructor.
- `final` fields can't be given their own copy afterwards.

**For arrays,** `clone()` is fine. For collections, `new ArrayList<>(list)` is a shallow copy.

**For large object graphs,** some people write the object to JSON and read it back. It's simple, but slow.

</details>

## Likely follow-ups

- **What is the Prototype pattern?** New objects are created by copying an existing one, for example a document from a template.
- **What is a defensive copy?** A copy made when taking in or giving out mutable data, so nobody can change your state from outside.

## Common trap

Believing that `new ArrayList<>(list)` copies the elements. It copies the references.

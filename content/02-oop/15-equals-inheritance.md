---
id: equals-inheritance
title: Can you add a field in a subclass and still keep the equals() contract?
level: hard
java: all versions
---

## Short answer

Not if a parent object can still equal a child object. Comparing the new field breaks symmetry, and ignoring it in mixed comparisons breaks transitivity. Use composition, or only treat objects of exactly the same class as equal.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class EqualsInheritance {
    static class Book {
        final String isbn;
        Book(String isbn) { this.isbn = isbn; }
        @Override public boolean equals(Object o) {
            return o instanceof Book b && isbn.equals(b.isbn);
        }
        @Override public int hashCode() { return isbn.hashCode(); }
    }

    static class SignedBook extends Book {
        final String signedBy;
        SignedBook(String isbn, String signedBy) { super(isbn); this.signedBy = signedBy; }
        @Override public boolean equals(Object o) {
            return o instanceof SignedBook s && super.equals(s) && signedBy.equals(s.signedBy);
        }
    }

    public static void main(String[] args) {
        Book plain = new Book("123");
        Book signed = new SignedBook("123", "Ada");

        System.out.println(plain.equals(signed));
        System.out.println(signed.equals(plain));
    }
}
```

```output
true
false
```

The two answers disagree, so symmetry is broken. `list.contains(book)` can then depend on which object's `equals` is called.

If `SignedBook.equals` ignored the signature when compared with a plain `Book`, symmetry would be back. But a book signed by Ada would equal a plain one, which would equal one signed by Bob, while the two signed copies are different. That breaks transitivity.

**Ways out**

| Approach | Result |
|---|---|
| Composition: `SignedBook` holds a `Book` | Contract kept. Usually the best choice |
| `getClass() == o.getClass()` in `equals` | Contract kept, but a subclass never equals its parent |
| `final` class or `record` | The problem can't come up |
| Subclass adds behavior only, no new state | `instanceof` in the parent is fine |

</details>

## Likely follow-ups

- **What's the downside of `getClass()`?** Any subclass counts as different, even one that adds nothing. Hibernate's proxies are generated subclasses, so an entity may not equal its own proxy.
- **Is there an example of this in the JDK?** `java.sql.Timestamp` extends `java.util.Date` and adds nanoseconds. Its documentation warns that `equals` isn't symmetric when you mix the two.

## Common trap

Saying "always use `instanceof`" or "always use `getClass()`". Each is right in some cases. Explain what you give up with either one.

---
id: equals-hashcode
title: Why must you override hashCode() when you override equals()?
level: medium
java: all versions
---

## Short answer

Equal objects must have equal hash codes. Hash-based collections use the hash code to decide where to look, so if it's different they search in the wrong place and never call `equals()`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

public class EqualsHashCode {
    static class Broken {
        final String code;
        Broken(String code) { this.code = code; }
        @Override public boolean equals(Object o) {
            return o instanceof Broken b && code.equals(b.code);
        }
        // no hashCode: every object gets its own, unrelated to the code
    }

    static class Fixed {
        final String code;
        Fixed(String code) { this.code = code; }
        @Override public boolean equals(Object o) {
            return o instanceof Fixed f && code.equals(f.code);
        }
        @Override public int hashCode() { return Objects.hash(code); }
    }

    public static void main(String[] args) {
        System.out.println(new Broken("A1").equals(new Broken("A1")));
        System.out.println(new HashSet<>(Set.of(new Broken("A1"))).contains(new Broken("A1")));
        System.out.println(new HashSet<>(Set.of(new Fixed("A1"))).contains(new Fixed("A1")));
    }
}
```

```output
true
false
true
```

**The `equals` contract**

- *Reflexive:* `x.equals(x)` is true.
- *Symmetric:* `x.equals(y)` and `y.equals(x)` agree.
- *Transitive:* if `x` equals `y` and `y` equals `z`, then `x` equals `z`.
- *Consistent:* repeated calls agree while nothing changes.
- `x.equals(null)` is false.

**The `hashCode` contract:** equal objects have equal hash codes, and the value stays the same while the fields used by `equals` don't change. Unequal objects *may* share a hash code. That's a collision, which is legal but slower.

**In practice,** use the same fields in both methods, and let a `record` or your IDE write them.

</details>

## Likely follow-ups

- **What happens if `hashCode()` always returns 1?** Everything still works, but all entries land in one bucket, so lookups slow down as the map grows.
- **What happens if you change a field after adding the object to a `HashSet`?** The object stays in its old bucket while its hash code has changed, so `contains` and `remove` usually can't find it.
- **How should a JPA entity implement them?** Carefully, because a generated ID is `null` until the entity is saved. Common choices are a business key that never changes, or comparing IDs combined with a constant `hashCode`.

## Common trap

Turning the rule around: "equal hash codes mean equal objects." There are only about 4.3 billion hash codes, so different objects can share one. `"Aa"` and `"BB"` do.

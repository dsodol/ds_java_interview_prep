---
id: access-modifiers
title: What are Java's access levels?
level: easy
java: all versions
---

## Short answer

There are four. `private` is visible in the same top-level class, no modifier means the same package, `protected` adds subclasses in other packages, and `public` is visible everywhere. Use the most restrictive one that works.

<details>
<summary><strong>Deep dive</strong></summary>

| | Same class | Same package | Subclass elsewhere | Everywhere |
|---|---|---|---|---|
| `private` | Yes | No | No | No |
| *(none)* | Yes | Yes | No | No |
| `protected` | Yes | Yes | Yes | No |
| `public` | Yes | Yes | Yes | Yes |

- **`private` works per class, not per object.** A method can read the private fields of another instance of the same class, which is how `equals` usually works.
- **`protected` in another package has a limit.** A subclass can use the member through itself or its own subclasses, but not through a plain reference to the parent type.
- **Top-level classes** can only be `public` or package-private. Nested classes can use all four.
- **Interface members are `public` by default**, unless marked `private`.

**Modules add another layer.** Since Java 9, a `public` class in a named module can only be used by other modules if its package is exported in `module-info.java`.

**In practice:** everything `public` or `protected` in a library is a promise to its users, and hard to change later. Package-private is a good default for classes that aren't part of the API.

</details>

## Likely follow-ups

- **Can tests reach private methods?** Not directly, and it's usually better to test through the public methods. Tests in the same package can use package-private members.
- **Can reflection get around `private`?** Often, with `setAccessible(true)`. The module system blocks it for packages that aren't opened, including most JDK internals.

## Common trap

Describing `protected` as "only subclasses". It also gives access to every class in the same package, so it's less restrictive than having no modifier.

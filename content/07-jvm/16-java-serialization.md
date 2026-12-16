---
id: java-serialization
title: Why is Java's built-in serialization discouraged?
level: medium
java: all versions
---

## Short answer

Reading untrusted data with `ObjectInputStream` can let an attacker run code on your machine. It also ties the stored format to your private fields, so changing a class breaks old data. Use JSON, Protocol Buffers or another explicit format.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.io.*;

public class JavaSerialization {
    static class User implements Serializable {
        private static final long serialVersionUID = 1L;
        final String name;
        final transient String password;
        User(String name, String password) {
            System.out.println("constructor");
            this.name = name;
            this.password = password;
        }
    }

    public static void main(String[] args) throws Exception {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(new User("ada", "secret"));

        User copy = (User) new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray())).readObject();
        System.out.println(copy.name + " " + copy.password);
    }
}
```

```output
constructor
ada null
```

- **The constructor ran only once.** Reading creates the object without it, so your validation is skipped. Records are an exception: they're always created through their constructor.
- **`transient`** fields aren't saved. After reading they have their default value.
- **`serialVersionUID`** identifies the version. Without it, the compiler derives one from the class, and almost any change makes old data unreadable.

**Why it's dangerous:** the data says which classes to create. By combining harmless classes from common libraries, attackers have built chains that run commands *while* the data is being read. Your cast comes too late.

If you can't avoid it, set an `ObjectInputFilter` that allows only the classes you expect.

</details>

## Likely follow-ups

- **Where might you still meet it?** HTTP sessions shared between servers, RMI, and some caches.
- **What does `Serializable` contain?** No methods. It's a *marker interface*.
- **What is `Externalizable`?** An interface where you write and read all fields yourself. It needs a public constructor without parameters.
- **What happens to static fields and parent classes?** Static fields aren't saved, because they belong to the class. If a parent class isn't `Serializable`, its constructor runs when reading, and its fields have their starting values.

## Common trap

Describing only how it works. The interviewer usually wants to hear about the security problem.

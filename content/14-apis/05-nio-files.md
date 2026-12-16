---
id: nio-files
title: How do you work with files and directories in modern Java?
level: medium
java: 7 and later
---

## Short answer

With `Path` and `Files`. Small files you can read in one call with `Files.readString`. For large ones, `Files.lines` reads as you go. `Files.walk` goes through a directory tree. The streams it returns must be closed.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.io.IOException;
import java.nio.file.*;
import java.util.Comparator;
import java.util.stream.Stream;

public class NioFiles {
    public static void main(String[] args) throws IOException {
        Path dir = Files.createTempDirectory("demo");
        Path file = dir.resolve("notes").resolve("a.txt");
        Files.createDirectories(file.getParent());
        Files.writeString(file, "one\ntwo\n");
        Files.writeString(file, "three\n", StandardOpenOption.APPEND);

        System.out.println(Files.readAllLines(file) + " " + Files.size(file) + " " + file.getFileName());
        System.out.println(dir.relativize(file).getNameCount() + " " + Path.of("/a/b/../c").normalize().getFileName());

        try (Stream<Path> tree = Files.walk(dir)) {
            System.out.println(tree.filter(Files::isRegularFile).count() + " file");
        }
        Files.move(file, dir.resolve("b.txt"), StandardCopyOption.REPLACE_EXISTING);
        System.out.println(Files.exists(file) + " " + Files.exists(dir.resolve("b.txt")));

        try (Stream<Path> tree = Files.walk(dir)) {                      // delete: deepest first
            for (Path p : tree.sorted(Comparator.reverseOrder()).toList()) Files.delete(p);
        }
        System.out.println(Files.exists(dir));
    }
}
```

```output
[one, two, three] 14 a.txt
2 c
1 file
false true
false
```

| Method | What it does |
|---|---|
| `Files.list(dir)` | One level |
| `Files.walk(dir)` | All levels |
| `Files.find(dir, depth, test)` | Searching |
| `FileSystems.newFileSystem(zip)` | Work inside a ZIP file as if it were a directory |
| `WatchService` | Be told about changes |

**Why not the old `File`?** Its methods return only `false` when something fails. `Files` throws an exception with the reason.

**A security trap:** if part of the path comes from a user, `../../etc/passwd` may reach other files. Normalize the path and check that it still starts with your directory.

</details>

## Likely follow-ups

- **How do you write a file safely?** Write to a temporary file in the same directory, then move it with `ATOMIC_MOVE`. Readers never see half a file.
- **What is the difference between `resolve` and `relativize`?** `resolve` joins two paths. `relativize` gives the way from one to the other.

## Common trap

Forgetting to close `Files.walk` or `Files.lines`. They keep files open.

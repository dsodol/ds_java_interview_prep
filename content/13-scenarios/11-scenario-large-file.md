---
id: scenario-large-file
title: How do you process a 10 GB file with 512 MB of memory?
level: medium
java: any
---

## Short answer

Never load it completely. Read it line by line or in blocks, process each piece and forget it. Write results in batches. Remember your position, so you can continue after an error, and don't keep anything that grows with the size of the file.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.stream.*;

public class ScenarioLargeFile {
    static Map<String, Long> totals(Path file) throws IOException {
        try (Stream<String> lines = Files.lines(file)) {                  // reads as it goes, must be closed
            return lines.map(line -> line.split(","))
                    .collect(Collectors.groupingBy(p -> p[0], TreeMap::new, Collectors.summingLong(p -> Long.parseLong(p[1]))));
        }
    }

    public static void main(String[] args) throws IOException {
        Path file = Files.createTempFile("sales", ".csv");
        try {
            Files.write(file, (Iterable<String>) IntStream.range(0, 300_000).mapToObj(i -> (i % 3 == 0 ? "tea" : "milk") + "," + 1)::iterator);
            System.out.println(totals(file));
        } finally {
            Files.delete(file);
        }
    }
}
```

```output
{milk=200000, tea=100000}
```

Memory use depends on the number of *different products*, not on the number of lines.

| Uses too much memory | Better |
|---|---|
| `Files.readAllLines`, `Files.readString` | `Files.lines`, `BufferedReader` |
| Reading a whole JSON document into objects | A streaming parser such as Jackson's `JsonParser` |
| Collecting all results in a list | Write every 1,000 to the database |
| One transaction for everything | Commit in portions |
| A `byte[]` for an upload | Pass on the `InputStream` |

**What if you have to sort it, and it doesn't fit?** Sort pieces that fit into memory, write each to a file, then merge them with a `PriorityQueue`. That's *external sorting*. Or let a database do it.

**For real jobs,** also plan for: lines that are broken (count and log them, don't stop), continuing after a crash, and starting the same file twice by accident.

</details>

## Likely follow-ups

- **Can you do it in parallel?** Yes. One thread reads, several process, with a queue of limited size in between. Or split the file into ranges, and have each range start at a line break. First check whether the disk or the CPU is the limit.
- **How do you find duplicates in such a file?** Split it by hash into smaller files. Equal lines end up in the same one, and each fits into memory.

## Common trap

Forgetting to close `Files.lines`. The file stays open, and after enough runs you get `Too many open files`.

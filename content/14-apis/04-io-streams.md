---
id: io-streams
title: What is the difference between InputStream and Reader?
level: easy
java: all versions
---

## Short answer

`InputStream` and `OutputStream` move bytes, `Reader` and `Writer` move characters. An `InputStreamReader` connects the two, using a charset such as UTF-8. Buffered versions read larger blocks at a time and are much faster for small pieces.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.zip.*;

public class IoStreams {
    public static void main(String[] args) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (Writer out = new BufferedWriter(new OutputStreamWriter(new GZIPOutputStream(bytes), StandardCharsets.UTF_8))) {
            out.write("line 1\nsm\u00f8rrebr\u00f8d\n");
        }
        System.out.println(bytes.size() > 0);

        try (BufferedReader in = new BufferedReader(new InputStreamReader(
                new GZIPInputStream(new ByteArrayInputStream(bytes.toByteArray())), StandardCharsets.UTF_8))) {
            String line;
            while ((line = in.readLine()) != null) System.out.println(line.length());
        }
        System.out.println("\u00f8".getBytes(StandardCharsets.UTF_8).length + " bytes for one character");
        System.out.printf("%d %s%n", 5, "done");
    }
}
```

```output
true
6
10
2 bytes for one character
5 done
```

**Wrapping streams is the Decorator pattern:** each layer adds one thing: unpacking, decoding, buffering.

| Class | For |
|---|---|
| `FileInputStream`, `FileOutputStream` | Raw bytes of a file |
| `BufferedReader` | Lines of text |
| `ObjectInputStream` | Java serialization. Avoid it |
| `DataInputStream` | Primitive values in binary form |
| `ZipInputStream`, `GZIPInputStream` | A ZIP archive with several files, or one compressed stream |

**`System.in`, `System.out` and `System.err`** are streams that are already open. Errors go to `err`, so that they can be separated from the normal output. For input from a person, use `Scanner` or `BufferedReader`.

**`print`, `println`, `printf`:** without a line break, with one, and with a format.

</details>

## Likely follow-ups

- **What does `flush()` do?** It writes what's still in the buffer. `close()` does it automatically.
- **What is `transferTo`?** `in.transferTo(out)` copies everything, without a loop of your own.

## Common trap

Leaving out the charset. Before Java 18, the default depended on the computer, and special characters broke on another one.

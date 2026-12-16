---
id: junit-basics
title: What do you need to know about JUnit 5 and 6?
level: easy
java: 17 and later
---

## Short answer

`@Test` marks a test, and JUnit creates a new object of the test class for each one. `@BeforeEach` prepares it. `@ParameterizedTest` runs the same test with several values, and `assertThrows` checks for an exception.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.platform.launcher.core.LauncherFactory;
import org.junit.platform.launcher.listeners.SummaryGeneratingListener;
import static org.junit.jupiter.api.Assertions.*;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;
import static org.junit.platform.launcher.core.LauncherDiscoveryRequestBuilder.request;

public class JunitBasics {
    static class LeapYearTest {
        int counter = 0;                                // new for each test

        @BeforeEach void count() { counter++; }

        @Test void startsFresh()      { assertEquals(1, counter); }
        @Test void stillStartsFresh() { assertEquals(1, counter); }

        @ParameterizedTest
        @CsvSource({"2024, true", "2023, false", "1900, false", "2000, true"})
        void knowsLeapYears(int year, boolean expected) { assertEquals(expected, java.time.Year.isLeap(year)); }

        @Test void rejectsText() {
            var e = assertThrows(NumberFormatException.class, () -> Integer.parseInt("x"));
            assertTrue(e.getMessage().contains("x"));
        }
    }

    public static void main(String[] args) {             // normally, your build tool does this
        var summary = new SummaryGeneratingListener();
        LauncherFactory.create().execute(request().selectors(selectClass(LeapYearTest.class)).build(), summary);
        System.out.println(summary.getSummary().getTestsSucceededCount() + " passed, "
                + summary.getSummary().getTestsFailedCount() + " failed");
    }
}
```

```output
7 passed, 0 failed
```

| Annotation | Runs |
|---|---|
| `@BeforeAll`, `@AfterAll` | Once per class, normally `static` |
| `@BeforeEach`, `@AfterEach` | Around each test |
| `@Nested` | Groups tests in an inner class |
| `@Disabled("why")` | Skips a test |
| `@ExtendWith` | Adds an extension, such as Mockito or Spring |

**`assertAll`** runs several checks and reports all failures, instead of stopping at the first.

</details>

## Likely follow-ups

- **What changed from JUnit 4?** Other package and annotation names, extensions instead of runners, parameterized tests that are easy to write, and test methods no longer need to be `public`.
- **What's new in JUnit 6?** It needs Java 17, and all its parts now share one version number. The tests themselves look like those for JUnit 5.
- **Why do people use AssertJ?** Its checks read like sentences and give better messages: `assertThat(names).containsExactly("Ada", "Bob")`.

## Common trap

Swapping the arguments of `assertEquals`. The expected value comes first. Otherwise the error message says the opposite.

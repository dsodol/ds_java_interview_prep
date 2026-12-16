---
id: collect-grouping
title: How do you group and summarize data with streams?
level: medium
java: 8 and later
---

## Short answer

Use `Collectors.groupingBy(key)` to get a map of lists. Pass a second collector, such as `counting()`, `summingInt()` or `mapping()`, to summarize each group instead.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import static java.util.stream.Collectors.*;

public class CollectGrouping {
    record Sale(String region, String product, int amount) {}

    public static void main(String[] args) {
        List<Sale> sales = List.of(new Sale("west", "tea", 30), new Sale("east", "tea", 20),
                new Sale("west", "milk", 5), new Sale("east", "milk", 40));

        Map<String, Integer> perRegion = sales.stream().collect(groupingBy(Sale::region, TreeMap::new, summingInt(Sale::amount)));
        System.out.println(perRegion);
        Map<String, String> products = sales.stream().collect(groupingBy(Sale::region, TreeMap::new, mapping(Sale::product, joining("+"))));
        System.out.println(products);
        System.out.println(sales.stream().collect(partitioningBy(s -> s.amount() >= 30, counting())));

        Map<String, Integer> totals = sales.stream().collect(groupingBy(Sale::product, summingInt(Sale::amount)));
        System.out.println(totals.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .map(Map.Entry::getKey).toList());
    }
}
```

```output
{east=60, west=35}
{east=tea+milk, west=tea+milk}
{false=2, true=2}
[tea, milk]
```

`joining` keeps the order of the source inside each group. It doesn't sort the products.

- `groupingBy(key)` gives a `HashMap` with lists. The version with three arguments lets you choose the map, such as `TreeMap::new`.
- `partitioningBy` always returns both keys, `true` and `false`, even if one group is empty.
- `teeing`, added in Java 12, feeds two collectors at once and combines their results.

</details>

## Likely follow-ups

- **How does this compare to SQL?** `groupingBy` is `GROUP BY`, the second collector is `SUM` or `COUNT`, and filtering the entries afterwards is `HAVING`. If the data comes from a database, let the database do it.
- **What does `counting()` return?** A `Long`, not an `Integer`.

## Common trap

Grouping into lists and then streaming over each list to add it up. The second collector does it in one step.

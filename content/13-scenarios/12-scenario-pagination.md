---
id: scenario-pagination
title: Page 1 of a list is fast, but page 10,000 takes seconds. Why, and what do you do?
level: medium
java: any
---

## Short answer

With `OFFSET`, the database has to read and throw away all the rows before the page. Instead, remember the last row of the current page and ask for the rows after it: `WHERE id > :last ORDER BY id LIMIT 20`. With an index, every page is then equally fast.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.h2.jdbcx.JdbcDataSource;
import org.springframework.jdbc.core.simple.JdbcClient;
import java.util.List;

public class ScenarioPagination {
    record Post(int id, int score) {}

    public static void main(String[] args) {
        var ds = new JdbcDataSource();
        ds.setUrl("jdbc:h2:mem:page;DB_CLOSE_DELAY=-1");
        JdbcClient jdbc = JdbcClient.create(ds);
        jdbc.sql("create table post (id int primary key, score int)").update();
        jdbc.sql("create index post_order on post (score desc, id desc)").update();
        for (int id = 1; id <= 6; id++) jdbc.sql("insert into post values (?, ?)").params(id, id / 2 * 10).update();

        List<Post> first = jdbc.sql("select * from post order by score desc, id desc limit 2").query(Post.class).list();
        System.out.println(first);

        jdbc.sql("insert into post values (7, 99)").update();        // a new post arrives while you read

        System.out.println("offset: " + jdbc.sql("select * from post order by score desc, id desc limit 2 offset 2").query(Post.class).list());
        Post last = first.getLast();
        System.out.println("keyset: " + jdbc.sql("select * from post where (score, id) < (?, ?) order by score desc, id desc limit 2")
                .params(last.score(), last.id()).query(Post.class).list());
    }
}
```

```output
[Post[id=6, score=30], Post[id=5, score=20]]
offset: [Post[id=5, score=20], Post[id=4, score=20]]
keyset: [Post[id=4, score=20], Post[id=3, score=10]]
```

**`OFFSET` also gives wrong pages.** A new post moved everything down by one, so post 5 appears a second time. With the *keyset* method, the next page starts exactly where the last one ended.

`(score, id) < (?, ?)` compares both columns together: a lower score, or the same score and a lower ID. The index has the same order, so the database jumps straight to the right place.

| | `OFFSET` | Keyset |
|---|---|---|
| Deep pages | Slower and slower | Always fast |
| Jump to page 500 | Possible | Not possible, only next and previous |
| When rows are added | Duplicates or gaps | Stable |
| Good for | Small tables, admin pages | Endless scrolling, APIs, exports |

</details>

## Likely follow-ups

- **What do you give the client?** A cursor: the values of the last row, encoded as text. The client sends it back without having to understand it.
- **What else makes such pages slow?** The total number of results. `count(*)` over millions of rows can take longer than the page itself. Show "more than 1,000", or leave it out. In Spring Data, return a `Slice` instead of a `Page`.

## Common trap

Sorting by a column that isn't unique, such as the date. Rows with the same value can then appear twice or not at all. Always add the ID as the last sort column.

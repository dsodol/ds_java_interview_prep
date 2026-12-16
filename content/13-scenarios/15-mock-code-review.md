---
id: mock-code-review
title: Review this class: which problems do you see?
level: hard
java: any
---

## Short answer

Name the serious ones first. This class isn't thread-safe although all requests share it, it builds SQL from user input, never closes its connection, hides errors, and compares strings with `==`. Then mention design and style, and say what you'd fix first.

<details>
<summary><strong>Deep dive</strong></summary>

**The code under review**

```
@Service
public class UserService {
    private Map<String, User> cache = new HashMap<>();
    @Autowired private DataSource dataSource;

    public User find(String name) {
        if (cache.containsKey(name)) return cache.get(name);
        User user = null;
        try {
            Connection c = dataSource.getConnection();
            ResultSet r = c.createStatement().executeQuery("select * from users where name = '" + name + "'");
            if (r.next()) user = new User(r.getString("name"), r.getString("role"));
        } catch (Exception e) { }
        cache.put(name, user);
        return user;
    }

    public boolean isAdmin(User user) { return user.role == "ADMIN"; }
}
```

Try to find the problems yourself before you read on.

| How serious | Problem | Effect |
|---|---|---|
| Critical | SQL built from `name` | SQL injection |
| Critical | `role == "ADMIN"` | Text from the database isn't the same object, so nobody is an admin |
| High | The connection is never closed | The pool is empty after a few calls |
| High | `HashMap` shared by many threads | Lost entries and wrong results |
| High | Empty `catch` | If the database is down, users seem not to exist. And that gets cached |
| High | The cache has no limit and no expiry | A memory leak, and old roles stay valid |
| Medium | `null` as a result | Callers forget to check it |
| Low | Field injection, `select *` | Harder to test and to change |

**A better version**

```java spring
import org.h2.jdbcx.JdbcDataSource;
import org.springframework.jdbc.core.simple.JdbcClient;
import java.util.Optional;

public class MockCodeReview {
    enum Role { ADMIN, MEMBER }
    record User(String name, Role role) {
        boolean isAdmin() { return role == Role.ADMIN; }          // == is right for enums
    }

    static class UserService {
        private final JdbcClient jdbc;
        UserService(JdbcClient jdbc) { this.jdbc = jdbc; }

        Optional<User> find(String name) {                         // errors reach the caller
            return jdbc.sql("select name, role from users where name = :name").param("name", name)
                    .query((r, row) -> new User(r.getString("name"), Role.valueOf(r.getString("role")))).optional();
        }
    }

    public static void main(String[] args) {
        var ds = new JdbcDataSource();
        ds.setUrl("jdbc:h2:mem:review;DB_CLOSE_DELAY=-1");
        JdbcClient jdbc = JdbcClient.create(ds);
        jdbc.sql("create table users (name varchar(50), role varchar(10))").update();
        jdbc.sql("insert into users values ('ada', 'ADMIN')").update();

        UserService users = new UserService(jdbc);
        System.out.println(users.find("ada").map(User::isAdmin).orElse(false));
        System.out.println(users.find("x' or '1'='1").isPresent());
    }
}
```

```output
true
false
```

**The cache is gone on purpose.** A lookup by an indexed name takes about a millisecond. If measurements show that it's needed, add Caffeine with a size limit and a short lifetime, and think about how quickly a lost admin role must take effect.

</details>

## Likely follow-ups

- **How do you give such feedback to a colleague?** Talk about the code and not the person, explain the effect, and suggest a solution. Separate what must be fixed from what's a matter of taste.
- **What do you look at first in any review?** Does it do the right thing? Is it safe? What happens when something fails? Only then names and formatting, which tools can check.

## Common trap

Starting with the formatting or the missing `final`. That shows you overlooked what matters.

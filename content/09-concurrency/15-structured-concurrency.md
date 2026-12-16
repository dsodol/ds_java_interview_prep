---
id: structured-concurrency
title: What are structured concurrency and scoped values?
level: hard
java: 25 and later, partly preview
---

## Short answer

Structured concurrency treats several parallel subtasks as one unit: if one fails, the others are cancelled, and none outlives the block that started it. It's still a preview feature. Scoped values pass data to called methods and subtasks safely, and are final since Java 25.

<details>
<summary><strong>Deep dive</strong></summary>

**The problem with an executor:** suppose `loadOrders` fails at once. Your method still waits for `loadUser`, because the two don't know of each other. If your own thread is interrupted, both keep running.

**With structured concurrency, as previewed in Java 25:**

```
try (var scope = StructuredTaskScope.open()) {
    Subtask<User> user = scope.fork(() -> loadUser(id));
    Subtask<List<Order>> orders = scope.fork(() -> loadOrders(id));
    scope.join();                         // waits for both, throws if one failed
    return new Page(user.get(), orders.get());
}                                         // no subtask is left running here
```

It does for threads what `try`-with-resources did for files. The structure of the code shows how long something lives, and thread dumps show which task belongs to which.

**Scoped values** replace many uses of `ThreadLocal`:

```
static final ScopedValue<User> CURRENT_USER = ScopedValue.newInstance();

ScopedValue.where(CURRENT_USER, user).run(() -> handle(request));
// anywhere inside:  CURRENT_USER.get()
```

| | `ThreadLocal` | `ScopedValue` |
|---|---|---|
| Can be changed | Yes, from anywhere | No |
| Lives until | You call `remove()` | The block ends |
| Passed to subtasks | By copying | Without copying |

</details>

## Likely follow-ups

- **How do you use a preview feature?** With `--enable-preview` when compiling and running. The API can still change, so don't build production code on it.
- **How do you get a similar effect today?** With `ExecutorService.invokeAll` in a `try` block, or with `CompletableFuture` and your own code for cancelling.

## Common trap

Describing it as finished. Its API changed between previews, and it was still in preview in Java 27. Only scoped values are final.

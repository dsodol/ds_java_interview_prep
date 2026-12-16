---
id: api-versioning
title: How do you version a REST API?
level: medium
java: any
---

## Short answer

Usually in the path, `/v1/orders`, because it's visible and simple. Others use a header or the media type. More important than the method: avoid breaking changes, so you rarely need a new version, and give clients plenty of time.

<details>
<summary><strong>Deep dive</strong></summary>

| Way | Example | For | Against |
|---|---|---|---|
| Path | `/v1/orders` | Visible, easy to test and route | The address of the resource changes |
| Parameter | `/orders?version=1` | Simple | Easily forgotten |
| Header | `X-API-Version: 1` | Clean addresses | Not visible in the browser |
| Media type | `Accept: application/vnd.shop.v1+json` | Closest to the idea of REST | Complicated |

**Spring Framework 7 supports this directly:** you choose where the version is found, and write it at the method:

```
@GetMapping(path = "/orders/{id}", version = "2")
OrderV2 order(@PathVariable long id) { ... }
```

**How to retire a version**

1. Announce it early, with a date.
2. Send headers with the old version: `Deprecation` and `Sunset` with the date.
3. Measure who still uses it, and talk to them.
4. Turn it off for an hour as a test, then for good.

**Inside, keep only one model.** Convert the old version at the edge, in the controller. Otherwise you maintain all the business logic twice.

</details>

## Likely follow-ups

- **When do you need a new version?** Only for a change that breaks clients. A new optional field isn't one.
- **How many versions should run at the same time?** As few as possible. Two are common.

## Common trap

Creating `/v2` for each small change. Every version costs tests, documentation and support.

---
id: hateoas
title: What is HATEOAS?
level: medium
java: any
---

## Short answer

The server puts links into its answers that show what the client can do next. The client follows them and doesn't have to build addresses itself. The idea is part of the original REST, but is rarely used completely.

<details>
<summary><strong>Deep dive</strong></summary>

```
{
  "id": 17,
  "status": "OPEN",
  "total": 50,
  "_links": {
    "self":   { "href": "/orders/17" },
    "cancel": { "href": "/orders/17/cancellation" },
    "pay":    { "href": "/orders/17/payment" }
  }
}
```

If the order is paid, the links `cancel` and `pay` are missing. The client shows a button only if the link is there, so it doesn't need to know the rules.

The name stands for *Hypermedia as the Engine of Application State*.

**For**

- The server can change addresses.
- Business rules stay on the server.
- Newcomers can explore the API.

**Against**

- Larger answers and more work on both sides.
- Most clients build in the addresses anyway.
- With OpenAPI, there's a good description outside the answers.

**A useful part of the idea** is common: links to the next and previous page in lists.

**In Spring,** Spring HATEOAS creates the links from the controller methods: `linkTo(methodOn(OrderController.class).order(17)).withSelfRel()`.

</details>

## Likely follow-ups

- **What is HAL?** A common format for such links, with `_links` and `_embedded`.
- **Would you use it?** An honest answer: for a public API with many unknown clients, perhaps. For your own frontend, usually not.

## Common trap

Declaring every API without links as "not REST". Formally that's right, in practice it doesn't help anyone.

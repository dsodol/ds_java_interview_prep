---
id: rest-api-design
title: What makes a REST API good to use?
level: medium
java: any
---

## Short answer

Consistent names and formats, clear errors, pages for lists, and changes that don't break existing clients. Document it with OpenAPI, limit requests, and make creating things repeatable with an idempotency key.

<details>
<summary><strong>Deep dive</strong></summary>

**A checklist**

1. **Consistency:** the same names, date formats and error format everywhere.
2. **Errors** with a status, a code for programs and a sentence for people (`ProblemDetail`).
3. **Lists** always with a limit, even if nobody asked for one.
4. **Filtering and sorting** with parameters: `?status=open&sort=-created`.
5. **Idempotency:** accept an `Idempotency-Key` for `POST`.
6. **Long tasks:** answer 202 with an address where the client can ask for the state.
7. **Security:** HTTPS only, and check for *every* object whether this user may see it.

**What breaks clients, and what doesn't**

| Safe | Breaks |
|---|---|
| Adding an optional field | Removing or renaming a field |
| Adding an endpoint | Changing a type, such as number to text |
| Accepting more values | Making an optional field required |
| | Adding new values to an enum, if clients don't expect it |

**PUT or PATCH?** `PUT` sends the complete object, and what's missing is cleared. `PATCH` sends only the changes. For `PATCH`, decide what `null` means: "delete" or "not given".

**IDs:** numbers one after the other reveal how many orders you have and invite guessing. A UUID doesn't, but it never replaces the check of permissions.

</details>

## Likely follow-ups

- **How do you return money and dates?** Money as an integer in the smallest unit, or as text, with the currency. Dates as ISO 8601 in UTC.
- **Contract first or code first?** With contract first, you write the OpenAPI file and create code from it. Good when several teams work at the same time.

## Common trap

Copying the database structure into the API. Design it around what the client wants to do.

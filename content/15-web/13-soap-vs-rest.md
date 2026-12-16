---
id: soap-vs-rest
title: What is SOAP, and how does it differ from REST?
level: medium
java: any
---

## Short answer

SOAP is a protocol with XML messages and a strict contract, the WSDL. REST is a style that uses HTTP and usually JSON. SOAP is still common in banks, insurance companies and government. For new APIs, people mostly choose REST.

<details>
<summary><strong>Deep dive</strong></summary>

```
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Header>  login, transaction, routing        </soap:Header>
  <soap:Body>    <getOrder><id>17</id></getOrder>    </soap:Body>
</soap:Envelope>
```

| | SOAP | REST |
|---|---|---|
| Kind | Protocol | Architectural style |
| Format | XML | Any, usually JSON |
| Contract | WSDL, required | OpenAPI, optional |
| Transport | HTTP, also others | HTTP |
| Errors | `soap:Fault` in the body, usually with status 500 | Status codes |
| Extras | Security for each message, reliable delivery | What HTTP offers |
| Caching | Hardly possible, everything is `POST` | Built in |

**Terms:** the *WSDL* describes operations, messages and addresses. The *XSD* describes the structure of the XML, with types and rules. *JAXB* converts between XML and Java objects.

**In Java:** create classes from the WSDL with `wsimport` or the matching Maven plugin, and call the service like a normal object. Spring Web Services works contract first: you write the XSD, and the WSDL is created from it. Since Java 11, JAXB and JAX-WS are no longer part of the JDK, so you add them as dependencies.

**When you meet SOAP,** hide it behind an adapter. The rest of your application shouldn't see XML classes.

</details>

## Likely follow-ups

- **What's an advantage of SOAP even today?** The strict contract, and signatures that stay valid across several stations.
- **How do you find errors?** With a tool such as SoapUI, and by logging the messages.

## Common trap

Saying that SOAP is dead. In an interview with a bank, that doesn't go down well.

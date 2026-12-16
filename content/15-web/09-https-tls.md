---
id: https-tls
title: How does HTTPS work?
level: medium
java: any
---

## Short answer

HTTPS is HTTP inside an encrypted TLS connection. During the handshake, the server proves with a certificate that it's really the one you want, and both agree on a secret key. After that, all data is encrypted with that key, and changes are noticed.

<details>
<summary><strong>Deep dive</strong></summary>

**The handshake with TLS 1.3, simplified**

1. Client: "Hello, I can use these methods, and here's my half of the key exchange."
2. Server: "Hello, we'll use this one. My half, my certificate, and a signature."
3. The client checks the certificate. Both calculate the same key from the two halves, without ever sending it.
4. From here on, everything is encrypted with it.

**What the client checks in the certificate:** is it signed by an authority I trust? Does the name match? Is it still valid?

| TLS protects | It doesn't protect |
|---|---|
| The content, also against changes | Against a server that has been hacked |
| Against someone pretending to be the server | The host name, which is usually visible |

**In Java,** the trusted authorities are in the *truststore* of the JDK. The *keystore* holds your own certificate and private key. The error `PKIX path building failed` means: the JVM doesn't trust the issuer. Add the certificate of your company to the truststore.

**mTLS** means that the client shows a certificate as well. Used between services.

**In production,** the load balancer often ends TLS, and traffic inside is encrypted again or not, depending on the requirements. Let the certificates renew automatically. Expired ones are a frequent cause of outages.

</details>

## Likely follow-ups

- **Why use two kinds of encryption?** The asymmetric one solves how to agree on a key. The symmetric one is much faster for the data.
- **What is HSTS?** A header that tells the browser to use only HTTPS for this site from now on.

## Common trap

Turning off the certificate check in the code "for testing". It tends to end up in production. Trust the test certificate instead.

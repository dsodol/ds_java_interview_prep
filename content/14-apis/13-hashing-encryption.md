---
id: hashing-encryption
title: What is the difference between encoding, hashing and encryption?
level: medium
java: all versions
---

## Short answer

Encoding, such as Base64, only changes the form, and anyone can reverse it. Hashing can't be reversed and shows whether data has changed. Encryption can be reversed, but only with the key. Passwords are hashed with a slow method such as bcrypt or Argon2, never encrypted.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;

public class HashingEncryption {
    public static void main(String[] args) throws GeneralSecurityException {
        byte[] text = "hello".getBytes(StandardCharsets.UTF_8);

        String encoded = Base64.getEncoder().encodeToString(text);
        System.out.println(encoded + " " + new String(Base64.getDecoder().decode(encoded), StandardCharsets.UTF_8));

        byte[] hash = MessageDigest.getInstance("SHA-256").digest(text);
        System.out.println(HexFormat.of().formatHex(hash).substring(0, 16) + "... " + hash.length * 8 + " bits");

        KeyGenerator generator = KeyGenerator.getInstance("AES");
        generator.init(256);
        SecretKey key = generator.generateKey();
        byte[] nonce = new byte[12];
        new SecureRandom().nextBytes(nonce);                              // new for every message
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(128, nonce));
        byte[] secret = cipher.doFinal(text);

        cipher.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(128, nonce));
        System.out.println(new String(cipher.doFinal(secret), StandardCharsets.UTF_8));

        secret[0] ^= 1;                                                   // someone changes a bit
        cipher.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(128, nonce));
        try { cipher.doFinal(secret); } catch (AEADBadTagException e) { System.out.println("change detected"); }
    }
}
```

```output
aGVsbG8= hello
2cf24dba5fb0a30e... 256 bits
hello
change detected
```

| | Symmetric (AES) | Asymmetric (RSA, EC) |
|---|---|---|
| Keys | One, shared | A public and a private one |
| Speed | Fast | Slow |
| Used for | The data itself | Exchanging keys, signatures |

HTTPS uses both: asymmetric to agree on a key, then symmetric for the content.

**Why not SHA-256 for passwords?** It's too fast. An attacker can try billions per second. bcrypt and Argon2 are slow on purpose, and add a random *salt*, so equal passwords get different hashes.

</details>

## Likely follow-ups

- **What is a digital signature?** A hash signed with a private key. Anyone with the public key can check who signed and that nothing changed.
- **Which algorithms should you avoid?** MD5 and SHA-1 for anything related to security, DES, and AES in ECB mode, Java's default for `Cipher.getInstance("AES")`.

## Common trap

"We encrypt passwords with Base64." Base64 isn't encryption.

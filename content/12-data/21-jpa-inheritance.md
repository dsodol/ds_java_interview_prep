---
id: jpa-inheritance
title: How does JPA map inheritance to tables?
level: medium
java: all versions
---

## Short answer

In three ways. `SINGLE_TABLE` puts everything into one table with a type column: fast, but with empty columns. `JOINED` has a table per class: clean, but needs joins. `TABLE_PER_CLASS` repeats the common columns. `@MappedSuperclass` only shares fields.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import jakarta.persistence.*;
import java.util.List;

public class JpaInheritance {
    @MappedSuperclass static abstract class Base { @Id @GeneratedValue Long id; }          // no table of its own

    @Entity(name = "Payment") @Inheritance(strategy = InheritanceType.SINGLE_TABLE)
    @DiscriminatorColumn(name = "kind")
    static abstract class Payment extends Base { int cents; }

    @Entity(name = "CardPayment") @DiscriminatorValue("CARD") static class CardPayment extends Payment { String cardNumber; }
    @Entity(name = "CashPayment") @DiscriminatorValue("CASH") static class CashPayment extends Payment { }

    public static void main(String[] args) {
        try (var factory = new PersistenceConfiguration("demo").managedClass(Payment.class).managedClass(CardPayment.class).managedClass(CashPayment.class)
                .property(PersistenceConfiguration.JDBC_URL, "jdbc:h2:mem:inherit")
                .property(PersistenceConfiguration.SCHEMAGEN_DATABASE_ACTION, "create").createEntityManagerFactory()) {
            factory.runInTransaction(em -> {
                CardPayment card = new CardPayment(); card.cents = 500; card.cardNumber = "1234"; em.persist(card);
                CashPayment cash = new CashPayment(); cash.cents = 300; em.persist(cash);
            });
            factory.runInTransaction(em -> {
                System.out.println(em.createQuery("select sum(p.cents) from Payment p", Long.class).getSingleResult());       // all kinds
                System.out.println(em.createQuery("from CardPayment", CardPayment.class).getResultList().size());
                List<Object[]> rows = em.createNativeQuery("select kind, cardNumber from Payment order by kind", Object[].class).getResultList();
                for (Object[] r : rows) System.out.println(r[0] + " " + r[1]);
            });
        }
    }
}
```

```output
800
1
CARD 1234
CASH null
```

| Strategy | Advantage | Disadvantage |
|---|---|---|
| `SINGLE_TABLE` | Fastest, no joins | Columns of subclasses can't be `NOT NULL` |
| `JOINED` | No empty columns, real constraints | A join for each level |
| `TABLE_PER_CLASS` | Each table is complete | Queries over all types need `UNION` |

`SINGLE_TABLE` is the default and usually right.

**Do you need inheritance at all?** Often a column `type` or a relationship is simpler. Use `@MappedSuperclass` for things such as ID and dates that many entities have.

**An `@Embeddable`** groups fields, such as an address, in the same table. Since JPA 3.2, it can be a record.

</details>

## Likely follow-ups

- **Can you add a new subclass later?** With `SINGLE_TABLE`, by adding columns. With `JOINED`, with a new table. The old data stays.
- **What does a relationship to the parent type do?** With lazy loading you get a proxy of the *parent*. `instanceof CardPayment` is then false. Use `Hibernate.unproxy` or a visitor.

## Common trap

Choosing `TABLE_PER_CLASS` because it looks tidy. Queries for the parent type then read all the tables.

# Java Interview Deep Dive

Java interview questions with a short answer you can say out loud, plus an optional deep dive.

**Study site: https://dsodol.github.io/ds_java_interview_prep/**

## Questions

<!-- questions:start -->

### Language basics and strings

- [Is Java pass-by-value or pass-by-reference?](content/01-language-basics/01-pass-by-value.md) (easy)
- [What is the difference between the JDK, the JRE and the JVM?](content/01-language-basics/04-jdk-jre-jvm.md) (easy)
- [What is the difference between == and equals() for strings?](content/01-language-basics/05-string-equality.md) (easy)
- [Why is String immutable?](content/01-language-basics/06-string-immutable.md) (easy)
- [When would you use StringBuilder instead of +?](content/01-language-basics/07-string-builder.md) (easy)
- [What does final mean on a variable, a method and a class?](content/01-language-basics/08-final-keyword.md) (easy)
- [Does var make Java dynamically typed?](content/01-language-basics/12-var.md) (easy)
- [Why can == be true for one pair of equal Integers and false for another?](content/01-language-basics/02-integer-cache.md) (medium)
- [Why does b = b + 1 fail to compile for a byte, while b += 1 works?](content/01-language-basics/09-numeric-promotion.md) (medium)
- [Why is 0.1 + 0.2 not equal to 0.3, and how should you store money?](content/01-language-basics/10-floating-point.md) (medium)
- [How is a switch expression different from a switch statement?](content/01-language-basics/11-switch.md) (medium)
- [What is the value of i after i = i++?](content/01-language-basics/14-increment.md) (medium)
- [Does reading a static final field always initialize its class?](content/01-language-basics/03-constant-inlining.md) (hard)
- [Why can length() return 2 for a string that shows one character?](content/01-language-basics/13-string-length-unicode.md) (hard)
- [Which strings end up in the string pool?](content/01-language-basics/15-string-pool.md) (hard)

### OOP, records and sealed types

- [What are the four principles of object-oriented programming?](content/02-oop/01-oop-principles.md) (easy)
- [What is the difference between overloading and overriding?](content/02-oop/02-overloading-overriding.md) (easy)
- [When do you use an abstract class and when an interface?](content/02-oop/03-abstract-class-interface.md) (easy)
- [Can you override a static method?](content/02-oop/04-static-methods.md) (easy)
- [What are Java's access levels?](content/02-oop/05-access-modifiers.md) (easy)
- [In what order do constructors run in a class hierarchy?](content/02-oop/06-constructors.md) (medium)
- [Why must you override hashCode() when you override equals()?](content/02-oop/07-equals-hashcode.md) (medium)
- [Why is composition often preferred over inheritance?](content/02-oop/08-composition-inheritance.md) (medium)
- [What is a record, and is it immutable?](content/02-oop/09-records.md) (medium)
- [What problem do sealed classes and interfaces solve?](content/02-oop/10-sealed-types.md) (medium)
- [What can a Java enum do beyond listing constants?](content/02-oop/11-enums.md) (medium)
- [What is the difference between a static nested class and an inner class?](content/02-oop/12-nested-classes.md) (medium)
- [What happens if a constructor calls a method that a subclass overrides?](content/02-oop/13-initialization-order.md) (hard)
- [Which overload is called when you pass an int to methods taking long, Integer and int...?](content/02-oop/14-overload-resolution.md) (hard)
- [Can you add a field in a subclass and still keep the equals() contract?](content/02-oop/15-equals-inheritance.md) (hard)

### Exceptions and null

- [What is the difference between checked and unchecked exceptions?](content/03-exceptions/01-exception-hierarchy.md) (easy)
- [Does the finally block always run?](content/03-exceptions/02-try-catch-finally.md) (easy)
- [What is the difference between throw and throws?](content/03-exceptions/03-throw-throws.md) (easy)
- [How do you avoid NullPointerExceptions?](content/03-exceptions/09-null-handling.md) (easy)
- [How does try-with-resources work, and why is it better than finally?](content/03-exceptions/04-try-with-resources.md) (medium)
- [How do you design a good custom exception?](content/03-exceptions/06-custom-exceptions.md) (medium)
- [What are common mistakes in exception handling?](content/03-exceptions/07-exception-best-practices.md) (medium)
- [When should you use Optional?](content/03-exceptions/08-optional.md) (medium)
- [What does a method return if both try and finally have a return statement?](content/03-exceptions/05-finally-return.md) (hard)
- [What is the difference between StackOverflowError and OutOfMemoryError?](content/03-exceptions/10-stack-overflow-oom.md) (hard)

### Generics

- [What problem do generics solve?](content/04-generics/01-why-generics.md) (easy)
- [How do you write a generic method?](content/04-generics/06-generic-method.md) (easy)
- [What is type erasure?](content/04-generics/02-type-erasure.md) (medium)
- [Why can you assign a String\[\] to an Object\[\], but not a List\<String\> to a List\<Object\>?](content/04-generics/04-arrays-generics-variance.md) (medium)
- [What does \<T extends Comparable\<T\>\> mean?](content/04-generics/05-bounded-types.md) (medium)
- [Why can't you use int as a type argument, and what does it cost?](content/04-generics/09-generics-primitives.md) (medium)
- [How do you keep type information at run time when generics are erased?](content/04-generics/10-reifiable-class-token.md) (medium)
- [What do ? extends T and ? super T mean, and when do you use each?](content/04-generics/03-wildcards-pecs.md) (hard)
- [What is heap pollution, and what does @SafeVarargs do?](content/04-generics/07-generic-array-varargs.md) (hard)
- [Why is Enum declared as Enum\<E extends Enum\<E\>\>?](content/04-generics/08-recursive-generics.md) (hard)

<!-- questions:end -->

## How progress works

- Rate each question **Knew it** or **Review again**. The tree and the overview show where you stand.
- **Continue** opens the last question you were on, or the next one without a rating.
- Questions you knew come back for review after 3 days, then after 7, 14, 30 and 60 days as you keep knowing them.
- Progress is saved in your browser. To share it between computers, make a folder just for this inside OneDrive, Dropbox or Google Drive, and choose it under **Saving and sync** on each computer. This needs Chrome or Edge on a computer.
- In any browser, you can export a backup and import it elsewhere.

## Add a question

Each question is one Markdown file in `content/`. Start from an existing one.

- `id` is how saved progress finds the question. Never change it, even if you rename the file or reword the title.
- `level` is `easy`, `medium` or `hard`.
- Every Java sample must be a complete program, followed by an `output` block with exactly what it prints.
- Start a sample with ```` ```java spring ```` if it needs Spring, Hibernate, H2, JUnit or Mockito. The versions are in `samples/pom.xml`.
- A new folder needs a title in `content/modules.json`.

On each change, GitHub Actions runs every sample on Java 25 and stops the update if any output doesn't match.

## Run it locally

You need Node 22 or later, Java 21 or later, and Maven.

```sh
npm ci
npm test            # test how progress is merged
npm run check       # run the Java samples
npm run readme      # update the question list above
npm run build       # create the site in dist/
npx serve dist      # open the site locally
```

## License

Code is under the [MIT License](LICENSE). The text in `content/` is under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

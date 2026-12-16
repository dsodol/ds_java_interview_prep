# Java Interview Deep Dive

Java interview questions with a short answer you can say out loud, plus an optional deep dive.

**Status:** proof of concept with three questions.

Study site: https://dsodol.github.io/ds_java_interview_prep/

## Questions

### Language basics

- [Is Java pass-by-value or pass-by-reference?](content/01-language-basics/01-pass-by-value.md) (easy)
- [Why can == be true for one pair of equal Integers and false for another?](content/01-language-basics/02-integer-cache.md) (medium)
- [Does reading a static final field always initialize its class?](content/01-language-basics/03-constant-inlining.md) (hard)

## How it works

Each question is one Markdown file in `content/`. Every Java sample is followed by an `output` block. On each change, GitHub Actions runs the samples on Java 25 and fails if the output doesn't match.

The study site is built from the same files. Your progress is saved only in your browser.

## Run it locally

You need Node 22 or later and Java 21 or later.

```sh
npm ci
npm run check   # run the Java samples
npm run build   # create dist/index.html
```

## License

Code is under the [MIT License](LICENSE). The text in `content/` is under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

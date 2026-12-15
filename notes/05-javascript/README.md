# JavaScript

Topics in [REVIEW.md](../../REVIEW.md): A09 Event loop, A10 async / await.

## Existing files

- [JAVASCRIPT_DELAY_EXERCISES.md](JAVASCRIPT_DELAY_EXERCISES.md): detailed coverage of A09, an `await` example and brief `Promise.all` introduction for A10, and main-thread blocking for A13.
- [javascript_delay_exercises.js](javascript_delay_exercises.js): runnable A09 example; expected output is `1 → 4 → 3 → 2`.

## Suggested additions

- For now, reuse the existing delay exercise for A09.
- `A10-async-await.md` (planned): compare sequential awaits with starting independent requests together; show `Promise.all` results and error handling.

Run from the project root:

```text
node notes/05-javascript/javascript_delay_exercises.js
```

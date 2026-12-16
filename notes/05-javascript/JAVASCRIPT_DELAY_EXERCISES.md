# JavaScript Delay Exercise

Predict the output order and explain why:

```javascript
console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);
```

The output is **`1 → 4 → 3 → 2`**:

- `1` and `4` run synchronously on the current call stack.
- The Promise callback runs as a microtask after the synchronous code finishes.
- The timer callback runs later, after the queued microtasks finish and the timer is eligible.

`setTimeout(..., 0)` schedules a callback; it does not run it immediately. The delay is not a guaranteed start time. A long synchronous loop can delay timers and, in a browser, user interactions and rendering.

## async / await

`await` pauses its async function while synchronous code outside it continues. Even an already fulfilled Promise resumes the function through a microtask:

```javascript
async function example() {
  console.log(1);
  await Promise.resolve();
  console.log(3);
}

example();
console.log(4);
```

Output: **`1 → 4 → 3`**.

For independent asynchronous operations, `Promise.all` can wait for them together. It does not automatically run CPU computations in parallel.

Next: [A10: sequential await, Promise.all, and errors](A10-async-await.md), with number examples, login and shopping requests, and Mermaid diagrams.

## Run

```text
node notes/05-javascript/javascript_delay_exercises.js
```

The [script](javascript_delay_exercises.js) runs the first example and prints one number per line.

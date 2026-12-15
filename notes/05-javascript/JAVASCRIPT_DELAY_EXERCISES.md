# JavaScript Delay Exercises

## console.log Output Order

Predict the order in which the following code prints `1`, `2`, `3`, and `4`. Explain why.

```javascript
console.log(1);

setTimeout(() => {
  console.log(2);
}, 0);

Promise.resolve().then(() => {
  console.log(3);
});

console.log(4);
```

### Answer and Explanation

The output order is **`1 → 4 → 3 → 2`**.

| Order | Output | Reason |
| --- | --- | --- |
| 1 | `1` | Synchronous code runs immediately. |
| 2 | `4` | Synchronous execution continues after the timer and Promise callbacks are registered. |
| 3 | `3` | The `.then()` callback runs as a microtask after the synchronous code finishes. |
| 4 | `2` | The timer callback can run after the current synchronous code and queued microtasks finish. |

The `.then()` callback runs as a microtask, so it runs before the timer callback in this example.

`setTimeout(..., 0)` schedules a callback for a later opportunity. It does not run immediately or guarantee execution exactly zero milliseconds later.

For this example: **synchronous code → Promise microtask → timer callback**.

### Run the Example

With Node.js installed, run [javascript_delay_exercises.js](javascript_delay_exercises.js) from the project root:

```text
node notes/05-javascript/javascript_delay_exercises.js
```

Expected output:

```text
1
4
3
2
```

## Related Topics

In [REVIEW.md](../../REVIEW.md), the most directly related topics are **A09: Event loop** and **A10: async / await**. **A13: Frontend performance** is a related extension.

| REVIEW ID | Topic | Connection to This Exercise |
| --- | --- | --- |
| A09 | Event loop | Explains the execution order of synchronous code, Promise callbacks, and timer callbacks. |
| A10 | async / await | Resuming execution after `await` is related to Promise microtasks. |
| A13 | Frontend performance | Long-running synchronous code can block other work, delaying timer callbacks and rendering. |

### A09: Event Loop - The Core Concept

This exercise involves the following concepts:

| Concept | Role in This Exercise |
| --- | --- |
| Synchronous execution | `console.log(1)` and `console.log(4)` run first. |
| Call stack | Tracks the functions currently executing. Queued callbacks wait until the current synchronous work finishes. |
| Callback | A function passed to `setTimeout` or `.then()` that is called later in this example. |
| Microtask | The `.then()` callback in this exercise is queued as a microtask. |
| Task (also commonly called a macrotask) | The timer callback gets an opportunity to run later, once it is eligible. |

The execution order in this exercise is:

```text
Synchronous code: 1, 4
    ↓
Promise microtask: 3
    ↓
Timer callback: 2
```

`setTimeout(..., 0)` does not guarantee immediate execution. Even if the timer is ready, its callback must wait for the current synchronous work and queued microtasks to finish.

### A10: async / await - Extending the Same Concept

`await` pauses the current async function, allowing synchronous code outside it to continue. Even if the awaited Promise is already fulfilled, execution after `await` resumes through a microtask.

For example:

```javascript
async function example() {
  console.log(1);

  await Promise.resolve();

  console.log(3);
}

example();
console.log(4);
```

Output:

```text
1
4
3
```

Another concept covered by A10 is `Promise.all`, which can wait for multiple independent asynchronous operations to complete. It does not automatically run CPU computations in parallel.

### A13: Frontend Performance - Why Can a Timer Run Later Than Expected?

Suppose a timer is set for 100 milliseconds, but the main thread is still executing a long synchronous loop. The timer callback must continue waiting.

The **timer's configured delay is not the callback's guaranteed start time**. Keeping the main thread busy for a long time can also delay user interactions and rendering.

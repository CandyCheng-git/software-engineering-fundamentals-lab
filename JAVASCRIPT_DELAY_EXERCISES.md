# JavaScript Delay Exercises

## 1. console.log Output Order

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

## Answer and Explanation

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

## Run the Example

With Node.js installed, run [javascript_delay_exercises.js](javascript_delay_exercises.js) from the project root:

```text
node javascript_delay_exercises.js
```

Expected output:

```text
1
4
3
2
```

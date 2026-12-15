// Question 1: Predict the output order. See JAVASCRIPT_DELAY_EXERCISES.md.
// Run with: node javascript_delay_exercises.js

console.log(1);

setTimeout(() => {
  console.log(2);
}, 0);

Promise.resolve().then(() => {
  console.log(3);
});

console.log(4);

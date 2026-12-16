# A10: sequential await, Promise.all, and errors

I'm revisiting async/await to fill gaps in my understanding. The examples start with numbers, then follow login and shopping requests. If I cannot explain a step clearly, I want to check the documentation and output, then correct my notes.

The requests use timers, with no API calls. Diagram times are approximate.

Run the [full script](async_await_examples.js), or put each snippet in its own async function. `request()` and `login()` are defined in section 2.

## 0. Start with numbers

```javascript
async function numbers() {
  console.log(1);
  await Promise.resolve();
  console.log(2);
}

numbers();
console.log(3);
console.log(4);
```

Output: `1 → 3 → 4 → 2`.

```mermaid
sequenceDiagram
    participant O as Outer code
    participant N as numbers()
    O->>N: numbers()
    N->>N: console.log(1)
    N-->>O: await Promise.resolve(), pause
    O->>O: console.log(3)
    O->>O: console.log(4)
    N->>N: After the microtask, console.log(2)
```

Even with an already fulfilled Promise, `await` resumes through a microtask after the current synchronous code finishes.

## 1. await

```javascript
async function submitLogin() {
  console.log("Signing in");
  const user = await login();
  console.log(`Welcome, ${user.name}`);
}

const pending = submitLogin();
console.log("Other page code continues");
await pending; // Finish this demo.
```

```mermaid
sequenceDiagram
    participant O as Outer code
    participant L as submitLogin()
    O->>L: submitLogin()
    L->>L: console.log("Signing in")
    L-->>O: const user = await login(), pause
    O->>O: console.log("Other page code continues")
    O->>O: await pending, wait for this demo
    L->>L: ~600 ms: console.log(`Welcome, ${user.name}`)
```

While you wait for your meal, other customers can still place orders.

An async function returns a Promise. `await` gives you the value or throws if the Promise rejects.

## 2. request(): synchronous and asynchronous code

Here I trace the calls: `login()` → `request()` → `setTimeout(...)`. Defining a function does not run it. `value` is the mock result; `shouldFail = true` makes it fail.

```javascript
function request(name, ms, value, shouldFail = false) {
  console.log(`${name}: start`);
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        console.log(`${name}: reject`);
        reject(new Error(`${name} failed`));
      } else {
        console.log(`${name}: done`);
        resolve(value);
      }
    }, ms);
  });
}

function login(shouldFail = false) {
  return request("login", 600, { id: 7, name: "Candy" }, shouldFail);
}
```

Start the request, then wait for its result:

```javascript
const pending = login();
console.log("Show loading");
const user = await pending;
console.log(user.name);
```

```mermaid
sequenceDiagram
    participant JS as Code
    participant R as login() / request()
    JS->>R: const pending = login()
    R->>R: console.log(`${name}: start`)
    R-->>JS: Return a pending Promise
    JS->>JS: console.log("Show loading")
    JS->>JS: const user = await pending, pause
    R->>R: ~600 ms: console.log(`${name}: done`)
    R-->>JS: resolve(value)
    JS->>JS: console.log(user.name)
```

The function passed to `new Promise` schedules the timer immediately. `request()` returns before the callback runs. Synchronous work finishes before the next statement.

## 3. Sequential await

Login gives us `user.id`, which we need to fetch that user's orders.

```javascript
function getOrders(userId) {
  return request(`orders:${userId}`, 300, [{ id: 201 }]);
}

const user = await login();
const orders = await getOrders(user.id);
console.log(orders);
```

```mermaid
sequenceDiagram
    participant JS as Code
    participant L as Login
    participant O as Orders
    JS->>L: 0 ms: const user = await login()
    L-->>JS: 600 ms: resolve(value), user.id is 7
    JS->>O: 600 ms: await getOrders(user.id)
    O-->>JS: 900 ms: resolve(value)
    JS->>JS: console.log(orders)
```

Total: about `600 + 300 = 900 ms`. Both requests are asynchronous.

With `login(true)`, login fails and the order request never starts.

## 4. Promise.all

### Numbers: one Promise fails

`startNumberTasks()` starts two new timers and immediately returns `[slow, fast]`. `await` waits for the results.

```javascript
function startNumberTasks() {
  const slow = new Promise((resolve) => {
    setTimeout(() => {
      console.log(2);
      resolve();
    }, 600);
  });

  const fast = new Promise((resolve, reject) => {
    setTimeout(() => {
      console.log(3);
      reject(new Error("Failed"));
    }, 300);
  });

  return [slow, fast];
}

console.log(1);
const [slow, fast] = startNumberTasks();

try {
  await Promise.all([slow, fast]);
} catch {
  console.log(4);
}

await slow; // Let the slow task finish.
```

Output: `1 → 3 → 4 → 2`. `catch` prints 4 before the slow task prints 2.

```mermaid
sequenceDiagram
    participant JS as Code
    participant S as slow
    participant F as fast
    JS->>JS: console.log(1)
    JS->>JS: startNumberTasks()
    JS->>S: const slow = new Promise(...), wait 600 ms
    JS->>F: const fast = new Promise(...), wait 300 ms
    JS->>JS: await Promise.all([slow, fast])
    F-->>JS: 300 ms: console.log(3), reject(...)
    JS->>JS: In catch: console.log(4)
    JS->>JS: await slow, wait for this demo
    S-->>JS: 600 ms: console.log(2), resolve()
```

### Shopping: product details and stock

We already know product ID 101, so details and stock can load independently. Order a meal and a drink first, then leave when both are ready.

```javascript
function getProduct(id) {
  return request(`product:${id}`, 600, { id, name: "Backpack" });
}

function getStock(id, shouldFail = false) {
  return request(`stock:${id}`, 300, { quantity: 3 }, shouldFail);
}

const [product, stock] = await Promise.all([
  getProduct(101),
  getStock(101),
]);
console.log([product, stock]);
```

```mermaid
sequenceDiagram
    participant JS as Code
    participant P as Product details
    participant S as Stock
    JS->>P: 0 ms: getProduct(101)
    JS->>S: 0 ms: getStock(101)
    S-->>JS: 300 ms: resolve(value), wait for product details
    P-->>JS: 600 ms: resolve(value), both done
    JS->>JS: After await, console.log([product, stock])
```

Results keep the input order: product, then stock, even though stock finishes first. Waiting one at a time would take about 900 ms.

The waiting times overlap; CPU work does not become parallel.

### Common mistakes

```javascript
// Awaiting inside the array still waits one at a time.
await Promise.all([
  await getProduct(101),
  await getStock(101),
]);
```

Call `getProduct(101)` and pass its Promise to `Promise.all`. Passing the function itself does not call it.

## 5. When Promise.all fails

I make the stock request fail to see what happens to the product request after `catch`.

```javascript
const tasks = [getProduct(101), getStock(101, true)];

try {
  const values = await Promise.all(tasks);
  console.log(values); // Not reached in this example.
} catch (error) {
  console.log(`caught: ${error.message}`);
} finally {
  console.log("finally: cleanup");
}

await Promise.allSettled(tasks); // Finish the same tasks.
```

```mermaid
sequenceDiagram
    participant JS as Code
    participant P as Product details
    participant S as Stock
    JS->>P: 0 ms: getProduct(101)
    JS->>S: 0 ms: getStock(101, true)
    JS->>JS: await Promise.all(tasks)
    S-->>JS: 300 ms: reject(new Error(...))
    JS->>JS: catch: console.log(`caught: ${error.message}`)
    JS->>JS: finally: console.log("finally: cleanup")
    JS->>JS: await Promise.allSettled(tasks), wait for the remaining task
    P-->>JS: 600 ms: resolve(value), still completes
```

`catch` and `finally` run at about 300 ms (fail fast). The product request finishes at about 600 ms; `console.log(values)` is skipped.

The last line waits for the same tasks before the next demo; it does not restart them.

- Use `await` inside `try` to catch a later rejection, or attach `.catch(...)` directly.
- Use `reject` inside the timer callback. Throwing there does not automatically reject the surrounding Promise.

## 6. Promise.allSettled

### The same numbers

I call `startNumberTasks()` from section 4 again. This keeps the delays and failure the same when comparing `all` with `allSettled`.

```javascript
console.log(1);
const [slow, fast] = startNumberTasks();

await Promise.allSettled([slow, fast]);
console.log(4);
```

Output: `1 → 3 → 2 → 4`. The fast Promise rejects, but we wait for the slow one before printing 4.

```mermaid
sequenceDiagram
    participant JS as Code
    participant S as slow
    participant F as fast
    JS->>JS: console.log(1)
    JS->>JS: startNumberTasks()
    JS->>S: const slow = new Promise(...), wait 600 ms
    JS->>F: const fast = new Promise(...), wait 300 ms
    JS->>JS: await Promise.allSettled([slow, fast])
    F-->>JS: 300 ms: console.log(3), reject(...)
    S-->>JS: 600 ms: console.log(2), resolve()
    JS->>JS: After both settle, console.log(4)
```

### Shopping: cart and recommendations

For a logged-in user, load the cart and recommendations. Keep the cart even if recommendations fail.

```javascript
function getCart() {
  return request("cart", 600, [{ productId: 101, quantity: 1 }]);
}

function getRecommendations(shouldFail = false) {
  return request("recommendations", 300, [{ id: 102 }], shouldFail);
}

const results = await Promise.allSettled([
  getCart(),
  getRecommendations(true),
]);

for (const result of results) {
  if (result.status === "fulfilled") {
    console.log(result.value);
  } else {
    console.log(result.reason.message);
  }
}
```

```mermaid
sequenceDiagram
    participant JS as Code
    participant C as Cart
    participant R as Recommendations
    JS->>C: 0 ms: getCart()
    JS->>R: 0 ms: getRecommendations(true)
    JS->>JS: await Promise.allSettled(...)
    R-->>JS: 300 ms: reject(new Error(...)), keep waiting
    C-->>JS: 600 ms: resolve(value), both done
    JS->>JS: In for: console.log(result.value)
    JS->>JS: In for: console.log(result.reason.message)
```

`recommendations: reject` prints at about 300 ms; the loop prints the results at about 600 ms.

`fulfilled` means success: read `value`. For `rejected` (failure), read `reason`.

| Situation | Use |
| --- | --- |
| Use user.id from login to fetch orders | Sequential `await` |
| Continue when product details and stock both succeed | `Promise.all` |
| Keep the cart result if recommendations fail | `Promise.allSettled` |

## Run it

From the repository root, run with Node.js. No extra packages are needed:

```text
node notes/05-javascript/async_await_examples.js
```

Comments `// 0.` to `// 6.` match the note sections. At the bottom, `main()` runs ten demos and prints their elapsed times.

### Try next

I want to change one setting at a time, predict the order, then check the output. If my prediction is wrong, I need to explain why and correct the note:

- Change the slow timer from 600 ms to 100 ms. Compare `all` and `allSettled` again.
- Swap the two requests inside `Promise.all` and check the result order.
- Change `getRecommendations(true)` to `getRecommendations(false)` and check that both values are printed.

References: [MDN await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await), [Promise.all](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all), [Promise.allSettled](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled).

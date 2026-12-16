// A10: numbers, login, and shopping. Requests use timers; no API calls.
// Run from the repository root:
// node notes/05-javascript/async_await_examples.js

// Shared mock requests (section 2). Defining them does not start a request.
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

// 0. Start with numbers

async function numberExample() {
  async function numbers() {
    console.log(1);
    await Promise.resolve();
    console.log(2);
  }

  numbers();
  console.log(3);
  console.log(4);
}

// 1. await: login

async function awaitLogin() {
  async function submitLogin() {
    console.log("Signing in");
    const user = await login();
    console.log(`Welcome, ${user.name}`);
  }

  const pending = submitLogin();
  console.log("Other page code continues");
  await pending; // Finish this demo.
}

// 2. Start a request, then wait

async function nonBlockingLogin() {
  const pending = login();
  console.log("Show loading");
  const user = await pending;
  console.log(user.name);
}

// 3. Sequential await

function getOrders(userId) {
  return request(`orders:${userId}`, 300, [{ id: 201 }]);
}

async function sequentialOrders() {
  const user = await login();
  const orders = await getOrders(user.id);
  console.log(orders);
}

async function loginFailure() {
  try {
    const user = await login(true);
    const orders = await getOrders(user.id);
    console.log(orders);
  } catch (error) {
    console.log(`caught: ${error.message}`);
  }
}

// 4. Promise.all

// Used in sections 4 and 6. Each call schedules two new timers.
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

async function allNumbers() {
  console.log(1);
  const [slow, fast] = startNumberTasks();

  try {
    await Promise.all([slow, fast]);
  } catch {
    console.log(4);
  }

  await slow; // Let the slow task finish.
}

function getProduct(id) {
  return request(`product:${id}`, 600, { id, name: "Backpack" });
}

function getStock(id, shouldFail = false) {
  return request(`stock:${id}`, 300, { quantity: 3 }, shouldFail);
}

async function productPage() {
  const [product, stock] = await Promise.all([
    getProduct(101),
    getStock(101),
  ]);
  console.log([product, stock]);
}

// 5. When Promise.all fails

async function productFailure() {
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
}

// 6. Promise.allSettled

async function settledNumbers() {
  console.log(1);
  const [slow, fast] = startNumberTasks();

  await Promise.allSettled([slow, fast]);
  console.log(4);
}

function getCart() {
  return request("cart", 600, [{ productId: 101, quantity: 1 }]);
}

function getRecommendations(shouldFail = false) {
  return request("recommendations", 300, [{ id: 102 }], shouldFail);
}

async function cartPage() {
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
}

// Run the demos in note order.

async function run(title, example) {
  console.log(`\n--- ${title} ---`);
  console.time(title);
  try {
    await example();
  } finally {
    console.timeEnd(title);
  }
}

async function main() {
  await run("0. Numbers: 1 → 3 → 4 → 2", numberExample);

  await run("1. await login", awaitLogin);

  await run("2. Non-blocking login", nonBlockingLogin);

  await run("3a. Login, then orders: about 900 ms", sequentialOrders);
  await run("3b. Failed login: no order request", loginFailure);

  await run("4a. Promise.all numbers: 1 → 3 → 4 → 2", allNumbers);
  await run("4b. Product and stock: about 600 ms", productPage);

  await run("5. Stock fails: product request still completes", productFailure);

  await run("6a. allSettled numbers: 1 → 3 → 2 → 4", settledNumbers);
  await run("6b. Recommendations fail: keep the cart", cartPage);
}

main().catch((error) => {
  console.error("Unexpected error:", error);
  process.exitCode = 1;
});

"use strict";

// 只操作練習專用 keys，唔會清除同 origin 嘅其他資料。
const sessionKey = "ifs-lab:a11:count";
const localKey = "ifs-lab:a11:theme";
const events = [];
const output = document.getElementById("snapshot");
const status = document.getElementById("status");
const english = document.documentElement.lang === "en";

function readSnapshot(action) {
  const navigation = performance.getEntriesByType("navigation")[0];
  const snapshot = {
    action,
    at: new Date().toISOString(),
    origin: location.origin,
    openerPresent: window.opener !== null,
    navigationType: navigation?.type ?? null,
    memory: window.ifsLabState?.count ?? null,
    session: sessionStorage.getItem(sessionKey),
    local: localStorage.getItem(localKey),
  };
  output.textContent = JSON.stringify(snapshot, null, 2);
  status.textContent = english ? `Read: ${action}` : `已讀取：${action}`;
}

function run(action, change = () => {}) {
  try {
    change();
    readSnapshot(action);
  } catch (error) {
    status.textContent = english ? `${action} failed: ${error.name}: ${error.message}` : `${action} 失敗：${error.name}: ${error.message}`;
  }
}

document.getElementById("seed").addEventListener("click", () => run("seed", () => {
  window.ifsLabState = { count: 1 };
  sessionStorage.setItem(sessionKey, "1");
  localStorage.setItem(localKey, "dark");
}));
document.getElementById("read").addEventListener("click", () => run("read"));
document.getElementById("session-two").addEventListener("click", () => run("session=2", () => {
  sessionStorage.setItem(sessionKey, "2");
}));
document.getElementById("light").addEventListener("click", () => run("local=light", () => {
  localStorage.setItem(localKey, "light");
}));
document.getElementById("reload").addEventListener("click", () => location.reload());
document.getElementById("reset").addEventListener("click", () => run("reset", () => {
  delete window.ifsLabState;
  sessionStorage.removeItem(sessionKey);
  localStorage.removeItem(localKey);
}));

window.addEventListener("storage", (event) => {
  if (event.key !== sessionKey && event.key !== localKey) return;
  events.push({
    at: new Date().toISOString(),
    area: event.storageArea === localStorage ? "localStorage" : "sessionStorage",
    key: event.key,
    oldValue: event.oldValue,
    newValue: event.newValue,
  });
  document.getElementById("events").textContent = JSON.stringify(events, null, 2);
  // 刻意唔呼叫 readSnapshot：收到通知同重畫 UI 係兩件事。
});

const environment = {
  userAgent: navigator.userAgent,
  language: navigator.language,
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  fullVersionList: null,
};
document.getElementById("environment").textContent = JSON.stringify(environment, null, 2);
if (navigator.userAgentData?.getHighEntropyValues) {
  navigator.userAgentData.getHighEntropyValues(["fullVersionList"])
    .then((data) => {
      environment.fullVersionList = data.fullVersionList;
      document.getElementById("environment").textContent = JSON.stringify(environment, null, 2);
    })
    .catch(() => {}); // 冇完整版本資料時，保留 userAgent。
}
run("page-load");

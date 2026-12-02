// НФТ-01: 50 одновременных пользователей, p95 ≤ 1,5 с, ошибок < 1 %.
// Запуск: k6 run -e APP_URL=https://pilot.example.kz -e PASSWORD=... tests/load/k6-pilot.js
import http from "k6/http";
import { check, sleep } from "k6";

const BASE = __ENV.APP_URL || "http://localhost:3000";

export const options = {
  scenarios: {
    learners: { executor: "constant-vus", vus: 50, duration: "3m" },
  },
  thresholds: {
    http_req_duration: ["p(95)<1500"],
    http_req_failed: ["rate<0.01"],
  },
};

export function setup() {
  const res = http.post(
    `${BASE}/api/auth/login`,
    JSON.stringify({ email: __ENV.EMAIL || "employee1@demo.local", password: __ENV.PASSWORD }),
    { headers: { "Content-Type": "application/json" } }
  );
  check(res, { "login 200": (r) => r.status === 200 });
  return { cookie: (res.headers["Set-Cookie"] || "").split(";")[0] };
}

export default function (data) {
  const headers = { cookie: data.cookie };
  check(http.get(`${BASE}/courses`), { "catalog 200": (r) => r.status === 200 });
  check(http.get(`${BASE}/courses/excel-from-scratch/lessons/introduction-to-excel`), { "lesson 200": (r) => r.status === 200 });
  check(http.get(`${BASE}/api/progress`, { headers }), { "progress 200": (r) => r.status === 200 });
  sleep(1);
}

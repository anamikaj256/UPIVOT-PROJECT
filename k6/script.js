import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    constant_request_rate: {
      executor: 'constant-arrival-rate',
      rate: 300,                // ~300 RPS
      timeUnit: '1s',           // per second
      duration: '60s',          // test runs for 60s
      preAllocatedVUs: 50,      // pool of VUs to start
      maxVUs: 100,              // maximum VUs if needed
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<150'], // p95 < 150ms
    http_req_failed: ['rate<0.01'],   // <1% errors allowed
  },
};

export default function () {
  const baseUrl = __ENV.API_BASE || 'http://localhost:4000';
  const res = http.get(`${baseUrl}/api/drills`);

  check(res, {
    'status is 200': (r) => r.status === 200,
  });
}

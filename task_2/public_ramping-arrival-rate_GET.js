import http from 'k6/http';
import { check, sleep } from 'k6';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/3.0.4/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.1.0/index.js';

export function handleSummary(data) {
  return {
    'result/summary-ramping_arrival_rate.json': JSON.stringify(data, null, 2),
    'result/summary-ramping_arrival_rate.html': htmlReport(data, {
      title: 'Public Endpoint Ramping Arrival Rate',
    }),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

const BASE_URL = __ENV.BASE_URL || 'https://api.emrachat.com';
const START_RATE = Number(__ENV.START_RATE || 5);
const PRE_VUS = Number(__ENV.PRE_VUS || 1);
const MAX_VUS = Number(__ENV.MAX_VUS || 20);

export const options = {
  scenarios: {
    public_get: {
      executor: 'ramping-arrival-rate',
      startRate: START_RATE,
      timeUnit: '1s',
      stages: [
        { duration: '5s', target: 2 },
        { duration: '5s', target: 10 },
        { duration: '5s', target: 0 },
      ],
      preAllocatedVUs: PRE_VUS,
      maxVUs: MAX_VUS,
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'], // harus di bawah 1 persen
    http_req_duration: [`p(95)<500`], // dari semua request, 95% nya itu durasinya 500ms
    checks: ['rate>0.99'], // harus pass setidaknya dari semua request lolos 99 %
  },
};

export default function () {
  const res = http.get(`${BASE_URL}/api/v1/public`, {
    tags: { endpoint: 'public-get' },
  });

  check(res, {
    'public: status 200': (r) => r.status === 200,
    'public: body ada': (r) => r.body && r.body.length > 0,
  });

  sleep(1);
}

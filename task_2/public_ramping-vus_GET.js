import http from 'k6/http';
import { check, sleep } from 'k6';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/3.0.4/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.1.0/index.js';

export function handleSummary(data) {
  return {
    'result/summary-ramping_vus.json': JSON.stringify(data, null, 2),
    'result/summary-ramping_vus.html': htmlReport(data, {
      title: 'Public Endpoint Ramping VUS',
    }),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

const BASE_URL = __ENV.BASE_URL || 'https://api.emrachat.com';

export const options = {
  scenarios: {
    public_get: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '2s', target: 2 },
        { duration: '7s', target: 2 },
        { duration: '3s', target: 10 },
        { duration: '10s', target: 2 },
        { duration: '5s', target: 0 },
      ],
      gracefulRampDown: '5s',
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

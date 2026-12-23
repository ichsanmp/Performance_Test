import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  scenarios: {
    public: {
      executor: 'constant-vus',
      vus: 10,
      duration: '30s',
    }
  }
};


export default function() {
  let res = http.get('https://api.emrachat.com/api/v1/public');
  check(res, { "status is 200": (res) => res.status === 200 });
  sleep(1);
}

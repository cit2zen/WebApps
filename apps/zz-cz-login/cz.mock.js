// 내 PC에서 쓰는 가짜 SDK. cz.js가 localhost에서만 가져온다. 데이터는 이 브라우저에만 남는다.
// 이름 · 크기 · 개수 한도는 실제 데이터 API와 같다. 처음에는 로그아웃 상태 — cz.login()으로 들어간다.
const PREFIX = `cz-mock:${location.pathname.replace(/[^/]*$/, '')}:`;
const USER = { id: 'local-user', name: '로컬 사용자', image: null };

const fail = (status, code) => {
  throw Object.assign(new Error(`cz: ${code} (${status})`), { name: 'CzError', status, code });
};
const read = (name, fallback) => JSON.parse(localStorage.getItem(PREFIX + name) ?? 'null') ?? fallback;
const write = (name, value) => localStorage.setItem(PREFIX + name, JSON.stringify(value));

const loggedIn = () => read('login', false);
const needLogin = () => { if (!loggedIn()) fail(401, 'login'); };
const checkName = (s) => {
  if (!/^[A-Za-z0-9._-]{1,128}$/.test(s) || s === '.' || s === '..') fail(400, 'name');
};
const encode = (value, max) => {
  const json = JSON.stringify(value);
  if (json === undefined) fail(400, 'value');
  const bytes = new TextEncoder().encode(json).length;
  if (bytes > max) fail(413, 'too_large');
  return { json, bytes };
};
// 내 데이터는 {키: JSON 글자}, 함께 보는 데이터는 {칸: 기록}
const mine = () => read('data', {});

export const cz = {
  async user() {
    return loggedIn() ? USER : null;
  },
  login() {
    write('login', true);
    location.reload();
  },
  logout() {
    write('login', false);
    location.reload();
  },
  data: {
    async get(key) {
      needLogin();
      checkName(key);
      const all = mine();
      return Object.hasOwn(all, key) ? JSON.parse(all[key]) : null;
    },
    async set(key, value) {
      needLogin();
      checkName(key);
      const { json, bytes } = encode(value, 100 * 1024);
      const all = mine();
      const others = Object.entries(all).filter(([k]) => k !== key);
      if (!Object.hasOwn(all, key) && others.length >= 200) fail(409, 'too_many_keys');
      const total = others.reduce((sum, [, v]) => sum + new TextEncoder().encode(v).length, bytes);
      if (total > 2 * 1024 * 1024) fail(409, 'quota');
      write('data', Object.fromEntries([...others, [key, json]]));
    },
    async remove(key) {
      needLogin();
      checkName(key);
      write('data', Object.fromEntries(Object.entries(mine()).filter(([k]) => k !== key)));
    },
    async keys() {
      needLogin();
      return Object.keys(mine()).sort();
    },
  },
  shared: {
    async list(collection) {
      checkName(collection);
      const all = read('shared', {});
      return Object.hasOwn(all, collection) ? [all[collection]] : [];
    },
    async set(collection, value, rank = 0) {
      needLogin();
      checkName(collection);
      if (typeof rank !== 'number' || !Number.isFinite(rank)) fail(400, 'rank');
      const { json } = encode(value, 10 * 1024);
      const record = { user: USER, value: JSON.parse(json), rank, updatedAt: new Date().toISOString() };
      write('shared', { ...read('shared', {}), [collection]: record });
    },
    async remove(collection) {
      needLogin();
      checkName(collection);
      const all = read('shared', {});
      write('shared', Object.fromEntries(Object.entries(all).filter(([k]) => k !== collection)));
    },
  },
};

export default cz;

// cityzen.kr 로그인 · 저장 기능. 앱은 이 파일만 가져다 쓴다:  import { cz } from './cz.js';
// 내 PC(localhost)에서는 cz.mock.js(브라우저 저장소 가짜)로, 공개 주소에서는 SDK v1으로 동작한다.
//
//   await cz.user()                         로그인한 사람 {id, name, image} 또는 null
//   cz.login() · cz.logout()                로그인 · 로그아웃 화면으로(지금 주소로 돌아온다)
//   await cz.data.set(key, value)           내 데이터(로그인 필요) · get · remove · keys
//   await cz.shared.set(칸, value, rank)    함께 보는 데이터(사람마다 한 기록) · list · remove
//
// 저장 · 읽기 실패는 던진다(e.status: 0 연결 실패, 401 로그인 필요, 409 · 413 한도).
// 가져오기에 실패해도 화면이 멈추지 않도록 user()는 null, login()은 로그인 화면으로 간다.
const SITE = 'https://cityzen.kr';
const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const WAIT_MS = 8000;

let loading;
function load() {
  if (!loading) {
    let timer;
    const source = LOCAL ? import('./cz.mock.js') : import(`${SITE}/sdk/v1.js`);
    loading = Promise.race([
      source,
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), WAIT_MS); }),
    ])
      .then((module) => module.cz)
      .catch(() => {
        loading = undefined;
        throw Object.assign(new Error('cz: network (0)'), { name: 'CzError', status: 0, code: 'network' });
      })
      .finally(() => clearTimeout(timer));
  }
  return loading;
}
load().catch(() => {}); // 단추를 누르기 전에 미리 받아 둔다

const go = (page) => {
  load().then(
    (sdk) => sdk[page](),
    () => location.assign(`${SITE}/${page}?next=${encodeURIComponent(location.href)}`),
  );
};
const forward = (group, name) => async (...args) => (await load())[group][name](...args);

export const cz = {
  async user() {
    try {
      return await (await load()).user();
    } catch {
      return null;
    }
  },
  login: () => go('login'),
  logout: () => go('logout'),
  data: {
    get: forward('data', 'get'),
    set: forward('data', 'set'),
    remove: forward('data', 'remove'),
    keys: forward('data', 'keys'),
  },
  shared: {
    list: forward('shared', 'list'),
    set: forward('shared', 'set'),
    remove: forward('shared', 'remove'),
  },
};

export default cz;

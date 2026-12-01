import { cz } from './cz.js';

const $ = (id) => document.getElementById(id);
const out = (text) => { $('out').textContent = text; };

async function run(label, fn) {
  try {
    const result = await fn();
    out(`${label} 성공${result === undefined ? '' : ` ${JSON.stringify(result)}`}`);
  } catch (e) {
    out(`${label} 실패 ${e.status} ${e.code}`);
  }
}

async function board() {
  const items = [];
  try {
    for (const row of await cz.shared.list('top', { limit: 10 })) {
      const li = document.createElement('li');
      li.textContent = `${row.user.name} ${row.rank}`;
      items.push(li);
    }
  } catch (e) {
    const li = document.createElement('li');
    li.textContent = `순위표 실패 ${e.status} ${e.code}`;
    items.push(li);
  }
  $('board').replaceChildren(...items);
}

$('login').onclick = () => cz.login();
$('logout').onclick = () => cz.logout();
$('save').onclick = () => run('저장', () => cz.data.set('memo', $('memo').value));
$('load').onclick = () => run('불러오기', () => cz.data.get('memo'));
$('rank').onclick = async () => {
  await run('순위 올리기', () => cz.shared.set('top', { at: Date.now() }, Number($('score').value)));
  await board();
};

const me = await cz.user();
$('who').textContent = me ? `${me.name} (${me.id})` : '로그인 안 됨';
board();

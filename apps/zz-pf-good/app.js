// 사용자가 입력한 값은 innerHTML에 넣지 않는다 — textContent를 쓴다.
const app = document.querySelector('#app');

const hint = document.createElement('p');
hint.textContent = '여기에 앱을 만드세요.';
app.append(hint);

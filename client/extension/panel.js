const $ = id => document.getElementById(id);
const form = document.querySelector('form');
const config = await (await fetch('session.json', {cache:'no-store'})).json();

function avatar(name) {
  const icon = document.createElement('span');
  icon.className = 'avatar';
  icon.ariaHidden = 'true';
  icon.textContent = Array.from(name)[0];
  return icon;
}

function render(state) {
  const active = state.accounts.find(account => account.id === state.current);
  if (!active || active.id !== config.id) throw Error('请在当前账号窗口操作');
  const info = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = active.name;
  const detail = document.createElement('small');
  detail.textContent = 'CLI 当前账号';
  info.append(title, detail);
  $('current').replaceChildren(avatar(active.name), info);
  const others = state.accounts.filter(account => account !== active);
  $('empty').hidden = others.length > 0;
  $('accounts').replaceChildren(...others.map(account => {
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.append(avatar(account.name), document.createTextNode(account.name));
    button.onclick = () => update('switch', account.id);
    row.append(button);
    return row;
  }));
}

async function update(action = 'list', name = '') {
  const main = document.querySelector('main');
  if (main.inert) return;
  main.inert = true;
  $('status').textContent = action === 'list' ? '正在读取账号…' : '正在切换账号…';
  try {
    const bridge = await (await fetch('bridge.json', {cache:'no-store'})).json();
    const {left, top, width, height, state: windowState} = await chrome.windows.getCurrent();
    const bounds = {left, top, width, height, state: windowState};
    const response = await fetch(bridge.url, {
      method: 'POST', headers: {Authorization: 'Bearer ' + bridge.token, 'Content-Type':'application/json'},
      body: JSON.stringify({action, name, source:config.id, bounds})
    });
    const state = await response.json();
    if (!response.ok) throw Error(state.error);
    render(state);
    $('status').textContent = state.message || '';
  } catch (err) {
    $('status').textContent = err.message;
  } finally {
    main.inert = false;
  }
}

function edit(show) {
  form.hidden = !show;
  $('add').hidden = show;
  $('status').textContent = '';
  if (show) $('name').focus();
  else $('add').focus();
}
$('add').onclick = () => edit(true);
$('cancel').onclick = () => edit(false);
form.onsubmit = event => {
  event.preventDefault();
  update('add', $('name').value.trim());
};
await update();

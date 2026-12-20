const $ = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
const form = document.querySelector('form');
const input = $('name');
const config = await (await fetch('session.json', {cache:'no-store'})).json();

function ask(action, account) {
  const adding = action === 'add';
  const removing = action === 'delete';
  $('title').textContent = adding ? '添加账号' : removing ? '删除账号？' : '切换账号？';
  $('note').hidden = input.disabled = !adding;
  $('description').textContent = removing
    ? `将「${account.name}」从本机列表中删除。保留浏览器数据，不会注销小红书账号。`
    : (adding ? '添加后将切换到新账号。' : `将切换到「${account.name}」。`) +
      '当前窗口和所有标签页会关闭，请先保存草稿。';
  $('confirm').textContent = adding ? '添加并切换' : removing ? '确认删除' : '确认切换';
  form.onsubmit = event => {
    event.preventDefault();
    dialog.close();
    update(action, adding ? input.value.trim() : account.id);
  };
  dialog.showModal();
  if (adding) input.focus();
}

function render(state) {
  const active = state.accounts.find(account => account.id === state.current);
  if (!active || active.id !== config.id) throw Error('请在当前账号窗口操作');
  const current = document.createElement('li');
  current.setAttribute('aria-current', 'true');
  const title = document.createElement('strong');
  title.textContent = active.name;
  const detail = document.createElement('small');
  detail.textContent = '当前账号';
  current.append(title, detail);
  const rows = [current];
  for (const account of state.accounts) {
    if (account === active) continue;
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.className = 'switch';
    button.textContent = account.name;
    button.setAttribute('aria-label', '切换到 ' + account.name);
    button.setAttribute('aria-haspopup', 'dialog');
    button.onclick = () => ask('switch', account);
    row.append(button);
    if (account.canDelete) {
      const remove = $('remove').content.firstElementChild.cloneNode(true);
      remove.title = '删除账号 ' + account.name;
      remove.setAttribute('aria-label', remove.title);
      remove.onclick = () => ask('delete', account);
      row.append(remove);
    }
    rows.push(row);
  }
  $('accounts').replaceChildren(...rows);
}

async function update(action = 'list', name = '') {
  const main = document.querySelector('main');
  if (main.inert) return;
  main.inert = true;
  $('status').textContent = action === 'list' ? '正在读取账号…' : action === 'delete' ? '正在删除账号…' : '正在切换账号…';
  try {
    const bridge = await (await fetch('bridge.json', {cache:'no-store'})).json();
    let bounds;
    if (action === 'switch' || action === 'add') {
      const {left, top, width, height, state} = await chrome.windows.getCurrent();
      bounds = {left, top, width, height, state};
    }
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

$('add').onclick = () => ask('add');
$('cancel').onclick = () => dialog.close();
await update();

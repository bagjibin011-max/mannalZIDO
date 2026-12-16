const nameInput = document.getElementById('nameInput');
const codeInput = document.getElementById('codeInput');
const errorEl = document.getElementById('error');
const dialog = document.getElementById('createDialog');
const dialogError = document.getElementById('dialogError');

// 이전에 쓴 이름 자동 채우기
nameInput.value = localStorage.getItem('lastName') || '';

// 초대 링크(?code=XXXXXX)로 들어오면 코드를 미리 채워 둔다
const invitedCode = (new URLSearchParams(window.location.search).get('code') || '')
  .trim().toUpperCase();
if (/^[A-Z0-9]{6}$/.test(invitedCode)) {
  codeInput.value = invitedCode;
  if (!nameInput.value) nameInput.focus();
}

function getName() {
  const name = nameInput.value.trim();
  if (!name) {
    errorEl.textContent = '이름을 먼저 입력해주세요.';
    nameInput.focus();
    return null;
  }
  localStorage.setItem('lastName', name);
  return name;
}

// 방 참여 등록 후 room.html로 이동. 이미 이 방의 참여자면 기존 memberId 재사용.
async function joinAndGo(code, name) {
  const data = await api(`/api/rooms/${code}/members`, {
    method: 'POST',
    body: { name, memberId: getMemberId(code) || undefined },
  });
  saveMember(code, data.memberId, data.name);
  window.location.href = `/room.html?code=${code}`;
}

// 코드로 참여
document.getElementById('joinBtn').addEventListener('click', async () => {
  errorEl.textContent = '';
  const name = getName();
  if (!name) return;
  const code = codeInput.value.trim().toUpperCase();
  if (code.length !== 6) {
    errorEl.textContent = '초대 코드 6자리를 입력해주세요.';
    return;
  }
  try {
    await joinAndGo(code, name);
  } catch (e) {
    errorEl.textContent = e.message;
  }
});
codeInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('joinBtn').click();
});

// 방 만들기 창 열기
document.getElementById('createBtn').addEventListener('click', () => {
  errorEl.textContent = '';
  if (!getName()) return;
  dialogError.textContent = '';
  dialog.showModal();
});
document.getElementById('cancelBtn').addEventListener('click', () => dialog.close());

// 방 만들기 확정
document.getElementById('confirmBtn').addEventListener('click', async () => {
  dialogError.textContent = '';
  const name = getName();
  if (!name) return dialog.close();

  const roomName = document.getElementById('roomNameInput').value.trim();
  const totalMembers = Number(document.getElementById('totalInput').value);

  if (!roomName) {
    dialogError.textContent = '방 이름을 입력해주세요.';
    return;
  }
  if (!Number.isInteger(totalMembers) || totalMembers < 1) {
    dialogError.textContent = '총 인원수를 1 이상의 숫자로 입력해주세요.';
    return;
  }
  try {
    const { code } = await api('/api/rooms', {
      method: 'POST',
      body: { roomName, totalMembers },
    });
    await joinAndGo(code, name);
  } catch (e) {
    dialogError.textContent = e.message;
  }
});

// 방 만들기 창에서 엔터를 누르면 '방 만들기' 실행
dialog.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.isComposing) return; // 한글 입력 중 엔터는 무시
  if (e.target.tagName !== 'INPUT') return;
  e.preventDefault();
  document.getElementById('confirmBtn').click();
});

// 데모 체험하기: 서버가 데모 방을 만들고 바로 참여
document.getElementById('demoBtn').addEventListener('click', async () => {
  errorEl.textContent = '';
  const name = getName();
  if (!name) return;

  try {
    const res = await fetch('/api/rooms/demo', { method: 'POST' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '데모 방을 만들지 못했습니다.');

    await joinAndGo(data.code, name);
  } catch (e) {
    errorEl.textContent = e.message;
  }
});
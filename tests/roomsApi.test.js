const assert = require('node:assert/strict');
const express = require('express');
const roomsRouter = require('../server/routes/rooms');

// 실제 서버(app.js)와 같은 방식으로 방 라우터만 연결한 테스트용 앱
const app = express();
app.use(express.json());
app.use('/api/rooms', roomsRouter);

async function post(base, path, body) {
  const res = await fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

async function main() {
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}`;

  try {
    const created = await post(base, '/api/rooms', { roomName: '테스트방', totalMembers: 3 });
    assert.equal(created.status, 201);
    const { code } = created.data;

    // 1. 처음 들어온 이름은 정상 참여
    const first = await post(base, `/api/rooms/${code}/members`, { name: '민수' });
    assert.equal(first.status, 201);

    // 2. 같은 이름(앞뒤 공백 포함)으로 새로 참여하면 409
    const duplicate = await post(base, `/api/rooms/${code}/members`, { name: ' 민수 ' });
    assert.equal(duplicate.status, 409);
    assert.match(duplicate.data.error, /같은 이름이 이미 있어요/);

    // 3. 기존 memberId로 재접속하면 같은 이름이어도 그대로 입장
    const rejoin = await post(base, `/api/rooms/${code}/members`, {
      name: '민수',
      memberId: first.data.memberId,
    });
    assert.equal(rejoin.status, 200);
    assert.equal(rejoin.data.memberId, first.data.memberId);

    // 4. 다른 이름은 정상 참여, 방 인원은 2명
    const other = await post(base, `/api/rooms/${code}/members`, { name: '영희' });
    assert.equal(other.status, 201);
    const room = await (await fetch(`${base}/api/rooms/${code}`)).json();
    assert.deepEqual(room.members.map((m) => m.name), ['민수', '영희']);

    // 5. 다른 방에서는 같은 이름도 참여 가능
    const another = await post(base, '/api/rooms', { roomName: '다른방', totalMembers: 2 });
    const sameNameOtherRoom = await post(base, `/api/rooms/${another.data.code}/members`, { name: '민수' });
    assert.equal(sameNameOtherRoom.status, 201);

    console.log('roomsApi 테스트 5개 통과');
  } finally {
    server.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
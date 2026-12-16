const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');

const store = require('../server/store');
const datesRouter = require('../server/routes/dates');
const { getDemoDates } = require('../server/demoRoom');
const {
  getTodayInSeoul,
  addDays,
  hasNewPastDate,
  getNextSaturday
} = require('../server/dateRules');

test('오늘 날짜는 서버 시간대와 상관없이 한국 시간으로 계산한다', () => {
  assert.equal(getTodayInSeoul(new Date('2026-12-16T14:59:59Z')), '2026-12-16');
  assert.equal(getTodayInSeoul(new Date('2026-12-16T15:00:00Z')), '2026-12-17');
});

test('새로 추가한 지난 날짜만 막는다', () => {
  const today = '2026-12-16';

  assert.equal(hasNewPastDate(['2026-12-15'], [], today), true);
  assert.equal(hasNewPastDate(['2026-12-16', '2027-01-01'], [], today), false);
  assert.equal(hasNewPastDate(['2026-12-15'], ['2026-12-15'], today), false);
  assert.equal(
    hasNewPastDate(['2026-12-14', '2026-12-15'], ['2026-12-15'], today),
    true
  );
});

test('다음 토요일은 항상 오늘보다 뒤이다', () => {
  assert.equal(getNextSaturday('2026-12-16'), '2026-12-19'); // 수요일
  assert.equal(getNextSaturday('2026-12-19'), '2026-12-26'); // 토요일
  assert.equal(getNextSaturday('2026-12-20'), '2026-12-26'); // 일요일
  assert.equal(getNextSaturday('2026-12-31'), '2027-01-02'); // 해가 바뀌는 경우
});

test('데모 날짜는 언제 만들어도 모두 미래이고, 셋이 겹치는 날은 하루다', () => {
  for (let i = 0; i < 14; i++) {
    const today = addDays('2026-12-25', i);
    const lists = getDemoDates(today);

    assert.equal(lists.length, 3);
    assert.ok(lists.flat().every((date) => date > today));

    const common = lists[0].filter((date) =>
      lists.every((list) => list.includes(date))
    );
    assert.deepEqual(common, [addDays(getNextSaturday(today), 7)]);
  }
});

test('날짜 저장 API가 새로 고른 지난 날짜를 거부한다', async (t) => {
  const app = express();
  app.use(express.json());
  app.use('/api/rooms', datesRouter);

  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => server.close());

  const room = store.createRoom({ roomName: '테스트', totalMembers: 2 });
  const { memberId } = store.addMember(room, '참여자');
  const url =
    `http://127.0.0.1:${server.address().port}` +
    `/api/rooms/${room.code}/dates/${memberId}`;

  const save = (availableDates) => fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ availableDates })
  });

  const today = getTodayInSeoul();
  const past = addDays(today, -2);
  const future = addDays(today, 2);

  // 지난 날짜가 섞이면 전체를 저장하지 않음
  const rejected = await save([past, future]);
  assert.equal(rejected.status, 400);
  assert.match((await rejected.json()).error, /지난 날짜/);
  assert.equal(room.availability[memberId], undefined);

  // 미래 날짜는 저장
  assert.equal((await save([future])).status, 200);
  assert.deepEqual(room.availability[memberId], [future]);

  // 이미 저장한 날짜가 과거가 된 참여자도 다른 날짜를 추가할 수 있음
  room.availability[memberId] = [past];
  assert.equal((await save([past, future])).status, 200);
  assert.deepEqual(room.availability[memberId], [past, future]);
});

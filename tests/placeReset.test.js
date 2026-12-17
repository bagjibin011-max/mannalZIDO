const assert = require('node:assert/strict');
const { once } = require('node:events');
const { setTimeout: delay } = require('node:timers/promises');
const { test } = require('node:test');
const express = require('express');
const store = require('../server/store');

const recommendations = [];
const descriptions = [];
function controlled(queue) {
  return () => new Promise((resolve) => queue.push(resolve));
}
require('../server/subwayRecommendation').recommendBySubway = controlled(recommendations);
require('../server/geminiPlaces').explainPlaces = controlled(descriptions);
store.saveRooms = async () => {};

test('reset discards old recommendations and descriptions without blocking new ones', { timeout: 5000 }, async (t) => {
  const app = express();
  app.use(express.json());
  app.use('/api/rooms', require('../server/routes/rooms'));
  app.use('/api/rooms', require('../server/routes/places'));
  const server = app.listen(0, '127.0.0.1');
  t.after(() => { server.closeAllConnections(); server.close(); });
  await once(server, 'listening');

  const room = store.createRoom({ roomName: 'Test', totalMembers: 1 });
  const { memberId } = store.addMember(room, 'Test');
  const base = `http://127.0.0.1:${server.address().port}/api/rooms/${room.code}`;
  function request(route, method = 'GET', extra = {}) {
    return fetch(base + route, method === 'GET' ? {} : {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memberId, ...extra })
    });
  }
  function recommend(id) {
    room.originSearches[memberId] = {
      results: [{ id, name: id, lat: 37.5, lng: 127 }],
      expiresAt: Date.now() + 60000
    };
    return request('/origin', 'PUT', { originId: id });
  }
  async function next(queue) {
    const deadline = Date.now() + 1000;
    while (!queue.length && Date.now() < deadline) await delay(5);
    assert.ok(queue.length, '예상한 비동기 요청이 시작되지 않음');
    return queue.shift();
  }
  async function reset() {
    assert.equal((await request('/reset', 'POST')).status, 200);
  }
  async function candidates() {
    const response = await request('/candidates?memberId=' + memberId);
    assert.equal(response.status, 200);
    return response.json();
  }

  await candidates();
  const old = recommend('old');
  const finishOld = await next(recommendations);
  await reset();
  finishOld([{ id: 'old' }]);
  assert.equal((await old).status, 409);
  assert.deepEqual(await candidates(), { stage: 'origin', candidates: [] });

  const previous = recommend('previous');
  (await next(recommendations))([{ id: 'previous' }]);
  assert.equal((await previous).status, 200);
  const finishPreviousDescription = await next(descriptions);

  await reset();
  const blockedByReset = recommend('discard');
  const finishDiscard = await next(recommendations);
  await reset();
  const fresh = recommend('fresh');
  const finishFresh = await next(recommendations);
  finishDiscard([{ id: 'discard' }]);
  assert.equal((await blockedByReset).status, 409);
  assert.deepEqual(await candidates(), { stage: 'origin', candidates: [] });
  finishFresh([{ id: 'fresh' }]);
  assert.equal((await fresh).status, 200);
  const finishFreshDescription = await next(descriptions);

  finishPreviousDescription([{ id: 'previous', aiDescription: 'old' }]);
  assert.deepEqual(await candidates(), { stage: 'vote', candidates: [{ id: 'fresh' }] });
  finishFreshDescription([{ id: 'fresh', aiDescription: 'new' }]);
  assert.deepEqual(await candidates(), { stage: 'vote', candidates: [{ id: 'fresh', aiDescription: 'new' }] });
});

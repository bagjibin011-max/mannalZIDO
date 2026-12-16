// A 담당: 방 생성·참여
const express = require('express');
const router = express.Router();
const store = require('../store');
const { createDemoRoom } = require('../demoRoom');

// 방 만들기
router.post('/', (req, res) => {
  const roomName = String(req.body.roomName || '').trim();
  const totalMembers = Number(req.body.totalMembers);

  if (!roomName) {
    return res.status(400).json({ error: '방 이름을 입력해주세요.' });
  }
  if (roomName.length > 30) {
    return res.status(400).json({ error: '방 이름은 30자 이내로 입력해주세요.' });
  }
  if (!Number.isSafeInteger(totalMembers) || totalMembers < 1) {
    return res.status(400).json({ error: '총 인원수를 1 이상의 숫자로 입력해주세요.' });
  }

  const room = store.createRoom({ roomName, totalMembers });
  res.status(201).json({ code: room.code });
});

// 방 정보 조회 (코드 확인 겸용)
router.get('/:code', (req, res) => {
  const room = store.getRoom(req.params.code);
  if (!room) return res.status(404).json({ error: '존재하지 않는 방 코드입니다.' });
  res.json(store.toPublicRoom(room));
});

// 참여자 등록
// body: { name, memberId? }
// memberId가 이미 이 방의 참여자면 새로 만들지 않고 그대로 반환 (재접속 대비)
router.post('/:code/members', (req, res) => {
  const room = store.getRoom(req.params.code);
  if (!room) return res.status(404).json({ error: '존재하지 않는 방 코드입니다.' });

  // 이미 이 방의 참여자면 인원이 꽉 차 있어도 그대로 입장 (재접속 허용)
  const existing = req.body.memberId ? store.getMember(room, req.body.memberId) : null;
  if (existing) {
    return res.json({ memberId: existing.memberId, name: existing.name, code: room.code });
  }

  const name = String(req.body.name || '').trim();
  if (!name) return res.status(400).json({ error: '이름을 입력해주세요.' });
  if (name.length > 10) return res.status(400).json({ error: '이름은 10자 이내로 입력해주세요.' });

  // 같은 방에 같은 이름이 있으면 현황에서 구분할 수 없으므로, 구분되는 이름으로 참여하도록 안내
  if (room.members.some((member) => member.name === name)) {
    return res.status(409).json({
      error: `이 방에 같은 이름이 이미 있어요. "${name}2", "${name}(컴정공)"처럼 구분되게 입력해주세요.`,
    });
  }

  // 총 인원수에 도달했으면 새 참여 차단
  if (room.members.length >= room.totalMembers) {
    return res.status(409).json({ error: '정원이 가득 찬 방입니다.' });
  }

  const member = store.addMember(room, name);
  res.status(201).json({ memberId: member.memberId, name: member.name, code: room.code });
});

// 저장내역 초기화
router.post('/:code/reset', (req, res) => {
  const room = store.getRoom(req.params.code);

  if (!room) {
    return res.status(404).json({
      error: '존재하지 않는 방입니다.'
    });
  }

  const memberId = req.body?.memberId;
  const member = store.getMember(room, memberId);

  if (!member) {
    return res.status(403).json({
      error: '이 방에 참여한 사용자만 초기화할 수 있습니다.'
    });
  }

  store.resetRoomProgress(room);

  res.json({
    success: true,
    message: '저장 내역이 초기화되었습니다.'
  });
});

// 데모 방 만들기 (버튼 클릭 시 호출)
router.post('/demo', (req, res) => {
  const code = createDemoRoom();
  res.status(201).json({ code });
});
module.exports = router;
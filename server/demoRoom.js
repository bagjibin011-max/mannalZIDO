const crypto = require('crypto');
const store = require('./store');
const { origins } = require('./data/places');

const PREFIX = 'DEM';
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// 데모 참여자 3명
// dates: 가능한 날짜
// votePick: 추천 후보 중 몇 번째(0, 1, 2)에 투표할지
const DEMO_MEMBERS = [
  {
    name: '세은',
    origin: origins[0], // 광운대학교
    dates: ['2026-12-19', '2026-12-20', '2026-12-26'],
    votePick: 0
  },
  {
    name: '지빈',
    origin: origins[1], // 강남역
    dates: ['2026-12-19', '2026-12-26', '2026-12-27'],
    votePick: 0
  },
  {
    name: '채린',
    origin: origins[2], // 홍대입구역
    dates: ['2026-12-20', '2026-12-26'],
    votePick: 1
  }
];

// 이미 쓰인 코드는 피해서 새 코드 만들기
function makeDemoCode() {
  let code;
  do {
    code = PREFIX;
    for (let i = 0; i < 3; i++) {
      code += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];
    }
  } while (store.getRoom(code));
  return code;
}

// 데모 방 만들기: 참여자, 출발지, 날짜까지 입력된 상태
function createDemoRoom() {
  const code = makeDemoCode();
  const room = store.createRoomWithCode(code, {
    roomName: '데모 약속',
    totalMembers: 4
  });

  room.demoMemberIds = [];

  DEMO_MEMBERS.forEach((demo) => {
    const member = store.addMember(room, demo.name);
    room.demoMemberIds.push(member.memberId);

    room.origins[member.memberId] = {
      id: crypto.randomUUID(),
      name: demo.origin.name,
      address: demo.origin.name,
      lat: demo.origin.lat,
      lng: demo.origin.lng
    };

    room.availability[member.memberId] = [...demo.dates];
  });

  store.saveRooms();
  return code;
}

// 추천 후보가 만들어진 뒤 데모 참여자들의 투표 채우기
function applyDemoVotes(room) {
  if (!room.demoMemberIds || room.placeCandidates.length === 0) return;

  room.demoMemberIds.forEach((memberId, i) => {
    const pick = DEMO_MEMBERS[i].votePick;
    const candidate = room.placeCandidates[pick % room.placeCandidates.length];
    room.votes[memberId] = candidate.id;
  });
}

module.exports = { createDemoRoom, applyDemoVotes };
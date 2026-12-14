const { searchOrigins } = require('../server/kakaoSearch');

const {
  findNearestStation
} = require('../server/nearestStation');

async function checkNearestStation() {
  const queries = [
    '광운대학교',
    '롯데월드',
    '서울시청',
    '코엑스',
    '경복궁'
  ];

  for (const query of queries) {
    const results = await searchOrigins(query, 'keyword');

    if (results.length === 0) {
      console.log(`${query}: 검색 결과 없음`);
      continue;
    }

    const origin = results[0];

    const station = await findNearestStation(origin);

    console.log('-------------------------');
    console.log('출발지:', origin.name);

    if (!station) {
      console.log('주변 지하철역 없음');
      continue;
    }

    console.log('가까운 역:', station.fullName);
    console.log('API 전달용 역명:', station.name);
    console.log('역까지 거리:', station.distance, 'm');
  }
}

checkNearestStation().catch((error) => {
  console.error('테스트 실패:', error.message);
  process.exitCode = 1;
});
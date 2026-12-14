const { searchOrigins } = require('../server/kakaoSearch');

const {
  findNearestStation
} = require('../server/nearestStation');

const {
  getSubwayRoute
} = require('../server/subwayRoute');

async function checkSubwayRoute() {
  const queries = [
    '광운대학교',
    '롯데월드',
    '서울시청',
    '코엑스',
    '경복궁'
  ];

  // 테스트용 도착역
  const destination = '왕십리';

  for (const query of queries) {
    try {
      const results = await searchOrigins(query, 'keyword');

      if (results.length === 0) {
        console.log(`${query}: 검색 결과 없음`);
        continue;
      }

      const origin = results[0];
      const station = await findNearestStation(origin);

      if (!station) {
        console.log(`${query}: 주변 지하철역 없음`);
        continue;
      }

      const route = await getSubwayRoute(
        station.name,
        destination
      );

      console.log('-------------------------');
      console.log('출발지:', origin.name);
      console.log('출발역:', route.start);
      console.log('도착역:', route.end);
      console.log('소요 시간:', route.duration.toFixed(1), '분');
      console.log('이동 거리:', route.distance.toFixed(2), 'km');
      console.log('환승 횟수:', route.transfers, '회');
      console.log('교통 요금:', route.fare, '원');

    } catch (error) {
      console.error(`${query} 오류:`, error.message);
      process.exitCode = 1;
    }
  }
}

checkSubwayRoute();
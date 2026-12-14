const { searchOrigins } = require('../server/kakaoSearch');

const { meetingPlaces } = require('../server/data/places');

const {
  recommendBySubway
} = require('../server/subwayRecommendation');

async function checkSubwayRecommendation() {

  // 참여자 3명의 출발지
  const queries = [
    '광운대학교',
    '롯데월드',
    '홍대입구역'
  ];

  const origins = [];

  for (const query of queries) {
    const results = await searchOrigins(query, 'keyword');

    if (results.length === 0) {
      throw new Error(`${query} 검색 실패`);
    }

    origins.push(results[0]);

    console.log('출발지:', results[0].name);
  }

  console.log('\n추천 장소 계산 중...');

  const candidates = await recommendBySubway(
    origins,
    meetingPlaces
  );

  console.log('\n===== 추천 결과 =====');

  candidates.forEach((place, index) => {
    console.log('-------------------------');
    console.log(`${index + 1}순위: ${place.name}`);

    if (place.travelMode === 'subway') {
      console.log('추천 방식: 지하철 이동 시간');

      console.log(
        '평균 이동 시간:',
        place.averageMinutes.toFixed(1),
        '분'
      );

      console.log(
        '최대 이동 시간:',
        place.maxMinutes.toFixed(1),
        '분'
      );

      console.log(
        '최대 환승 횟수:',
        place.maxTransfers,
        '회'
      );

    } else {
      console.log('추천 방식: 직선거리 대체');

      console.log(
        '평균 거리:',
        place.averageDistanceKm.toFixed(1),
        'km'
      );
    }
  });
}

checkSubwayRecommendation().catch(error => {
  console.error('테스트 실패:', error.message);
  process.exitCode = 1;
});
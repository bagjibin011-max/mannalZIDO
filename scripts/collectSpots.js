// 사용법: node --env-file=.env scripts/collectSpots.js
const { meetingPlaces } = require('../server/data/places');

const RADIUS_M = 1000;
const KEEP_TYPES = {
  '12': '관광지',
  '14': '문화시설',
  '25': '여행코스',
  '28': '레포츠'
};

async function fetchSpots(place) {
  const key = process.env.TOUR_API_KEY;
  if (!key) {
    throw new Error('TOUR_API_KEY가 설정되지 않았습니다.');
  }

  const url = new URL(
    'https://apis.data.go.kr/B551011/KorService2/locationBasedList2'
  );
  url.searchParams.set('serviceKey', key);
  url.searchParams.set('MobileOS', 'WEB');
  url.searchParams.set('MobileApp', 'mannal');
  url.searchParams.set('_type', 'json');
  url.searchParams.set('mapX', String(place.lng));
  url.searchParams.set('mapY', String(place.lat));
  url.searchParams.set('radius', String(RADIUS_M));
  url.searchParams.set('numOfRows', '100');
  url.searchParams.set('pageNo', '1');

  const response = await fetch(url, {
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const data = await response.json();
  const header = data.response?.header;

  if (header?.resultCode !== '0000') {
    throw new Error(header?.resultMsg || '응답 오류');
  }

  // 결과가 1개면 배열이 아니라 객체로 올 수 있어서 둘 다 처리
  const raw = data.response.body?.items?.item;
  const items = Array.isArray(raw) ? raw : raw ? [raw] : [];

  return items
    .filter((item) => KEEP_TYPES[item.contenttypeid])
    .map((item) => ({
      title: item.title,
      type: KEEP_TYPES[item.contenttypeid],
      dist: Number(item.dist)
    }))
    .sort((a, b) => a.dist - b.dist);
}

async function main() {
  for (const place of meetingPlaces) {
    try {
      const spots = await fetchSpots(place);

      console.log('-------------------------');
      console.log(`${place.name} (반경 ${RADIUS_M}m, ${spots.length}곳)`);

      spots.slice(0, 10).forEach((spot) => {
        console.log(`- [${spot.type}] ${spot.title} (${Math.round(spot.dist)}m)`);
      });
    } catch (error) {
      console.log(`${place.name}: 오류 - ${error.message}`);
    }

    // 호출을 한 번에 몰아 보내지 않도록 잠깐 쉬기
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}

main();
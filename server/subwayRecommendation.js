const { recommendPlaces } = require('./placeRecommendation');
const { findNearestStation } = require('./nearestStation');
const { getSubwayRoute } = require('./subwayRoute');

async function recommendBySubway(origins, places) {

  console.log('===== 지하철 추천 시작 =====');
  console.log('지하철 키 존재:', !!process.env.SUBWAY_API_KEY);
  console.log('카카오 키 존재:', !!process.env.KAKAO_REST_API_KEY);
  console.log('참여자 수:', origins.length);

  // 중앙값 기준 가까운 후보 6개 선정
  const candidates = recommendPlaces(origins, places, 6);

  // 지하철 조회 실패 시 직선거리 추천
  const fallback = () => candidates.slice(0, 3).map(place => ({
    ...place,
    travelMode: 'straight'
  }));

  if (!candidates.length) {
    return [];
  }

  // 주변 지하철역 검색
  const stations = await Promise.all(
    origins.map(origin =>
      findNearestStation(origin).catch(error => {
        console.error('역 검색 실패:', error.message);
        return null;
      })
    )
  );

  console.log('검색된 역:', stations.map(s => s?.name));

  if (stations.some(station => !station?.name)) {
    console.log('직선거리 전환 원인: 주변 역 검색 실패');
    return fallback();
  }

  const starts = stations.map(station => station.name);

  // 동일 경로 중복 요청 방지
  const cache = new Map();

  // 동시에 최대 3개의 경로만 조회
  const lanes = Array.from(
    { length: 3 },
    () => Promise.resolve()
  );

  let next = 0;

  function lookup(start, end) {
    const key = start + '→' + end;

    if (cache.has(key)) {
      return cache.get(key);
    }

    const index = next++ % lanes.length;

    const task = lanes[index]
      .then(() => getSubwayRoute(start, end))
      .catch(error => {
        console.error(
          `${start} → ${end} 조회 실패:`,
          error.message
        );
        return null;
      });

    lanes[index] = task;
    cache.set(key, task);

    return task;
  }

  // 후보별 지하철 이동 정보 계산
  const results = await Promise.all(
    candidates.map(async place => {

      const name = place.name.replace(/ 주변$/, '');

      const end = name === '서울역'
        ? name
        : name.replace(/역$/, '');

      const routes = await Promise.all(
        starts.map(start => lookup(start, end))
      );

      if (routes.some(route =>
        !Number.isFinite(route?.duration) ||
        route.duration < 0
      )) {
        return null;
      }

      const times = routes.map(route => route.duration);

      const totalTime = times.reduce(
        (sum, time) => sum + time,
        0
      );

      return {
        ...place,
        travelMode: 'subway',
        maxMinutes: Math.max(...times),
        averageMinutes: totalTime / times.length,
        maxTransfers: Math.max(
          ...routes.map(route => route.transfers)
        )
      };
    })
  );

  const valid = results.filter(Boolean);

  console.log('정상 후보 수:', valid.length);

  if (valid.length < 3) {
    console.log('직선거리 전환 원인: 정상 후보 3개 미만');
    return fallback();
  }

  console.log('지하철 추천 성공');

  return valid
    .sort((a, b) =>
      a.maxMinutes - b.maxMinutes ||
      a.averageMinutes - b.averageMinutes ||
      a.maxTransfers - b.maxTransfers ||
      a.distanceKm - b.distanceKm
    )
    .slice(0, 3);
}

module.exports = { recommendBySubway };
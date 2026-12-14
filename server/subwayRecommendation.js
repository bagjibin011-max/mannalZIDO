const { recommendPlaces } = require('./placeRecommendation');
const { findNearestStation } = require('./nearestStation');
const { getSubwayRoute } = require('./subwayRoute');

// 지하철 이동 시간 기반 장소 추천
async function recommendBySubway(origins, places) {

  // 중앙값 기준 가까운 후보 6개 선정
  const candidates = recommendPlaces(origins, places, 6);

  // 지하철 조회 실패 시 기존 추천 방식 사용
  const fallback = () => candidates.slice(0, 3).map(place => ({
    ...place,
    travelMode: 'straight'
  }));

  if (!candidates.length) {
    return [];
  }

  // 각 참여자의 가장 가까운 지하철역 검색
  const stations = await Promise.all(
    origins.map(origin =>
      findNearestStation(origin).catch(() => null)
    )
  );

  // 한 명이라도 역을 찾지 못한 경우
  if (stations.some(station => !station?.name)) {
    return fallback();
  }

  const starts = stations.map(station => station.name);

  // 동일한 경로의 중복 API 호출 방지
  const cache = new Map();

  function lookup(start, end) {
    const key = start + '→' + end;

    if (!cache.has(key)) {
      cache.set(
        key,
        getSubwayRoute(start, end).catch(() => null)
      );
    }

    return cache.get(key);
  }

  // 후보별 지하철 이동 정보 계산
  const results = await Promise.all(
    candidates.map(async place => {

      // 강남역 주변 → 강남
      const name = place.name.replace(/ 주변$/, '');

      const end = name === '서울역'
        ? name
        : name.replace(/역$/, '');

      // 각 출발역에서 후보역까지 경로 조회
      const routes = await Promise.all(
        starts.map(start => lookup(start, end))
      );

      // 모든 참여자의 이동 시간이 있어야 비교 가능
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

        // 최대 이동 시간
        maxMinutes: Math.max(...times),

        // 평균 이동 시간
        averageMinutes: totalTime / times.length,

        // 최대 환승 횟수
        maxTransfers: Math.max(
          ...routes.map(route => route.transfers)
        )
      };
    })
  );

  // 정상적으로 계산된 후보만 사용
  const valid = results.filter(Boolean);

  // 정상 후보가 3개 미만이면 기존 방식 사용
  if (valid.length < 3) {
    return fallback();
  }

  // 이동 부담을 기준으로 정렬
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
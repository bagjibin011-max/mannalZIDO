// 출발지에서 가장 가까운 지하철역 검색
async function findNearestStation(origin) {
  const key = process.env.KAKAO_REST_API_KEY;

  if (!key) {
    throw new Error('카카오 REST API 키가 없습니다.');
  }

  if (!Number.isFinite(origin?.lat) ||
      !Number.isFinite(origin?.lng)) {
    throw new Error('올바른 출발지 좌표가 필요합니다.');
  }

  const url = new URL(
    'https://dapi.kakao.com/v2/local/search/category.json'
  );

  // SW8: 지하철역
  url.searchParams.set('category_group_code', 'SW8');
  url.searchParams.set('x', origin.lng);
  url.searchParams.set('y', origin.lat);
  url.searchParams.set('radius', '3000');
  url.searchParams.set('sort', 'distance');
  url.searchParams.set('size', '1');

  const response = await fetch(url, {
    headers: {
      Authorization: `KakaoAK ${key}`
    },
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    throw new Error(
      `지하철역 검색 실패: HTTP ${response.status}`
    );
  }

  const data = await response.json();

  // 반경 3km 이내에 지하철역이 없는 경우
  if (!data.documents?.length) {
    return null;
  }

  const station = data.documents[0];

  // 예: 광운대역 1호선 → 광운대
  const rawName = station.place_name.split(' ')[0];

  const stationName = rawName === '서울역'
    ? '서울역'
    : rawName.replace(/역$/, '');

  return {
    name: stationName,
    fullName: station.place_name,
    lat: Number(station.y),
    lng: Number(station.x),
    distance: Number(station.distance)
  };
}

module.exports = { findNearestStation };
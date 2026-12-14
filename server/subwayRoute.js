// 서울교통공사 지하철 최단경로 조회
async function getSubwayRoute(start, end) {
  const apiKey = process.env.SUBWAY_API_KEY;

  if (!apiKey) {
    throw new Error('지하철 API 키가 없습니다.');
  }

  // 출발역과 도착역이 같은 경우
  if (start === end) {
    return {
      start,
      end,
      duration: 0,
      distance: 0,
      transfers: 0,
      fare: 0
    };
  }

  const url = new URL(
    'https://apis.data.go.kr/B553766/path2/getShtrmPath2'
  );

  // 한국 기준 오늘 날짜
  const today = new Date(Date.now() + 9 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  url.searchParams.set('serviceKey', apiKey);
  url.searchParams.set('dataType', 'JSON');
  url.searchParams.set('dptreStn', start);
  url.searchParams.set('arvlStn', end);
  url.searchParams.set('searchDt', `${today} 13:00:00`);
  url.searchParams.set('searchType', 'duration');
  url.searchParams.set('stationValueType', 'name');

  const response = await fetch(url, {
    signal: AbortSignal.timeout(20000)
  });

  if (!response.ok) {
    throw new Error(`지하철 API 오류: HTTP ${response.status}`);
  }

  const data = await response.json();

  if (data.header?.resultCode !== '00' || !data.body) {
    throw new Error(
      data.header?.resultMsg || '경로를 찾을 수 없습니다.'
    );
  }

  const result = data.body;

  if (!Number.isFinite(result.totalReqHr) ||
      !Number.isFinite(result.totalDstc) ||
      !Number.isFinite(result.trsitNmtm)) {
    throw new Error('지하철 경로 정보가 올바르지 않습니다.');
  }

  return {
    start,
    end,
    duration: result.totalReqHr / 60,
    distance: result.totalDstc / 1000,
    transfers: result.trsitNmtm,
    fare: result.totalCardCrg
  };
}

module.exports = { getSubwayRoute };
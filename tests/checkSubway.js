// 서울교통공사 지하철 최단경로 API 연결 테스트

async function checkSubway() {
  const apiKey = process.env.SUBWAY_API_KEY;

  if (!apiKey) {
    throw new Error('지하철 API 키가 설정되지 않았습니다.');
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
  url.searchParams.set('dptreStn', '강남');
  url.searchParams.set('arvlStn', '홍대입구');
  url.searchParams.set('searchDt', `${today} 13:00:00`);
  url.searchParams.set('searchType', 'duration');
  url.searchParams.set('stationValueType', 'name');

  const response = await fetch(url, {
    signal: AbortSignal.timeout(15000)
  });

  console.log('HTTP 상태:', response.status);

  const text = await response.text();

  let data;

  try {
    data = JSON.parse(text);
  } catch {
    console.log('JSON 형식이 아닌 응답입니다.');
    console.log(text.slice(0, 500)
      .replaceAll(apiKey, '[인증키 숨김]')
      .replaceAll(encodeURIComponent(apiKey), '[인증키 숨김]'));
    return;
  }

  console.log('지하철 API 응답:');
  console.log(JSON.stringify(data, null, 2));
}

checkSubway().catch((error) => {
  console.error('연결 테스트 실패:', error.message);
});
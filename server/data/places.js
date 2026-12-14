// 출발지 목록
// lat: 위도, lng: 경도
const origins = [
  {
    id: 'kw',
    name: '광운대학교',
    lat: 37.619379,
    lng: 127.058263
  },
  {
    id: 'gangnam',
    name: '강남역',
    lat: 37.49799,
    lng: 127.02791
  },
  {
    id: 'hongik',
    name: '홍대입구역',
    lat: 37.55667,
    lng: 126.92361
  },
  {
    id: 'wangsimni',
    name: '왕십리역',
    lat: 37.561194,
    lng: 127.037722
  }
];

// 추천 가능한 지역 목록
// 우선 역 주변을 대표 지점으로 사용
// 추천 가능한 서울 지역 목록
// 각 역 주변의 대표 좌표 근삿값
const meetingPlaces = [
  {
    id: 'gangnam-area',
    name: '강남역 주변',
    lat: 37.49799,
    lng: 127.02791,
    features: '다양한 음식점과 카페, 쇼핑 시설',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 499곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'hongik-area',
    name: '홍대입구역 주변',
    lat: 37.55667,
    lng: 126.92361,
    features: '거리 공연, 쇼핑, 다양한 음식점과 카페',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 766곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'wangsimni-area',
    name: '왕십리역 주변',
    lat: 37.561194,
    lng: 127.037722,
    features: '복합 쇼핑몰과 영화관, 다양한 환승 노선',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 174곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'konkuk-area',
    name: '건대입구역 주변',
    lat: 37.54037,
    lng: 127.06919,
    features: '대학가 음식점과 놀거리, 쇼핑 시설',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 339곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'hyehwa-area',
    name: '혜화역 주변',
    lat: 37.58234,
    lng: 127.00184,
    features: '대학로 연극 관람과 문화생활',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 297곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'jamsil-area',
    name: '잠실역 주변',
    lat: 37.5133,
    lng: 127.1001,
    features: '석촌호수 산책과 대형 쇼핑몰',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 228곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'seongsu-area',
    name: '성수역 주변',
    lat: 37.5446,
    lng: 127.0559,
    features: '카페 거리와 팝업스토어, 편집숍',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 336곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'sinchon-area',
    name: '신촌역 주변',
    lat: 37.5551,
    lng: 126.9369,
    features: '대학가 음식점과 카페, 쇼핑 시설',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 436곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'hapjeong-area',
    name: '합정역 주변',
    lat: 37.5495,
    lng: 126.9137,
    features: '개성 있는 카페와 음식점, 독립 서점',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 509곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'gajwa-area',
    name: '가좌역 주변',
    lat: 37.5685,
    lng: 126.9148,
    features: '경의선숲길 산책과 인근 카페',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 203곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'yeouido-area',
    name: '여의도역 주변',
    lat: 37.5216,
    lng: 126.9244,
    features: '여의도공원과 대형 쇼핑몰',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 292곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'sindorim-area',
    name: '신도림역 주변',
    lat: 37.5088,
    lng: 126.8912,
    features: '대형 쇼핑몰과 영화관, 환승 편의성',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 202곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'yeongdeungpo-area',
    name: '영등포역 주변',
    lat: 37.5155,
    lng: 126.9076,
    features: '타임스퀘어와 전통시장, 쇼핑 시설',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 182곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'sadang-area',
    name: '사당역 주변',
    lat: 37.4765,
    lng: 126.9816,
    features: '다양한 음식점과 모임 공간',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 163곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'seoul-univ-area',
    name: '서울대입구역 주변',
    lat: 37.4812,
    lng: 126.9527,
    features: '샤로수길 음식점과 개성 있는 카페',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 240곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'yongsan-area',
    name: '용산역 주변',
    lat: 37.5299,
    lng: 126.9648,
    features: '대형 쇼핑몰과 영화관, 철도 접근성',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 230곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'itaewon-area',
    name: '이태원역 주변',
    lat: 37.5345,
    lng: 126.9946,
    features: '다양한 국가의 음식점과 이색적인 문화',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 181곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'jongno3-area',
    name: '종로3가역 주변',
    lat: 37.5716,
    lng: 126.9918,
    features: '익선동 한옥거리와 전통 음식점',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 637곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'euljiro3-area',
    name: '을지로3가역 주변',
    lat: 37.5663,
    lng: 126.9917,
    features: '골목 카페와 오래된 음식점',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 689곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'gwanghwamun-area',
    name: '광화문역 주변',
    lat: 37.5716,
    lng: 126.9768,
    features: '광화문광장과 대형 서점, 문화시설',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 601곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'seoul-area',
    name: '서울역 주변',
    lat: 37.5547,
    lng: 126.9706,
    features: '철도 접근성과 서울로7017 산책',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 334곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'nowon-area',
    name: '노원역 주변',
    lat: 37.6551,
    lng: 127.0610,
    features: '노원 문화의거리와 쇼핑몰, 음식점',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 156곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'suyu-area',
    name: '수유역 주변',
    lat: 37.6381,
    lng: 127.0255,
    features: '역 주변 음식점과 카페, 놀거리',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 200곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'cheongnyangni-area',
    name: '청량리역 주변',
    lat: 37.5802,
    lng: 127.0469,
    features: '전통시장과 쇼핑몰, 철도 접근성',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 156곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'yeonsinnae-area',
    name: '연신내역 주변',
    lat: 37.6190,
    lng: 126.9210,
    features: '먹자골목과 다양한 상점',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 157곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'balsan-area',
    name: '발산역 주변',
    lat: 37.5586,
    lng: 126.8377,
    features: '마곡지구 음식점과 카페',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 269곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'cheonho-area',
    name: '천호역 주변',
    lat: 37.5386,
    lng: 127.1238,
    features: '천호 로데오거리와 대형 쇼핑몰',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 204곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'express-area',
    name: '고속터미널역 주변',
    lat: 37.5049,
    lng: 127.0049,
    features: '지하상가와 쇼핑몰, 교통 접근성',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 101곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'samsung-area',
    name: '삼성역 주변',
    lat: 37.5088,
    lng: 127.0630,
    features: '코엑스 전시와 쇼핑, 실내 문화생활',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 290곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  },
  {
    id: 'sillim-area',
    name: '신림역 주변',
    lat: 37.4842,
    lng: 126.9296,
    features: '순대타운과 다양한 음식점',
    highlights: [
      '카페 밀집: 반경 1km 안 카페 208곳 (소상공인시장진흥공단 상가(상권)정보, 2026년 9월 기준)'
    ]
  }
];

// 좌표 참고 자료
// 광운대학교:
// https://vsi.purpleo.co.kr/view/51
// 홍대입구역:
// https://en.wikipedia.org/wiki/Hongik_University_station
// 왕십리역:
// https://en.wikipedia.org/wiki/Wangsimni_station
// 강남역, 건대입구역, 혜화역:
// https://github.com/daehyub71/seoul-subway-insight/blob/main/docs/STATION_COORDS.md

module.exports = { origins, meetingPlaces };
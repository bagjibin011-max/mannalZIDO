// scripts/countCafes.js
// 사용법: node scripts/countCafes.js 파일이름.csv
const fs = require('fs');
const path = require('path');
const { meetingPlaces } = require('../server/data/places');

const CAFE_CODE = 'I21201'; // 상권업종소분류코드: 카페
const RADIUS_M = 1000;      // 반경 1km

// CSV 한 줄을 칸 단위로 나누기 (따옴표 안의 쉼표는 무시)
function parseCsvLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];

    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(current);
      current = '';
    } else {
      current += ch;
    }
  }

  fields.push(current);
  return fields;
}

// 두 좌표 사이의 거리(미터)
function distanceM(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(a));
}

const filePath = process.argv[2];

if (!filePath) {
  console.error('사용법: node scripts/countCafes.js 파일이름.csv');
  process.exit(1);
}

// 공공데이터 CSV는 EUC-KR(CP949) 인코딩이라 맞춰서 읽기
const buffer = fs.readFileSync(path.resolve(filePath));

// 최신 공공데이터는 UTF-8, 예전 파일은 EUC-KR이라 둘 다 시도
let text = buffer.toString('utf8');
if (!text.includes('상권업종소분류코드')) {
  text = new TextDecoder('euc-kr').decode(buffer);
}

// 파일 맨 앞의 BOM(보이지 않는 표시) 제거
text = text.replace(/^\uFEFF/, '');
const lines = text.split(/\r?\n/).filter((line) => line.trim() !== '');

const header = parseCsvLine(lines[0]).map((name) => name.trim());
const codeIdx = header.indexOf('상권업종소분류코드');
const latIdx = header.indexOf('위도');
const lngIdx = header.indexOf('경도');

if (codeIdx === -1 || latIdx === -1 || lngIdx === -1) {
  console.error('필요한 컬럼(상권업종소분류코드, 위도, 경도)을 찾지 못했습니다.');
  process.exit(1);
}

const counts = meetingPlaces.map((place) => ({
  name: place.name,
  count: 0
}));

let cafeRows = 0;

for (const line of lines.slice(1)) {
  const fields = parseCsvLine(line);

  if (fields[codeIdx].trim() !== CAFE_CODE) continue;

  const lat = Number(fields[latIdx]);
  const lng = Number(fields[lngIdx]);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

  cafeRows++;

  meetingPlaces.forEach((place, index) => {
    if (distanceM(place.lat, place.lng, lat, lng) <= RADIUS_M) {
      counts[index].count++;
    }
  });
}

console.log(`카페(${CAFE_CODE}) 전체 행 수: ${cafeRows}`);
console.log(`반경 ${RADIUS_M}m 안 카페 수:`);
counts.forEach((item) => {
  console.log(`- ${item.name}: ${item.count}곳`);
});
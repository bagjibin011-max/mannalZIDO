// 날짜 조율에서 쓰는 계산 규칙. 날짜는 모두 "YYYY-MM-DD" 문자열로 다룬다.

const DAY_MS = 24 * 60 * 60 * 1000;

// Reject malformed or impossible YYYY-MM-DD dates.
function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}

// 한국 시간 기준 오늘 날짜. 배포 서버의 시간대는 UTC일 수 있어 직접 9시간을 더한다.
function getTodayInSeoul(now = new Date()) {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

function addDays(dateString, days) {
  const time = new Date(`${dateString}T00:00:00Z`).getTime();
  return new Date(time + days * DAY_MS).toISOString().slice(0, 10);
}

// 새로 추가한 지난 날짜가 있는지 검사.
// 예전에 저장한 날짜는 시간이 지나 과거가 되어도 그대로 둘 수 있다.
function hasNewPastDate(dates, savedDates, today) {
  const saved = new Set(savedDates);
  return dates.some((date) => date < today && !saved.has(date));
}

// 오늘 이후 첫 번째 토요일
function getNextSaturday(today) {
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  return addDays(today, 6 - weekday || 7);
}

module.exports = {
  isValidDate,
  getTodayInSeoul,
  addDays,
  hasNewPastDate,
  getNextSaturday
};

const originSection = document.querySelector("#origin-section");
const originSearchForm = document.querySelector("#origin-search-form");
const originQuery = document.querySelector("#origin-query");
const originResults = document.querySelector("#origin-results");
const searchStatus = document.querySelector("#search-status");
const originForm = document.querySelector("#origin-form");
const originSave = document.querySelector("#origin-save");
const originStatus = document.querySelector("#origin-status");

const voteSection = document.querySelector("#vote-section");
const voteForm = document.querySelector("#vote-form");
const candidateList = document.querySelector("#candidate-list");
const voteStatus = document.querySelector("#vote-status");
const voteSummary = document.querySelector("#vote-summary");
const voteCounts = document.querySelector("#vote-counts");
const refreshVotes = document.querySelector("#refresh-votes");

const resultSection = document.querySelector("#result-section");
const finalPlace = document.querySelector("#final-place");
const finalVotes = document.querySelector("#final-votes");
const finalMapLinks = document.querySelector("#final-map-links");
const placeStatus = document.querySelector("#place-status");
const backToRoom = document.querySelector("#back-to-room");

const code = getCode();
const memberId = getMemberId(code);

let current = null;
let busy = false;
let polling = false;
let stateVersion = 0;

if (code) {
  backToRoom.href = `/room.html?code=${encodeURIComponent(code)}`;
  backToRoom.hidden = false;
}

// 요청 중이거나 현재 단계에서 사용할 수 없는 입력 잠금
function updateControls() {
  const canEditOrigin =
    !busy && current?.stage === "origin";

  originSearchForm.querySelectorAll("input, select, button").forEach(
    (control) => {
      control.disabled = !canEditOrigin;
    }
  );

  originResults.querySelectorAll("input").forEach((control) => {
    control.disabled = !canEditOrigin;
  });

  const selectedOrigin = originResults.querySelector(
    'input[name="origin"]:checked'
  );

  originSave.disabled = !canEditOrigin || !selectedOrigin;

  const canVote = !busy && current?.stage === "vote";

  voteForm.querySelectorAll("input, button").forEach((control) => {
    control.disabled = !canVote;
  });

  refreshVotes.disabled = busy;
}

function createMapLink(place) {
  const link = document.createElement("a");

  const coordinates = `${place.lat},${place.lng}`;

  link.href =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(coordinates);

  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.className = "place-map-link";
  link.textContent = `${place.name} 지도 보기 ↗`;

  return link;
}

// 후보 카드를 처음 표시하거나 투표 저장 후 선택 복원
function renderCandidates() {
  candidateList.replaceChildren();

  current.candidates.forEach((candidate) => {
    const label = document.createElement("label");
    label.className = "candidate-card";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "candidate";
    input.value = candidate.id;
    input.required = true;
    input.checked = candidate.id === current.candidateId;

    const info = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = candidate.name;

    const description = document.createElement("p");
    description.textContent = candidate.features;

    const distanceInfo = document.createElement("p");
const distanceNote = document.createElement("p");

if (candidate.travelMode === "subway") {

  distanceInfo.textContent =
    `평균 ${candidate.averageMinutes.toFixed(1)}분 · ` +
    `최대 ${candidate.maxMinutes.toFixed(1)}분 · ` +
    `최대 환승 ${candidate.maxTransfers}회`;

  distanceNote.textContent =
    "오후 1시 기준 지하철 예상 소요 시간이며, " +
    "출발지에서 역까지의 도보 시간은 제외됩니다.";

} else {

  distanceInfo.textContent =
    `평균 약 ${candidate.averageDistanceKm.toFixed(1)}km · ` +
    `최대 약 ${candidate.maxDistanceKm.toFixed(1)}km`;

  distanceNote.textContent =
    "직선거리 기준 추천이며 실제 이동 거리와 다를 수 있습니다.";
}

info.append(name, description, distanceInfo, distanceNote);
    const aiDescription = document.createElement("p");
      aiDescription.dataset.aiCandidateId = candidate.id;
      aiDescription.textContent = candidate.aiDescription
        ? `AI 비교 설명: ${candidate.aiDescription}`
        : "기본 설명으로 비교할 수 있습니다.";

      info.append(aiDescription);
    label.append(input, info);

    const wrapper = document.createElement("div");
    wrapper.append(label, createMapLink(candidate));

    candidateList.append(wrapper);
  });
}

function renderState(data, restoreVote = false) {
  const firstLoad = current === null;

  const candidatesChanged =
    JSON.stringify(current?.candidates.map((item) => item.id)) !==
    JSON.stringify(data.candidates.map((item) => item.id));

  current = data;

  originSection.hidden = data.stage !== "origin";
  voteSection.hidden = data.stage !== "vote";
  resultSection.hidden = data.stage !== "result";

  const origin = data.origin;

  // 자동 조회가 입력 중인 검색어를 덮어쓰지 않도록 함
  if (firstLoad && origin) {
    originQuery.value = origin.name;
  }

  originStatus.textContent = origin
    ? `저장된 출발지: ${origin.name} · ${origin.address}`
    : "아직 저장한 출발지가 없습니다.";

  if (firstLoad || candidatesChanged || restoreVote) {
    renderCandidates();
  }

  // 자동 조회로 AI 설명만 갱신하여 선택 중인 투표를 유지
  candidateList.querySelectorAll("[data-ai-candidate-id]")
    .forEach((element) => {
      const candidate = data.candidates.find(
        (item) => item.id === element.dataset.aiCandidateId
      );

      element.textContent = candidate?.aiDescription
        ? `AI 비교 설명: ${candidate.aiDescription}`
        : "기본 설명으로 비교할 수 있습니다.";
    });

  const votedCandidate = data.candidates.find(
    (item) => item.id === data.candidateId
  );

  voteStatus.textContent = votedCandidate
    ? `저장된 내 투표: ${votedCandidate.name}`
    : "아직 투표하지 않았습니다.";

  voteCounts.replaceChildren();

  data.candidates.forEach((candidate) => {
    const li = document.createElement("li");
    li.textContent =
      `${candidate.name}: ${data.counts[candidate.id] ?? 0}표`;
    voteCounts.append(li);
  });

  voteSummary.textContent =
    `투표 참여: ${data.voteCount}/${data.totalMembers}명` +
    " · 4초마다 자동 갱신";

  if (data.stage === "origin") {
    placeStatus.textContent =
      `방 참여: ${data.memberCount}/${data.totalMembers}명 · ` +
      `출발지 입력: ${data.savedCount}/${data.totalMembers}명. ` +
      "모두 입력하면 자동으로 추천합니다.";
  } else if (data.stage === "vote") {
    placeStatus.textContent =
      "추천이 완료되었습니다. 전원이 투표하면 자동 마감됩니다.";
  } else {
    placeStatus.textContent =
      "전원이 투표하여 자동 마감되었습니다.";

    const winners = data.candidates.filter(
      (candidate) => data.winnerIds.includes(candidate.id)
    );

    // 자동 갱신 때 같은 링크를 계속 다시 만들지 않음
    const winnerKey = JSON.stringify(
      winners.map((place) => place.id)
    );

    if (finalMapLinks.dataset.winnerKey !== winnerKey) {
      finalMapLinks.replaceChildren();

      winners.forEach((place) => {
        finalMapLinks.append(createMapLink(place));
      });

      finalMapLinks.dataset.winnerKey = winnerKey;
    }

    if (winners.length === 0) {
      finalPlace.textContent = "선정된 장소가 없습니다.";
      finalVotes.textContent = `총 ${data.voteCount}표`;
    } else {
      const names = winners.map((item) => item.name).join(", ");
      const topVotes = data.counts[winners[0].id];

      finalPlace.textContent = winners.length > 1
        ? `공동 1위: ${names}`
        : `최종 장소: ${names}`;

      finalVotes.textContent = winners.length > 1
        ? `각 ${topVotes}표 · 총 ${data.voteCount}표`
        : `${topVotes}표 · 총 ${data.voteCount}표`;
    }
  }
}

// 조회와 저장 요청이 겹치지 않도록 하나씩 처리
async function requestState(path = "votes", body = null, background = false) {
  if (busy || !code || !memberId || (background && polling)) return;

  if (background) {
    polling = true;
  } else {
    stateVersion += 1;
    busy = true;
    updateControls();
  }

  const version = stateVersion;

  try {
    const base = `/api/rooms/${encodeURIComponent(code)}/${path}`;

    const data = body === null
      ? await api(`${base}?memberId=${encodeURIComponent(memberId)}`)
      : await api(base, {
          method: "PUT",
          body: { ...body, memberId }
        });

    // 검색이나 저장 전에 시작된 자동 조회가 최신 상태를 덮어쓰지 않게 한다.
    if (!background || (!busy && version === stateVersion)) {
      renderState(data, body !== null);
      updateControls();
    }
  } catch (error) {
    if (!background) placeStatus.textContent = error.message;
  } finally {
    if (background) {
      polling = false;
    } else {
      busy = false;
      updateControls();
    }
  }
}

originQuery.addEventListener("input", () => {
  originResults.replaceChildren();
  searchStatus.textContent = "";
  updateControls();
});

originSearchForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (busy || current?.stage !== "origin") return;

  const keyword = originQuery.value.trim();

  originResults.replaceChildren();

  if (!keyword || keyword.length > 100) {
    searchStatus.textContent = "검색어를 1~100자로 입력해주세요.";
    updateControls();
    return;
  }

  stateVersion += 1;
  busy = true;
  updateControls();
  searchStatus.textContent = "검색 중입니다.";

  try {
    const params = new URLSearchParams({
      memberId,
      query: keyword
    });

    const data = await api(
      `/api/rooms/${encodeURIComponent(code)}/origin-search?${params}`
    );

    searchStatus.textContent = data.results.length
      ? `${data.results.length}곳을 표시합니다. 이름과 주소를 확인해주세요.`
      : "검색 결과가 없습니다. 다른 장소 이름이나 주소를 입력해주세요.";

    data.results.forEach((origin) => {
      const label = document.createElement("label");
      label.className = "candidate-card";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = "origin";
      input.value = origin.id;
      input.required = true;

      const info = document.createElement("div");

      const name = document.createElement("strong");
      name.textContent = origin.name;

      const address = document.createElement("p");
      address.textContent = origin.address;

      info.append(name, address);
      label.append(input, info);
      originResults.append(label);
    });
  } catch (error) {
    searchStatus.textContent = error.message;
  } finally {
    busy = false;
    updateControls();
  }
});

originResults.addEventListener("change", updateControls);

originForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (busy || current?.stage !== "origin") return;

  const selected = originResults.querySelector(
    'input[name="origin"]:checked'
  );

  if (!selected) return;

  await requestState("origin", {
    originId: selected.value
  });
});

voteForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (busy || current?.stage !== "vote") return;

  const selected = candidateList.querySelector(
    'input[name="candidate"]:checked'
  );

  if (!selected) return;

  await requestState("vote", {
    candidateId: selected.value
  });
});

refreshVotes.addEventListener("click", () => {
  requestState();
});

if (!code || !memberId) {
  window.location.replace("/index.html");
} else {
  updateControls();
  requestState();

  setInterval(() => {
    if (!document.hidden) {
      requestState("votes", null, true);
    }
  }, 4000);
}
/* Administration, booth management and realtime reporting. */
(() => {
  "use strict";
  const ui = window.StampTourUI.create("admin");
  const {
    root,
    panel,
    state,
    logs,
    config,
    booths,
    colors,
    I,
    E,
    statusbar,
    totals,
    rankData,
    podium,
    mount,
    render,
    toast,
  } = ui;

  function logRows() {
    const warning = state.logsError ? `<div class="ft-alert" role="alert">${E(state.logsError)}<button type="button" class="ft-link-button" data-action="retry">다시 시도</button></div>` : "";
    if (!logs.length)
      return warning || `<div class="ft-empty">${I("inbox")}<p>${state.logsCleared ? "현재 화면의 기록을 비웠어요." : "아직 인증 기록이 없어요."}</p></div>`;
    const shown = state.logsExpanded ? logs : logs.slice(0, 6);
    return `${warning}${shown.map((l) => `<div class="ft-log-row"><span class="ft-log-time">${E(l.time)}</span><div><div class="ft-log-top"><b>${E(booths.find(booth => booth.id === l.club_id)?.name || l.club_id || "시스템")}</b><span class="ft-log-badge ${l.ok ? "" : "fail"}">${l.ok ? "적립 완료" : "인증 실패"}</span></div><span class="ft-log-message">${E(l.message)}</span></div></div>`).join("")}${logs.length > 6 ? `<button type="button" class="ft-link-button cursor-interaction" style="width:100%;margin-top:9px" data-action="expand-logs">${state.logsExpanded ? "기록 접기" : `이전 기록 ${logs.length - 6}건 더 보기`}${I(state.logsExpanded ? "chevron-up" : "chevron-down")}</button>` : ""}`;
  }

  function boothRows(counts) {
    return booths.map((booth, i) => `
      <div class="ft-admin-booth">
        <div class="ft-admin-booth-left">
          <span class="ft-admin-booth-icon" style="background:${colors[i % 4]}">${I(booth.icon)}</span>
          <div><h3>${E(booth.name)}</h3><small>${E(booth.location)}</small></div>
        </div>
        <div class="ft-admin-booth-actions">
          <div class="ft-admin-booth-count">${counts[i] ?? "—"}명<small>적립 완료</small></div>
          <button type="button" class="ft-link-button" data-action="edit-booth" data-booth="${E(booth.id)}" aria-label="${E(booth.name)} 관리">관리</button>
        </div>
      </div>`).join("");
  }

  function dashboard() {
    const t = totals();
    const adConf = window.APP_CONFIG?.admin || {};
    const festConf = window.APP_CONFIG?.festival || {};

    const title = adConf.title || "오늘의 축제, <span class=\"ft-highlight\">한눈에.</span>";
    const desc = adConf.desc || "학생들의 방문과 도장 적립 현황을 확인해요.";
    const sticker = festConf.adminHeaderSticker || "GOOD<br>CLUB DAY!";
    const metricStamps = adConf.metricTotalStamps || "전체 도장 적립";
    const metricParts = adConf.metricParticipants || "도장 참여 학생";
    const metricFail = adConf.metricFailed || "인증 실패 기록";
    const boothTitle = adConf.boothStatusTitle || "부스별 도장 현황";
    const auditTitle = adConf.auditLogTitle || "최근 인증 기록";

    return `<div class="ft-admin-heading"><div><span class="ft-eyebrow">${E(config.eventName)} · 운영 현황</span><h1>${title}</h1><p>${E(desc)}</p><button type="button" class="ft-secondary ft-guidance-manage" data-action="manage-guidance">${I("megaphone")}안내문구 관리</button></div><span class="ft-header-sticker" aria-hidden="true">${sticker}</span></div><section class="ft-metrics" aria-label="행사 주요 지표">${[
      [t.stamps, "건", metricStamps, "stamp"],
      [booths.length, "개", "등록된 부스", "store"],
      [t.participants, "명", metricParts, "users"],
      [t.failed, "건", metricFail, "shield-alert"],
    ]
      .map(
        ([value, unit, label, icon]) =>
          `<div class="ft-metric"><div class="ft-metric-title"><span>${E(label)}</span>${I(icon)}</div><div class="ft-metric-value"><b>${value}</b><span>${unit}</span></div></div>`,
      )
      .join(
        "",
      )}</section><div class="ft-dashboard-grid"><section class="ft-admin-box"><div class="ft-section-heading"><h2>${E(boothTitle)}</h2><button type="button" class="ft-secondary" data-action="add-booth">${I("plus")}부스 추가</button></div>${boothRows(t.counts)}</section><section class="ft-admin-box"><div class="ft-section-heading"><h2>${E(auditTitle)}</h2><button type="button" class="ft-link-button cursor-interaction" data-action="clear-logs">화면 비우기</button></div>${logRows()}</section></div><p class="ft-admin-note">참여 학생은 도장을 한 번 이상 적립한 학생 수예요. 인증 실패 기록에는 중복 적립·만료 코드도 포함됩니다.</p>`;
  }

  function mobileRankRows() {
    const rows = rankData().filter(
      (p) => !state.search || p.name.includes(state.search) || p.id.includes(state.search),
    );
    return rows.length
      ? rows
          .map(
            (p) =>
              `<div class="ft-rank-row"><span>${p.rank}</span><div><b>${E(p.name)}</b><div class="ft-eyebrow">${E(p.id)} · 최근 ${p.time}</div></div><b>${p.count}개</b></div>`,
          )
          .join("")
      : '<div class="ft-empty">검색 결과가 없어요.</div>';
  }

  function adminTableRows() {
    const rows = rankData().filter(
      (p) => !state.search || p.name.includes(state.search) || p.id.includes(state.search),
    );
    return rows.length
      ? rows
          .map(
            (p) =>
              `<tr><td>${p.rank <= 3 ? `<span class="ft-table-medal ${p.rank === 2 ? "silver" : p.rank === 3 ? "bronze" : ""}">${p.rank}</span>` : p.rank}</td><td>${E(p.id)}</td><td>${E(p.name)}</td><td><b>${p.count}개</b></td><td>${E(p.time)}</td></tr>`,
          )
          .join("")
      : '<tr><td colspan="5"><div class="ft-empty">검색 결과가 없어요.</div></td></tr>';
  }

  function adminRanking() {
    const adConf = window.APP_CONFIG?.admin || {};
    const placeholder = adConf.searchPlaceholder || "학번 또는 이름으로 검색";

    return `${state.rankingLoading ? `<p class="ft-small-note" role="status">랭킹을 불러오고 있어요…</p>` : ""}${state.rankingError ? `<p class="ft-alert" role="alert">${E(state.rankingError)}</p>` : ""}<div class="ft-admin-heading"><div><span class="ft-eyebrow">${E(config.eventName)} · 참여 학생</span><h1>반짝이는 도장 <span class="ft-highlight">랭킹</span></h1><p>학생별 적립 수와 최근 적립 시각을 확인해요.</p></div></div><div class="ft-admin-fame">${podium(true)}</div><div class="ft-admin-box"><div class="ft-search-row"><label class="ft-search" for="ft-admin-search">${I("search")}<input id="ft-admin-search" value="${E(state.search)}" placeholder="${E(placeholder)}" aria-label="참여 학생 검색"></label><span class="ft-chip">총 참여 학생 ${totals().participants}명</span><button type="button" class="ft-secondary cursor-interaction" data-action="refresh">${I("rotate-cw")}새로고침</button></div><div class="ft-ranking-table-wrap"><table class="ft-ranking-table"><thead><tr><th>순위</th><th>학번</th><th>이름</th><th>도장 수</th><th>최근 적립</th></tr></thead><tbody id="ft-desktop-ranking-body">${adminTableRows()}</tbody></table></div><div class="ft-mobile-rank" id="ft-mobile-ranking-body">${mobileRankRows()}</div><p class="ft-admin-note">도장 수 내림차순, 동점이면 마지막 적립 시각이 빠른 순서예요. 상위 3명은 전체 랭킹 기준입니다.</p></div>`;
  }

  function admin() {
    const desktop = state.adminDevice === "desktop";
    const adConf = window.APP_CONFIG?.admin || {};
    const mConf = window.APP_CONFIG?.menu || {};
    const tabDashboard = adConf.tabDashboard || "운영 현황";
    const tabRanking = adConf.tabRanking || "학생 랭킹";
    const creditsLabel = mConf.credits || "크레딧";
    const copyright = window.APP_CONFIG?.festival?.copyright || "";

    return `<article class="ft-admin-app ${desktop ? "ft-admin-desktop" : ""}">${desktop ? "" : statusbar()}<header class="ft-admin-top"><div class="ft-brand"><span class="ft-brandmark">${I("sparkles")}</span><div><span class="ft-header-label">총괄 관리자</span>${E(config.eventName)}</div></div><button type="button" class="ft-secondary cursor-interaction" data-action="logout">${I("log-out")}로그아웃</button></header><div class="ft-admin-layout"><nav class="ft-sidebar" aria-label="관리자 메뉴">${desktop ? '<p class="ft-sidebar-label">운영 공간</p>' : ""}<button type="button" class="cursor-interaction" data-action="admin-tab" data-tab="dashboard" ${state.adminTab === "dashboard" ? 'aria-current="page"' : ""}>${I("layout-dashboard")}${E(tabDashboard)}</button><button type="button" class="cursor-interaction" data-action="admin-tab" data-tab="ranking" ${state.adminTab === "ranking" ? 'aria-current="page"' : ""}>${I("trophy")}${E(tabRanking)}</button><button type="button" class="cursor-interaction" data-action="credits">${I("heart-handshake")}${E(creditsLabel)}</button>${desktop ? `<div class="ft-sidebar-footer"><span>${I("sparkles")}</span><b>함께 만드는<br>반짝이는 하루.</b><p>CLUB FESTIVAL<br>운영진 전용</p></div>` : ""}</nav><main class="ft-admin-main">${state.adminTab === "ranking" ? adminRanking() : dashboard()}<p class="ft-small-note">${E(copyright)}</p></main></div>${desktop ? "" : ""}</article>`;
  }


  const service = window.StampTourService;
  let active = false, ending = false, booting = false, stops = [], refreshTimer = null;
  let epoch = 0, refreshFlight = null, refreshAgain = false, logGeneration = 0;
  const seenLogs = new Set();
  const guidanceKinds = { notice: "공지사항", prize: "경품 안내" };
  let guidance = [];

  function showGuidanceList() {
    const rows = guidance.map(item => `
      <li class="ft-guidance-admin-row">
        <div><strong>${E(item.title)}</strong><small>${E(guidanceKinds[item.kind])} · ${item.published ? "공개" : "비공개"}</small></div>
        <button type="button" class="ft-link-button" data-action="edit-guidance" data-guidance="${E(item.id)}" aria-label="${E(item.title)} 수정">수정</button>
      </li>`).join("");
    ui.showModal("안내문구 관리", `
      <button type="button" class="ft-secondary" data-action="add-guidance">${I("plus")}안내 추가</button>
      ${rows ? `<ul class="ft-guidance-admin-list">${rows}</ul>` : '<p class="ft-small-note">등록된 안내가 없습니다.</p>'}`);
  }

  async function openGuidanceList() {
    const ticket = epoch;
    ui.showModal("안내문구 관리", '<p role="status">안내문구를 불러오는 중입니다.</p>');
    const pending = root.querySelector(".ft-layer");
    try {
      const rows = await service.eventGuidance(true);
      if (!active || ticket !== epoch || !pending?.isConnected) return;
      guidance = rows;
      showGuidanceList();
    } catch (error) {
      if (active && ticket === epoch && pending?.isConnected) {
        ui.showModal("안내문구 관리", `<p role="alert">${E(error.message)}</p><button type="button" class="ft-secondary" data-action="manage-guidance">다시 시도</button>`);
      }
    }
  }

  function showGuidanceForm(item) {
    ui.showModal(item ? "안내문구 수정" : "안내문구 추가", `
      <form class="ft-form" data-form="event-guidance" data-guidance="${E(item?.id || "")}">
        <label for="ft-guidance-kind">종류
          <select id="ft-guidance-kind" name="kind">${Object.entries(guidanceKinds).map(([kind, label]) =>
            `<option value="${kind}" ${item?.kind === kind ? "selected" : ""}>${label}</option>`).join("")}</select>
        </label>
        <label for="ft-guidance-title">제목
          <input id="ft-guidance-title" name="title" maxlength="80" value="${E(item?.title || "")}" required>
        </label>
        <label for="ft-guidance-body">내용
          <textarea id="ft-guidance-body" name="body" rows="5" maxlength="2000" required>${E(item?.body || "")}</textarea>
        </label>
        <label for="ft-guidance-visibility">공개 상태
          <select id="ft-guidance-visibility" name="visibility">
            <option value="draft">비공개</option>
            <option value="published" ${item?.published ? "selected" : ""}>학생에게 공개</option>
          </select>
        </label>
        <div class="ft-error" role="alert"></div>
        <button type="submit" class="ft-primary">저장</button>
        <button type="button" class="ft-secondary" data-action="guidance-list">목록으로</button>
      </form>`);
  }

  function showBoothForm(booth) {
    const id = E(booth?.id || "");
    const icon = booth?.icon || service.defaultBoothIcon;
    ui.showModal(booth ? "부스 정보" : "부스 추가", `
      <form class="ft-form" data-form="save-booth" data-booth="${id}">
        <label for="ft-manage-booth-id">부스 ID
          <input id="ft-manage-booth-id" name="id" value="${id}" required ${booth ? "readonly" : 'pattern="[a-z][a-z0-9\x5c-]{1,39}" maxlength="40" placeholder="예: shic" autocapitalize="none"'}>
          ${booth ? "" : "<small>영문 소문자로 시작하고, 숫자와 하이픈을 포함해 2~40자로 입력해 주세요.</small>"}
        </label>
        <label for="ft-manage-booth-name">부스 이름
          <input id="ft-manage-booth-name" name="name" value="${E(booth?.name || "")}" required maxlength="80">
        </label>
        <label for="ft-manage-booth-location">위치 (선택)
          <input id="ft-manage-booth-location" name="location" value="${E(booth?.locationValue || "")}" maxlength="120">
        </label>
        <label for="ft-manage-booth-icon">부스 아이콘
          <span class="ft-booth-icon-picker">
            <span class="ft-admin-booth-icon" data-booth-icon-preview>${I(icon)}</span>
            <select id="ft-manage-booth-icon" name="icon">
              ${Object.entries(service.boothIcons).map(([value, label]) =>
                `<option value="${value}" ${value === icon ? "selected" : ""}>${label}</option>`).join("")}
            </select>
          </span>
        </label>
        <div class="ft-error" role="alert"></div>
        <button type="submit" class="ft-primary">${booth ? "변경 저장" : "부스 등록"}</button>
        ${booth ? `<button type="button" class="ft-secondary" data-action="booth-operator" data-booth="${id}">운영진 계정 관리</button>` : ""}
        ${booth ? `<button type="button" class="ft-link-button ft-admin-delete" data-action="confirm-delete-booth" data-booth="${id}">부스 삭제</button>` : ""}
      </form>`);
  }

  function confirmBoothDeletion(booth) {
    const id = E(booth.id);
    ui.showModal("부스 삭제", `
      <p><strong>${E(booth.name)}</strong> (${id})을 삭제하시겠습니까?</p>
      <p class="ft-small-note">운영진 계정이 연결되어 있거나 적립·인증 기록이 있는 부스는 삭제할 수 없습니다.</p>
      <form class="ft-form" data-form="delete-booth" data-booth="${id}">
        <div class="ft-error" role="alert"></div>
        <button type="submit" class="ft-secondary ft-admin-delete">삭제 확인</button>
        <button type="button" class="ft-secondary" data-action="edit-booth" data-booth="${id}">취소</button>
      </form>`);
  }

  function operatorForm(booth, action, label, withPassword = false) {
    return `<form class="ft-form" data-form="manage-operator" data-booth="${E(booth.id)}" data-task="${action}">
      ${withPassword ? `<label for="ft-operator-password">새 비밀번호
        <input id="ft-operator-password" name="password" type="password" autocomplete="new-password" required minlength="12" maxlength="72">
        <small>12자 이상 입력해 주세요. 부스 담당자에게 직접 전달해 주세요.</small>
      </label>` : ""}
      <div class="ft-error" role="alert"></div>
      <button type="submit" class="${withPassword ? "ft-primary" : "ft-secondary"}">${label}</button>
    </form>`;
  }

  async function showOperatorForm(booth, from) {
    const ticket = epoch;
    const operator = await service.boothOperator(booth.id);
    if (!active || ticket !== epoch || (from && !from.isConnected)) return;
    const linked = operator?.role === "L2" && operator.club_id === booth.id;
    let form;
    if (!operator) form = operatorForm(booth, "create", "계정 발급", true);
    else if (linked) {
      form = operatorForm(booth, "password", "비밀번호 변경", true)
        + operatorForm(booth, operator.is_approved ? "disable" : "enable", operator.is_approved ? "계정 비활성화" : "계정 활성화");
      if (!operator.is_approved) form += operatorForm(booth, "unlink", "부스 연결 해제");
    }
    else if (operator.role === "L2" && operator.club_id === null) form = operatorForm(booth, "link", "이 부스에 연결");
    else form = '<p class="ft-small-note">같은 ID가 다른 계정에 사용 중이에요.</p>';
    ui.showModal(`${booth.name} 운영진 계정`, `
      <p class="ft-small-note">로그인할 때 부스 목록에서 ${E(booth.name)}을 선택해 주세요.</p>
      ${linked ? `<p class="ft-small-note">계정 상태 · ${operator.is_approved ? "활성" : "비활성"}</p>` : ""}
      ${form}`);
  }

  function dispose() {
    active = false; ++epoch;
    clearTimeout(refreshTimer); refreshTimer = null;
    stops.splice(0).forEach(stop => stop());
  }
  async function terminate() {
    if (ending) return;
    ending = true; dispose();
    state.ready = false; state.error = "로그인 권한이 만료됐어요."; render();
    ui.showModal("로그인이 종료됐어요", `<p>다른 기기에서 로그인했거나 현재 권한이 만료됐어요.</p><button type="button" class="ft-primary" data-action="session-exit">다시 로그인</button>`, { dismissible: false });
    try { await service.logout(); } catch (_) {}
  }
  function mergeLogs(records) {
    for (const row of records) {
      const key = row.id != null ? String(row.id) : `${row.created_at}|${row.student_id}|${row.club_id}|${row.status}`;
      if (seenLogs.has(key)) continue;
      seenLogs.add(key);
      logs.push({ ...row, ok: row.status === "SUCCESS", time: new Date(row.created_at).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }), message: row.status === "SUCCESS" ? `${String(row.student_id).split("@")[0]} 학생 도장 적립 완료` : `${String(row.student_id).split("@")[0]} 인증 결과: ${row.status}` });
    }
    logs.sort((a,b) => Date.parse(b.created_at)-Date.parse(a.created_at) || Number(b.id)-Number(a.id));
    if (logs.length > 200) logs.splice(200); // Display limit only; database records remain unchanged.
  }
  async function loadLogs() {
    const ticket = epoch, generation = logGeneration;
    try {
      const records = await service.initialLogs();
      if (!active || ticket !== epoch || generation !== logGeneration) return;
      mergeLogs(records); state.logsError = "";
    } catch (error) { if (active && ticket === epoch && generation === logGeneration) state.logsError = error.message; }
  }
  async function refreshData() {
    if (!active) return;
    if (refreshFlight) { refreshAgain = true; return refreshFlight; }
    const ticket = epoch, wantsRanking = state.adminTab === "ranking";
    if (wantsRanking) { state.rankingLoading = true; state.rankingError = ""; render(); }
    refreshFlight = (async () => {
      const [metrics, ranking] = await Promise.allSettled([service.metrics(), wantsRanking ? service.adminRanking() : Promise.resolve(null)]);
      if (!active || ticket !== epoch) return;
      if (metrics.status === "fulfilled") { state.metrics = { ...metrics.value, counts: booths.map(booth => metrics.value.counts.get(booth.id) || 0) }; state.error = ""; }
      else { state.error = metrics.reason.message; state.metrics = { stamps: "—", participants: "—", failed: "—", counts: [] }; }
      if (wantsRanking) {
        if (ranking.status === "fulfilled") state.ranking = ranking.value;
        else { state.ranking = []; state.rankingError = ranking.reason.message; }
        state.rankingLoading = false;
      }
      render();
    })();
    try { await refreshFlight; }
    finally { refreshFlight = null; if (refreshAgain && active) { refreshAgain = false; scheduleRefresh(); } }
  }
  function scheduleRefresh() {
    if (!active || refreshTimer) return;
    refreshTimer = setTimeout(() => { refreshTimer = null; refreshData(); }, 300);
  }
  async function init() {
    if (booting || ending) return;
    booting = true; dispose();
    try {
      const current = await service.staffAccess("L3");
      if (!current) { ui.navigate("portal.html?role=admin"); return; }
      const clubs = await service.clubs();
      booths.splice(0, booths.length, ...clubs);
      active = true; state.error = "";
      stops.push(service.watchStaff(current, terminate));
      // Subscribe before the initial query and merge by log ID to avoid gaps/duplicates.
      stops.push(service.watchAdmin(scheduleRefresh, record => {
        if (!active) return;
        state.logsCleared = false; mergeLogs([record]);
        if (state.ready && state.adminTab === "dashboard") render();
        scheduleRefresh();
      }));
      await Promise.all([loadLogs(), refreshData()]);
      if (active) { state.ready = true; render(); }
    } catch (error) { if (error.code === "ACCESS_DENIED") await terminate(); else { state.error = error.message; render(); } }
    finally { booting = false; }
  }
  mount({
    view: admin, onRefresh: async () => { await Promise.all([loadLogs(), refreshData()]); if (active) render(); },
    async onLogout() {
      if (ending) return;
      ending = true;
      try { await service.logout(); dispose(); ui.navigate("portal.html?role=admin"); }
      catch (error) { ending = false; throw error; }
    },
    async onAction(action, button) {
      if (action === "retry") { if (active) { await Promise.all([loadLogs(), refreshData()]); render(); } else await init(); return; }
      if (!active) return;
      if (action === "add-booth") {
        showBoothForm();
      } else if (action === "manage-guidance") {
        await openGuidanceList();
      } else if (action === "guidance-list") {
        showGuidanceList();
      } else if (action === "add-guidance") {
        showGuidanceForm();
      } else if (action === "edit-guidance") {
        const item = guidance.find(entry => entry.id === button.dataset.guidance);
        if (item) showGuidanceForm(item);
      } else if (action === "edit-booth" || action === "booth-operator" || action === "confirm-delete-booth") {
        const booth = booths.find(item => item.id === button.dataset.booth);
        if (!booth) return;
        if (action === "edit-booth") showBoothForm(booth);
        else if (action === "confirm-delete-booth") confirmBoothDeletion(booth);
        else await showOperatorForm(booth, button);
      } else if (action === "admin-tab") {
        state.adminTab = button.dataset.tab; state.search = ""; render();
        if (state.adminTab === "ranking") await refreshData();
      } else if (action === "clear-logs") {
        ++logGeneration; logs.splice(0); state.logsCleared = true; render(); toast("현재 화면의 기록만 비웠어요.");
      } else if (action === "expand-logs") { state.logsExpanded = !state.logsExpanded; render(); }
    },
    async onSubmit(form) {
      if (!active) return;
      const ticket = epoch;
      const data = new FormData(form);
      if (form.dataset.form === "event-guidance") {
        const id = form.dataset.guidance;
        const kind = String(data.get("kind") || "");
        const title = String(data.get("title") || "").trim();
        const body = String(data.get("body") || "").trim();
        if (!Object.hasOwn(guidanceKinds, kind) || !title || !body) throw new Error("종류, 제목, 내용을 입력해 주십시오.");
        const entry = await service.saveEventGuidance(id, { kind, title, body, published: data.get("visibility") === "published" });
        if (!active || ticket !== epoch) return;
        guidance = id ? guidance.map(item => item.id === id ? entry : item) : [entry, ...guidance];
        if (form.isConnected) showGuidanceList();
        toast("안내문구를 저장했습니다.");
      } else if (form.dataset.form === "save-booth") {
        const editing = Boolean(form.dataset.booth);
        const id = form.dataset.booth || String(data.get("id") || "").trim();
        const name = String(data.get("name") || "").trim();
        const location = String(data.get("location") || "").trim() || null;
        const icon = String(data.get("icon") || service.defaultBoothIcon);
        if ((!editing && !/^[a-z][a-z0-9-]{1,39}$/.test(id)) || !name) {
          throw new Error("부스 ID와 이름을 확인해 주세요.");
        }
        const booth = await service.saveBooth({ id, name, location, icon }, editing);
        if (!active || ticket !== epoch) return;
        const index = booths.findIndex(item => item.id === id);
        if (index < 0) {
          const counts = booths.map((_, i) => state.metrics.counts[i] ?? "—");
          booths.push(booth);
          state.metrics.counts = [...counts, 0];
        } else {
          booths[index] = booth;
        }
        if (form.isConnected) ui.closeModal();
        render();
        toast(editing ? "부스 정보를 저장했어요." : "부스를 등록했어요. 관리에서 운영진 계정을 발급할 수 있어요.");
      } else if (form.dataset.form === "delete-booth") {
        await service.deleteBooth(form.dataset.booth);
        if (!active || ticket !== epoch) return;
        const index = booths.findIndex(booth => booth.id === form.dataset.booth);
        if (index >= 0) {
          booths.splice(index, 1);
          state.metrics.counts.splice(index, 1);
        }
        if (form.isConnected) ui.closeModal();
        render();
        toast("부스를 삭제했습니다.");
      } else if (form.dataset.form === "manage-operator") {
        await service.manageBoothOperator(form.dataset.booth, form.dataset.task, data.get("password") ?? undefined);
        if (!active || ticket !== epoch) return;
        if (form.isConnected) ui.closeModal();
        toast("운영진 계정에 변경을 적용했어요.");
      }
    },
  });
  window.addEventListener("pagehide", dispose, { once: true });
  window.addEventListener("pageshow", event => { if (event.persisted) location.reload(); });
  init();
  root.addEventListener("change", (event) => {
    const select = event.target;
    if (select.id !== "ft-manage-booth-icon" || !Object.hasOwn(service.boothIcons, select.value)) return;
    const preview = select.form.querySelector("[data-booth-icon-preview]");
    preview.innerHTML = I(select.value);
    ui.syncIcons();
  });
  root.addEventListener("input", (event) => {
    if (event.target.id !== "ft-admin-search") return;
    state.search = event.target.value.trim();
    panel.querySelector("#ft-mobile-ranking-body").innerHTML = mobileRankRows();
    panel.querySelector("#ft-desktop-ranking-body").innerHTML = adminTableRows();
  });
})();

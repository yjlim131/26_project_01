(function () {
  "use strict";

  var PER_PAGE = 10;
  var TOTAL = 128;
  var tbody = document.getElementById("noticeBoardBody");
  var cardsEl = document.getElementById("noticeBoardCards");
  var pagEl = document.getElementById("boardPagination");
  var totalEl = document.getElementById("boardTotalCount");

  if (!tbody || !pagEl) return;

  var PIN_TITLES = [
    "AI 취향 프로필 베타 오픈 및 이용 안내",
    "시스템 점검 안내 (4/22 새벽)",
  ];
  var EXTRA_TITLES = [
    "매장 제휴 신청 프로세스 개편",
    "개인정보 처리방침 개정 안내",
    "모바일 앱 알림 설정 개선",
    "추천 알고리즘 업데이트 (v0.9)",
    "파트너 카페 등록 가이드 배포",
    "cafelog 서비스 소개 및 베타 참여 안내",
  ];
  var DETAIL_IDS = ["post-1", "post-2", "post-3"];

  function pad2(n) {
    return String(n).length < 2 ? "0" + n : String(n);
  }

  function formatYMD(d) {
    return d.getFullYear() + "." + pad2(d.getMonth() + 1) + "." + pad2(d.getDate());
  }

  function formatViews(n) {
    return n.toLocaleString("ko-KR");
  }

  function buildPosts() {
    var list = [];
    var base = new Date(2026, 3, 28);
    var i;
    for (i = 0; i < TOTAL; i++) {
      var pinned = i < 2;
      var dt = new Date(base);
      dt.setDate(dt.getDate() - Math.floor(i * 2.15));
      var title;
      if (pinned) title = PIN_TITLES[i];
      else if (i - 2 < EXTRA_TITLES.length) title = EXTRA_TITLES[i - 2];
      else title = "서비스 공지 및 업데이트 안내 (" + (TOTAL - i) + ")";
      var views = 420 + ((i * 137) % 2400) + (i % 7) * 31;
      var href = "notice-detail.html#" + DETAIL_IDS[i % DETAIL_IDS.length];
      list.push({
        pinned: pinned,
        displayNum: pinned ? null : TOTAL - i,
        title: title,
        date: formatYMD(dt),
        views: views,
        href: href,
      });
    }
    return list;
  }

  var POSTS = buildPosts();
  var totalPages = Math.max(1, Math.ceil(TOTAL / PER_PAGE));

  function getInitialPage() {
    var m = /(?:\?|&)page=(\d+)/.exec(window.location.search);
    if (!m) return 1;
    var p = parseInt(m[1], 10);
    if (isNaN(p) || p < 1) return 1;
    return Math.min(p, totalPages);
  }

  var currentPage = getInitialPage();

  function setUrlPage(page) {
    if (!window.history || !window.history.replaceState) return;
    var name = window.location.pathname.split("/").pop() || "notice.html";
    if (name.indexOf(".html") === -1) name = "notice.html";
    window.history.replaceState(null, "", page <= 1 ? name : name + "?page=" + page);
  }

  function sliceForPage(page) {
    var start = (page - 1) * PER_PAGE;
    return POSTS.slice(start, start + PER_PAGE);
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderTable(page) {
    var rows = sliceForPage(page);
    tbody.innerHTML = rows
      .map(function (row) {
        var numCell = row.pinned
          ? '<span class="board-pin-badge">공지</span>'
          : '<span class="board-num-txt">' + row.displayNum + "</span>";
        return (
          "<tr class=\"" +
          (row.pinned ? "is-pinned" : "") +
          "\">" +
          '<td class="board-num">' +
          numCell +
          "</td>" +
          '<td class="board-subject"><a href="' +
          escapeHtml(row.href) +
          "\">" +
          escapeHtml(row.title) +
          "</a></td>" +
          '<td class="board-date">' +
          escapeHtml(row.date) +
          "</td>" +
          '<td class="board-views board-col-views">' +
          escapeHtml(formatViews(row.views)) +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    if (cardsEl) {
      cardsEl.innerHTML = rows
        .map(function (row) {
          var badge = row.pinned ? '<span class="board-pin-badge">공지</span>' : "";
          var num = row.pinned ? "" : '<span class="board-card-num">No. ' + row.displayNum + "</span>";
          return (
            '<article class="board-card-item">' +
            '<a class="board-card-item__link" href="' +
            escapeHtml(row.href) +
            '">' +
            '<div class="board-card-item__meta">' +
            badge +
            num +
            '<time class="board-card-item__date">' +
            escapeHtml(row.date) +
            "</time>" +
            "</div>" +
            '<h2 class="board-card-item__title">' +
            escapeHtml(row.title) +
            "</h2>" +
            '<span class="board-card-item__views">조회 ' +
            escapeHtml(formatViews(row.views)) +
            "</span>" +
            "</a>" +
            "</article>"
          );
        })
        .join("");
    }
  }

  function paginationItems(cur, tot) {
    if (tot <= 1) return [1];
    if (tot <= 7) {
      var a = [];
      for (var i = 1; i <= tot; i++) a.push(i);
      return a;
    }
    var out = [];
    var delta = 2;
    var left = Math.max(2, cur - delta);
    var right = Math.min(tot - 1, cur + delta);
    out.push(1);
    if (left > 2) out.push("ellipsis-left");
    for (var j = left; j <= right; j++) out.push(j);
    if (right < tot - 1) out.push("ellipsis-right");
    out.push(tot);
    return out;
  }

  function renderPagination(page) {
    var items = paginationItems(page, totalPages);
    var html = "";
    html +=
      '<button type="button" class="board-page-nav" data-dir="-1"' +
      (page <= 1 ? " disabled" : "") +
      ">이전</button>";

    items.forEach(function (it) {
      if (it === "ellipsis-left" || it === "ellipsis-right") {
        html += '<span class="board-page-ellipsis" aria-hidden="true">…</span>';
        return;
      }
      if (it === page) {
        html += '<span class="board-page-num is-current" aria-current="page">' + it + "</span>";
      } else {
        html += '<button type="button" class="board-page-num" data-page="' + it + '">' + it + "</button>";
      }
    });

    html +=
      '<button type="button" class="board-page-nav" data-dir="1"' +
      (page >= totalPages ? " disabled" : "") +
      ">다음</button>";

    pagEl.innerHTML = html;
  }

  function goToPage(p) {
    if (p < 1 || p > totalPages) return;
    currentPage = p;
    renderTable(p);
    renderPagination(p);
    setUrlPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  pagEl.addEventListener("click", function (e) {
    var t = e.target;
    if (!(t instanceof HTMLElement)) return;
    var pg = t.getAttribute("data-page");
    if (pg != null) {
      goToPage(parseInt(pg, 10));
      return;
    }
    var dir = t.getAttribute("data-dir");
    if (dir === "-1") goToPage(currentPage - 1);
    if (dir === "1") goToPage(currentPage + 1);
  });

  if (totalEl) totalEl.textContent = String(TOTAL);

  goToPage(currentPage);
})();

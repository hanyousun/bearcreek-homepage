/* =========================================================
   [보고용] 메인 비주얼 이미지 선택 패널 - 실제 사이트에는 넣지 않음
   화면 왼쪽 아래 버튼 → 썸네일 클릭으로 넣기/빼기 (누른 순서 = 나오는 순서)
   - 선택은 이 브라우저에 저장됨
   - "링크 복사" 주소로 열면 같은 선택이 그대로 보임
   HeroPicker({ id, slide, images: 후보 전체, selected: 기본 선택 })
   ========================================================= */
function HeroPicker(opt) {
  var KEY = "heroPicker:" + opt.id;

  // 파일명(확장자 제외)을 이미지 이름으로 사용
  function nameOf(src) {
    return src.split("/").pop().replace(/\.\w+$/, "");
  }
  function toImages(names) {
    var out = [];
    names.forEach(function (n) {
      opt.images.forEach(function (src) {
        if (nameOf(src) === n && out.indexOf(src) < 0) out.push(src);
      });
    });
    return out;
  }
  function fromHash() {
    var m = /[#&]img=([^&]*)/.exec(location.hash);
    return m ? toImages(decodeURIComponent(m[1]).split(",")) : [];
  }
  function fromStorage() {
    try {
      return toImages(JSON.parse(localStorage.getItem(KEY)) || []);
    } catch (e) {
      return [];
    }
  }
  function hashOf(list) {
    return "#img=" + list.map(nameOf).map(encodeURIComponent).join(",");
  }

  var css =
    ".hp{position:fixed;left:20px;bottom:20px;z-index:1000;font:14px/1.4 'Noto Sans KR',sans-serif;color:#cfd6de;text-align:left}" +
    ".hp *{box-sizing:border-box;margin:0}" +
    ".hp button{font:inherit;cursor:pointer}" +
    ".hp-open{height:44px;padding:0 18px;border:0;border-radius:22px;background:#c99262;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.35)}" +
    ".hp-panel{display:none;position:absolute;left:0;bottom:54px;width:440px;max-width:calc(100vw - 40px);max-height:calc(100vh - 100px);flex-direction:column;border-radius:8px;background:#111418;box-shadow:0 8px 24px rgba(0,0,0,.45)}" +
    ".hp.open .hp-panel{display:flex}" +
    ".hp-head{padding:14px 14px 10px}" +
    ".hp-head b{display:block;font-size:15px;color:#fff}" +
    ".hp-head span{font-size:12px}" +
    ".hp-list{display:grid;grid-auto-rows:max-content;gap:8px;padding:2px 14px;overflow-y:auto}" +
    ".hp-pc .hp-list{grid-template-columns:repeat(2,1fr)}" +
    ".hp-mo .hp-list{grid-template-columns:repeat(4,1fr)}" +
    ".hp-list button{position:relative;padding:0;border:2px solid transparent;border-radius:4px;background:#1b1f24;color:#cfd6de;overflow:hidden}" +
    ".hp-list img{display:block;width:100%;object-fit:cover;opacity:.5}" +
    ".hp-pc .hp-list img{aspect-ratio:1920/670}" +
    ".hp-mo .hp-list img{aspect-ratio:640/905}" +
    ".hp-list em{display:block;padding:3px 4px;font-size:11px;font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".hp-list i{display:none;position:absolute;left:6px;top:6px;width:24px;height:24px;border-radius:50%;background:#c99262;color:#fff;font-size:13px;font-style:normal;line-height:24px;text-align:center}" +
    ".hp-list .on{border-color:#c99262}" +
    ".hp-list .on img{opacity:1}" +
    ".hp-list .on i{display:block}" +
    ".hp-foot{display:flex;gap:6px;padding:12px 14px 14px}" +
    ".hp-foot button{flex:1;padding:8px;border:1px solid #3a424c;border-radius:4px;background:#1b1f24;color:#cfd6de}";
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var box = document.createElement("div");
  box.className = "hp hp-" + opt.id;
  box.innerHTML =
    '<div class="hp-panel">' +
    '<div class="hp-head"><b>메인 이미지 선택</b><span>누른 순서대로 나옵니다. 다시 누르면 빠집니다.</span></div>' +
    '<div class="hp-list"></div>' +
    '<div class="hp-foot"><button type="button" class="hp-reset">처음 상태로</button><button type="button" class="hp-copy">링크 복사</button></div>' +
    "</div>" +
    '<button type="button" class="hp-open" aria-expanded="false"></button>';
  document.body.appendChild(box);

  var openBtn = box.querySelector(".hp-open");
  var copyBtn = box.querySelector(".hp-copy");
  var picked = [];

  var thumbs = opt.images.map(function (src) {
    var b = document.createElement("button");
    b.type = "button";
    b.innerHTML = '<img alt="" /><i></i><em></em>';
    b.querySelector("img").src = src;
    b.querySelector("em").textContent = nameOf(src);
    b.title = nameOf(src);
    b.addEventListener("click", function () {
      var at = picked.indexOf(src);
      if (at < 0) {
        // 새로 넣은 이미지를 바로 보여줌
        apply(picked.concat(src), picked.length);
      } else if (picked.length > 1) {
        apply(
          picked.filter(function (s) {
            return s !== src;
          }),
          0
        );
      }
    });
    box.querySelector(".hp-list").appendChild(b);
    return b;
  });

  function render() {
    thumbs.forEach(function (b, i) {
      var at = picked.indexOf(opt.images[i]);
      b.classList.toggle("on", at >= 0);
      b.setAttribute("aria-pressed", at >= 0);
      b.querySelector("i").textContent = at + 1;
    });
    openBtn.textContent = "이미지 선택 (" + picked.length + ")";
  }

  function apply(list, start) {
    picked = list;
    opt.slide.set(picked, start);
    render();
    try {
      localStorage.setItem(KEY, JSON.stringify(picked.map(nameOf)));
    } catch (e) {}
    try {
      history.replaceState(null, "", hashOf(picked));
    } catch (e) {}
  }

  function toggle(open) {
    box.classList.toggle("open", open);
    openBtn.setAttribute("aria-expanded", box.classList.contains("open"));
  }
  openBtn.addEventListener("click", function () {
    toggle(!box.classList.contains("open"));
  });
  document.addEventListener("click", function (e) {
    if (!box.contains(e.target)) toggle(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") toggle(false);
  });

  box.querySelector(".hp-reset").addEventListener("click", function () {
    apply(opt.selected.slice(), 0);
  });

  copyBtn.addEventListener("click", function () {
    var url = location.href.split("#")[0] + hashOf(picked);
    function done() {
      copyBtn.textContent = "복사했습니다";
      setTimeout(function () {
        copyBtn.textContent = "링크 복사";
      }, 1500);
    }
    function manual() {
      window.prompt("아래 주소를 복사하세요", url);
    }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, manual);
    else manual();
  });

  window.addEventListener("hashchange", function () {
    var list = fromHash();
    if (list.length) apply(list, 0);
  });

  // 처음 열 때 : 링크 → 저장된 선택 → 기본 선택
  var linked = fromHash();
  var saved = fromStorage();
  if (linked.length) apply(linked, 0);
  else if (saved.length) apply(saved, 0);
  else {
    picked = opt.selected.slice();
    render();
  }
}

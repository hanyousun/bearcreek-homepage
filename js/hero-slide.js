/* =========================================================
   메인 비주얼 슬라이드 (css/hero-slide.css 와 함께 사용)
   var slide = HeroSlide(감싸는 요소, ["img/a.jpg", "img/b.jpg"]);
   slide.set([...], 시작번호)  → 이미지 목록 교체
   ========================================================= */
function HeroSlide(wrap, images) {
  var HOLD = 5000; // 한 장당 노출 시간(ms)
  var FADE = 2000; // 전환 시간(ms) - CSS transition 2s 와 맞출 것
  var items = [];
  var cur = 0;
  var timer = null;

  function zoom(item) {
    item.classList.remove("is-zoom");
    void item.offsetWidth;
    item.classList.add("is-zoom");
  }

  function failed(item) {
    var img = item.querySelector("img");
    return img.complete && !img.naturalWidth;
  }

  function next() {
    // 불러오지 못한 이미지는 건너뜀
    var n = (cur + 1) % items.length;
    while (n !== cur && failed(items[n])) n = (n + 1) % items.length;
    // 아직 불러오는 중이거나 넘어갈 이미지가 없으면 잠시 후 다시 확인
    if (n === cur || !items[n].querySelector("img").complete) {
      timer = setTimeout(next, 300);
      return;
    }
    items.forEach(function (item, i) {
      if (i !== cur && i !== n) item.classList.remove("is-prev", "is-zoom");
    });
    items[cur].classList.remove("is-active");
    items[cur].classList.add("is-prev");
    items[n].style.transition = "none";
    items[n].classList.remove("is-prev");
    zoom(items[n]);
    items[n].style.transition = "";
    items[n].classList.add("is-active");
    cur = n;
    timer = setTimeout(next, HOLD + FADE);
  }

  function set(list, start) {
    clearTimeout(timer);
    wrap.innerHTML = "";
    items = list.map(function (src) {
      var item = document.createElement("div");
      var img = document.createElement("img");
      item.className = "hs-item";
      img.alt = "";
      img.src = src;
      item.appendChild(img);
      wrap.appendChild(item);
      return item;
    });
    wrap.classList.toggle("is-single", items.length === 1);
    if (!items.length) return;
    cur = start || 0;
    items[cur].classList.add("is-active");
    if (items.length < 2) return;
    zoom(items[cur]);
    timer = setTimeout(next, HOLD + FADE);
  }

  set(images);
  return { set: set };
}

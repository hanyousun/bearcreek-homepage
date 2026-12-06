/* =========================================================
   1920px 기준 비율 스케일
   - 화면 너비 / 1920 비율로 .page 전체를 확대·축소
   - 2560, 3840 같은 큰 모니터에서도, 1440·1366 같은 작은 화면에서도
     1920 모니터에서 보는 것과 똑같은 구성으로 보입니다.
   - zoom 지원 브라우저(Chrome, Edge, Safari, Firefox 126+)는 zoom,
     미지원 브라우저는 transform: scale + 높이 보정으로 처리
   ========================================================= */
(function () {
  var BASE = 1920;
  var MIN_SCALE = 0;      // 너무 작아지는 걸 막으려면 예: 0.6
  var MAX_SCALE = 10;     // 너무 커지는 걸 막으려면 예: 1.5

  var page = document.querySelector('.page');
  if (!page) return;

  var useZoom = window.CSS && CSS.supports && CSS.supports('zoom', '1');

  function fit() {
    // clientWidth = 세로 스크롤바를 뺀 실제 보이는 너비
    var w = document.documentElement.clientWidth;
    var s = Math.min(MAX_SCALE, Math.max(MIN_SCALE, w / BASE));

    if (useZoom) {
      page.style.zoom = s;
    } else {
      page.style.transform = 'scale(' + s + ')';
      // transform은 레이아웃 크기를 안 바꾸므로 부모 높이를 직접 맞춤
      document.body.style.height = page.offsetHeight * s + 'px';
    }
  }

  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);
  fit();
})();

(function () {
  // החלף את הכתובת הזו בקישור האמיתי לקובץ config.json שלך ב-GitHub Pages
  const CONFIG_URL = "https://simchabr.github.io/timer/config.json";

  // למניעת טעינה כפולה באותו עמוד
  if (document.getElementById("floating-dual-timer-host")) return;

  function formatTime(ms) {
    if (ms < 0) ms = 0;
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));
    const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    const seconds = Math.floor((ms / 1000) % 60);
    const pad = (n) => String(n).padStart(2, "0");
    return `${days} ימים | ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  function initWidget(config) {
    if (!config || !config.active) return;

    const host = document.createElement("div");
    host.id = "floating-dual-timer-host";
    document.body.appendChild(host);

    const shadow = host.attachShadow({ mode: "open" });

    const posStyles =
      config.position === "bottom-left"
        ? "left: 16px;"
        : "right: 16px;";

    shadow.innerHTML = `
      <style>
        .widget {
          position: fixed;
          bottom: 16px;
          ${posStyles}
          z-index: 2147483647;
          background: ${config.bgColor || "#0f172a"};
          color: ${config.textColor || "#f8fafc"};
          font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          direction: rtl;
          padding: 12px 16px;
          border-radius: 12px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
          border: 1px solid rgba(255, 255, 255, 0.12);
          width: 260px;
          box-sizing: border-box;
          transition: opacity 0.2s ease, transform 0.2s ease;
        }
        .close-btn {
          position: absolute;
          top: 6px;
          left: 8px;
          background: transparent;
          border: none;
          color: ${config.textColor || "#f8fafc"};
          opacity: 0.6;
          font-size: 16px;
          cursor: pointer;
          line-height: 1;
          padding: 2px 4px;
        }
        .close-btn:hover {
          opacity: 1;
        }
        .block {
          text-align: center;
          margin-bottom: 8px;
        }
        .block:last-child {
          margin-bottom: 0;
        }
        .title {
          font-size: 11px;
          opacity: 0.85;
          margin-bottom: 2px;
          line-height: 1.3;
        }
        .time {
          font-size: 14px;
          font-weight: 700;
          color: ${config.accentColor || "#38bdf8"};
          direction: ltr;
          display: inline-block;
        }
        .divider {
          height: 1px;
          background: rgba(255, 255, 255, 0.12);
          margin: 8px 0;
        }
        @media (max-width: 480px) {
          .widget {
            width: calc(100% - 24px);
            right: 12px;
            left: 12px;
            bottom: 12px;
            padding: 10px 12px;
          }
        }
      </style>
      <div class="widget" id="timer-box">
        <button class="close-btn" id="close-btn" title="סגור חלונית">×</button>
        <div class="block">
          <div class="title">${config.titleUp}</div>
          <div class="time" id="count-up">טוען...</div>
        </div>
        <div class="divider"></div>
        <div class="block">
          <div class="title">${config.titleDown}</div>
          <div class="time" id="count-down">טוען...</div>
        </div>
      </div>
    `;

    const closeBtn = shadow.getElementById("close-btn");
    const box = shadow.getElementById("timer-box");
    closeBtn.addEventListener("click", () => {
      box.style.display = "none";
    });

    const startMs = new Date(config.startDate).getTime();
    const endMs = new Date(config.endDate).getTime();
    const countUpEl = shadow.getElementById("count-up");
    const countDownEl = shadow.getElementById("count-down");

    function update() {
      const now = Date.now();
      countUpEl.textContent = formatTime(now - startMs);

      const remaining = endMs - now;
      if (remaining <= 0) {
        countDownEl.textContent = "המועד הגיע";
      } else {
        countDownEl.textContent = formatTime(remaining);
      }
    }

    update();
    setInterval(update, 1000);
  }

  // משיכת ההגדרות (עם מניעת Cache אגרסיבי כדי שעדכונים יתפסו מהר)
  fetch(`${CONFIG_URL}?v=${Math.floor(Date.now() / 60000)}`)
    .then((res) => res.json())
    .then((config) => initWidget(config))
    .catch((err) => console.error("Timer widget failed to load config:", err));
})();

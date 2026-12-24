const slidesData = window.SLIDES_DATA || [];
const totalSlides = slidesData.length;
let currentIndex = 0;
let prevPartsMap = new Map();
let autoPlayTimer = null;

// Map each uploaded MP4 video to the slide whose title matches its name
const VIDEO_MAP = {
  6: { src: "videos/mot-ngay-bat-dau-tu-lua-chon-nho.mp4", x: 91, y: 270, w: 1007, h: 585, label: "Một ngày bắt đầu từ lựa chọn nhỏ" },
  7: { src: "videos/khi-ke-hoach-gap-tro-ngai.mp4", x: 776, y: 202, w: 1099, h: 608, label: "Khi kế hoạch gặp trở ngại" },
  8: { src: "videos/nhin-lai-hanh-trinh-tien-bo.mp4", x: 273, y: 225, w: 1350, h: 500, label: "Nhìn lại hành trình tiến bộ" },
  15: { src: "videos/ke-hoach-thanh-hanh-dong.mp4", x: 840, y: 455, w: 980, h: 551, label: "Kế hoạch thành hành động" },
};

const slideFrame = document.getElementById("slideFrame");
const canvaStage = document.getElementById("canvaStage");
const partsLayer = document.getElementById("partsLayer");

const morphOrb = document.getElementById("morphOrb");
const morphRing = document.getElementById("morphRing");
const morphStar = document.getElementById("morphStar");
const morphPill = document.getElementById("morphPill");
const slideCounter = document.getElementById("slideCounter");
const progressFill = document.getElementById("progressFill");
const overviewModal = document.getElementById("overviewModal");
const overviewGrid = document.getElementById("overviewGrid");
const ideasPanel = document.getElementById("ideasPanel");
const ideasBadge = document.getElementById("ideasBadge");
const ideasList = document.getElementById("ideasList");
const ideasInteractive = document.getElementById("ideasInteractive");
const ideasBtn = document.getElementById("ideasBtn");

const extraIdeas = [
  { points: ["Mở đầu bằng câu hỏi: 'Ai từng lập kế hoạch đầu năm nhưng bỏ dở sau 2 tuần?'", "Nhấn mạnh công thức 3 bước: Mục tiêu rõ → Việc nhỏ → Kiên trì."] },
  { points: ["Giới thiệu lộ trình 4 chặng như bản đồ leo núi: đi từng bước chắc chắn.", "4 từ khóa dễ nhớ: Chọn → Chia → Lập lịch → Điều chỉnh."] },
  { points: ["Áp dụng quy tắc SMART: Cụ thể, Đo được, Vừa sức, Thực tế và Có thời hạn.", "Ví dụ: 'học 20 từ mỗi tuần trong 2 tháng' thay vì nói chung chung."] },
  { points: ["Quy tắc 2 phút: Việc nhỏ đến mức không thể viện cớ trì hoãn.", "Chia nhỏ giúp não bộ giảm áp lực và dễ hoàn thành mỗi ngày."] },
  { points: ["Gắn việc mới vào thói quen cũ (Habit Stacking), ví dụ học ngay sau bữa tối.", "Chừa 15–20% thời gian đệm để nghỉ ngơi, tránh quá tải."] },
  { points: ["15 phút tập trung mỗi ngày = hơn 90 giờ rèn luyện sau một năm!", "Đừng đợi có cảm hứng mới làm — hãy bắt đầu 5 phút trước."] },
  { points: ["Quy tắc 'Không bỏ lỡ 2 ngày liên tiếp': lỡ 1 hôm không sao, hôm sau quay lại ngay.", "Xem trở ngại là dữ liệu để chỉnh kế hoạch, không phải lý do bỏ cuộc."] },
  { points: ["Tiến bộ 1% mỗi ngày giúp bạn mạnh hơn gấp nhiều lần sau vài tháng.", "Tự thưởng nhỏ sau mỗi tuần hoàn thành để duy trì động lực."] },
  { points: ["Chỉ chọn 1–2 ưu tiên quan trọng nhất thay vì ôm đồm quá nhiều.", "Việc nhỏ đều đặn luôn thắng nỗ lực bộc phát rồi bỏ dở."] },
  { points: ["Dùng bảng theo dõi (Habit Tracker) hoặc đánh dấu X trên lịch.", "Chuỗi ngày hoàn thành liên tiếp tạo động lực không muốn làm đứt quãng."] },
  { points: ["Dành 10 phút tối Chủ nhật mỗi tuần để tự hỏi 3 câu trên slide.", "Nếu tuần bận, giảm mục tiêu xuống một nửa thay vì bỏ hẳn."] },
  { points: ["Tìm một 'bạn đồng hành' để cùng nhắc nhở mỗi ngày.", "Chia sẻ mục tiêu với thầy cô hoặc bố mẹ giúp tăng cam kết gấp đôi."] },
  { points: ["Một kế hoạch hoàn hảo trên giấy không bằng một hành động nhỏ hôm nay.", "4 trụ cột: Rõ ràng • Nhỏ bé • Đều đặn • Linh hoạt."] },
  { points: ["Mời cả lớp chọn nhanh 1 việc nhỏ sẽ làm ngay tối nay:"], habitInput: true },
  { points: ["Cảm ơn thầy cô và các bạn đã lắng nghe! Chúc mọi người bắt đầu thật rực rỡ."], confettiBtn: true }
];

const morphStates = [
  { orb: "translate(74vw, 6vh) scale(1.1) rotate(0deg)", r: "42% 58% 63% 37% / 41% 44% 56% 59%", ring: "translate(4vw, 68vh) scale(1) rotate(0deg)", star: "translate(86vw, 18vh) rotate(0deg) scale(1)", pill: "translate(6vw, 10vh) rotate(-12deg)" },
  { orb: "translate(76vw, 64vh) scale(0.9) rotate(45deg)", r: "60% 40% 35% 65% / 55% 45% 55% 45%", ring: "translate(8vw, 8vh) scale(1.15) rotate(30deg)", star: "translate(80vw, 12vh) rotate(45deg) scale(1.15)", pill: "translate(68vw, 84vh) rotate(8deg)" },
  { orb: "translate(4vw, 66vh) scale(1.05) rotate(90deg)", r: "35% 65% 52% 48% / 60% 35% 65% 40%", ring: "translate(76vw, 10vh) scale(0.85) rotate(65deg)", star: "translate(10vw, 14vh) rotate(90deg) scale(0.95)", pill: "translate(72vw, 12vh) rotate(14deg)" },
  { orb: "translate(5vw, 8vh) scale(0.95) rotate(135deg)", r: "50% 50% 38% 62% / 42% 62% 38% 58%", ring: "translate(75vw, 65vh) scale(1.2) rotate(100deg)", star: "translate(85vw, 72vh) rotate(135deg) scale(1.1)", pill: "translate(12vw, 82vh) rotate(-8deg)" },
  { orb: "translate(75vw, 8vh) scale(1.15) rotate(180deg)", r: "65% 35% 45% 55% / 38% 52% 48% 62%", ring: "translate(6vw, 68vh) scale(0.9) rotate(140deg)", star: "translate(82vw, 24vh) rotate(180deg) scale(1)", pill: "translate(40vw, 6vh) rotate(4deg)" },
  { orb: "translate(74vw, 66vh) scale(1.0) rotate(225deg)", r: "45% 55% 60% 40% / 55% 40% 60% 45%", ring: "translate(8vw, 10vh) scale(1.1) rotate(180deg)", star: "translate(12vw, 22vh) rotate(225deg) scale(1.2)", pill: "translate(70vw, 82vh) rotate(-14deg)" },
  { orb: "translate(4vw, 65vh) scale(1.1) rotate(270deg)", r: "38% 62% 48% 52% / 48% 60% 40% 52%", ring: "translate(76vw, 10vh) scale(0.95) rotate(215deg)", star: "translate(84vw, 20vh) rotate(270deg) scale(0.95)", pill: "translate(8vw, 12vh) rotate(10deg)" },
  { orb: "translate(6vw, 10vh) scale(0.92) rotate(315deg)", r: "58% 42% 62% 38% / 44% 56% 44% 56%", ring: "translate(74vw, 66vh) scale(1.18) rotate(250deg)", star: "translate(80vw, 76vh) rotate(315deg) scale(1.15)", pill: "translate(70vw, 14vh) rotate(-6deg)" },
  { orb: "translate(74vw, 8vh) scale(1.08) rotate(360deg)", r: "44% 56% 38% 62% / 58% 42% 58% 42%", ring: "translate(6vw, 66vh) scale(0.95) rotate(290deg)", star: "translate(10vw, 76vh) rotate(360deg) scale(1.05)", pill: "translate(12vw, 84vh) rotate(12deg)" },
  { orb: "translate(75vw, 64vh) scale(1.02) rotate(405deg)", r: "52% 48% 64% 36% / 40% 58% 42% 60%", ring: "translate(8vw, 8vh) scale(1.12) rotate(330deg)", star: "translate(16vw, 12vh) rotate(405deg) scale(1.2)", pill: "translate(72vw, 10vh) rotate(-10deg)" },
  { orb: "translate(5vw, 66vh) scale(1.12) rotate(450deg)", r: "40% 60% 50% 50% / 62% 38% 62% 38%", ring: "translate(76vw, 10vh) scale(0.9) rotate(370deg)", star: "translate(84vw, 18vh) rotate(450deg) scale(1)", pill: "translate(68vw, 84vh) rotate(6deg)" },
  { orb: "translate(6vw, 8vh) scale(0.96) rotate(495deg)", r: "62% 38% 44% 56% / 46% 54% 46% 54%", ring: "translate(74vw, 66vh) scale(1.15) rotate(410deg)", star: "translate(82vw, 76vh) rotate(495deg) scale(1.1)", pill: "translate(10vw, 82vh) rotate(-12deg)" },
  { orb: "translate(74vw, 10vh) scale(1.1) rotate(540deg)", r: "46% 54% 62% 38% / 52% 48% 52% 48%", ring: "translate(6vw, 68vh) scale(0.92) rotate(450deg)", star: "translate(10vw, 78vh) rotate(540deg) scale(1.05)", pill: "translate(72vw, 82vh) rotate(10deg)" },
  { orb: "translate(74vw, 64vh) scale(1.05) rotate(585deg)", r: "56% 44% 38% 62% / 42% 58% 42% 58%", ring: "translate(8vw, 10vh) scale(1.14) rotate(490deg)", star: "translate(16vw, 14vh) rotate(585deg) scale(1.2)", pill: "translate(70vw, 10vh) rotate(-8deg)" },
  { orb: "translate(38vw, 6vh) scale(1.22) rotate(630deg)", r: "50% 50% 50% 50% / 50% 50% 50% 50%", ring: "translate(76vw, 12vh) scale(1.05) rotate(540deg)", star: "translate(48vw, 10vh) rotate(630deg) scale(1.3)", pill: "translate(42vw, 84vh) rotate(0deg)" },
];

// Cache loaded slide images and transparent cutouts
const imageCache = new Map();
const spriteCache = new Map();

function loadSlideImage(src) {
  if (imageCache.has(src)) return imageCache.get(src);
  const p = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  imageCache.set(src, p);
  return p;
}

// Flood-fill cream/white background removal + erase baked-in text inside overlapping text boxes
function extractTransparentSprite(img, part, slideImgSrc, textBoxes) {
  const key = `${slideImgSrc}:${part.id}:v3`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const w = Math.max(1, Math.round(part.w));
  const h = Math.max(1, Math.round(part.h));
  const sx = Math.max(0, Math.round(part.x));
  const sy = Math.max(0, Math.round(part.y));

  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const cctx = c.getContext("2d", { willReadFrequently: true });
  cctx.drawImage(img, sx, sy, w, h, 0, 0, w, h);

  const imgData = cctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // 1. Erase baked-in text (including anti-aliased halo) inside any overlapping text box
  for (const tb of textBoxes) {
    const ox1 = Math.max(0, Math.floor(tb.x - sx - 6));
    const oy1 = Math.max(0, Math.floor(tb.y - sy - 6));
    const ox2 = Math.min(w, Math.ceil(tb.x + tb.w - sx + 6));
    const oy2 = Math.min(h, Math.ceil(tb.y + tb.h - sy + 6));
    if (ox1 >= ox2 || oy1 >= oy2) continue;

    // Sample the dominant non-dark color from the center band of the overlap box
    let sumR = 0, sumG = 0, sumB = 0, cnt = 0;
    const cy1 = Math.floor(oy1 + (oy2 - oy1) * 0.2);
    const cy2 = Math.ceil(oy1 + (oy2 - oy1) * 0.8);
    const cx1 = Math.floor(ox1 + (ox2 - ox1) * 0.2);
    const cx2 = Math.ceil(ox1 + (ox2 - ox1) * 0.8);
    for (let y = cy1; y < cy2; y += 2) {
      for (let x = cx1; x < cx2; x += 2) {
        const o = (y * w + x) * 4;
        if (d[o] > 165 || d[o + 1] > 155 || d[o + 2] > 145) {
          sumR += d[o]; sumG += d[o + 1]; sumB += d[o + 2]; cnt++;
        }
      }
    }
    const fillR = cnt ? Math.round(sumR / cnt) : 250;
    const fillG = cnt ? Math.round(sumG / cnt) : 246;
    const fillB = cnt ? Math.round(sumB / cnt) : 236;

    // Mark dark text + 2px anti-alias halo
    const mask = new Uint8Array(w * h);
    for (let y = oy1; y < oy2; y++) {
      for (let x = ox1; x < ox2; x++) {
        const o = (y * w + x) * 4;
        if (d[o] < 165 && d[o + 1] < 150 && d[o + 2] < 140) {
          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              const nx = x + dx, ny = y + dy;
              if (nx >= ox1 && nx < ox2 && ny >= oy1 && ny < oy2) {
                mask[ny * w + nx] = 1;
              }
            }
          }
        }
      }
    }
    for (let y = oy1; y < oy2; y++) {
      for (let x = ox1; x < ox2; x++) {
        if (mask[y * w + x]) {
          const o = (y * w + x) * 4;
          d[o] = fillR; d[o + 1] = fillG; d[o + 2] = fillB;
        }
      }
    }
  }

  // 2. Flood-fill light cream/off-white outer background to transparent
  const r0 = d[0], g0 = d[1], b0 = d[2];
  const isLightBg = r0 > 220 && g0 > 210 && b0 > 190;

  if (isLightBg) {
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0, tail = 0;

    const pushIfBg = (px, py) => {
      const idx = py * w + px;
      if (visited[idx]) return;
      const o = idx * 4;
      const r = d[o], g = d[o + 1], b = d[o + 2];
      if (r > 218 && g > 208 && b > 186 && Math.abs(r - r0) + Math.abs(g - g0) + Math.abs(b - b0) < 55) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) { pushIfBg(x, 0); pushIfBg(x, h - 1); }
    for (let y = 0; y < h; y++) { pushIfBg(0, y); pushIfBg(w - 1, y); }

    while (head < tail) {
      const cur = queue[head++];
      d[cur * 4 + 3] = 0;
      const cx = cur % w;
      const cy = (cur - cx) / w;
      if (cx > 0) pushIfBg(cx - 1, cy);
      if (cx < w - 1) pushIfBg(cx + 1, cy);
      if (cy > 0) pushIfBg(cx, cy - 1);
      if (cy < h - 1) pushIfBg(cx, cy + 1);
    }
  }

  cctx.putImageData(imgData, 0, 0);
  const url = c.toDataURL("image/png");
  spriteCache.set(key, url);
  return url;
}

function scaleStage() {
  const rect = slideFrame.getBoundingClientRect();
  const scale = rect.width / 1920;
  canvaStage.style.transform = `scale(${scale})`;
}
window.addEventListener("resize", scaleStage);
scaleStage();

function updateAmbientMorph(index) {
  const s = morphStates[index % morphStates.length];
  morphOrb.style.transform = s.orb;
  morphOrb.style.borderRadius = s.r;
  morphRing.style.transform = s.ring;
  morphStar.style.transform = s.star;
  morphPill.style.transform = s.pill;
}

async function renderSlide(index, isInitial = false) {
  const slide = slidesData[index];
  if (!slide) return;

  canvaStage.classList.toggle("has-frame", Boolean(slide.hasFrame));

  // Pause any currently playing video before switching slides
  partsLayer.querySelectorAll("video").forEach((v) => v.pause());

  const img = await loadSlideImage(slide.img);
  const textBoxes = slide.parts.filter((pt) => pt.type === "text");
  const nextPartsMap = new Map();
  partsLayer.innerHTML = "";
  const elementsToAnimate = [];

  slide.parts.forEach((p, idx) => {
    const el = document.createElement("div");
    el.style.left = `${p.x}px`;
    el.style.top = `${p.y}px`;
    el.style.width = `${p.w}px`;
    el.style.height = `${p.h}px`;
    el.style.zIndex = p.z;

    if (p.type === "text") {
      el.className = "el-part el-text" + (p.listMarker === "bulleted" ? " is-bullet" : "");
      el.textContent = p.text;
      el.style.fontSize = `${Math.round(p.fontSize * 0.88)}px`;
      el.style.fontWeight = p.fontWeight === "ultrabold" ? "900" : p.fontWeight === "heavy" ? "800" : p.fontWeight === "bold" ? "800" : "700";
      el.style.fontStyle = p.fontStyle || "normal";
      el.style.color = p.color || "#44332d";
      el.style.lineHeight = p.lineHeight || 1.2;
      el.style.textAlign = p.textAlign === "center" ? "center" : p.textAlign === "end" ? "right" : "left";
      el.style.justifyContent = p.textAlign === "center" ? "center" : p.textAlign === "end" ? "flex-end" : "flex-start";
    } else {
      el.className = "el-part el-rect";
      if (img) {
        const spriteUrl = extractTransparentSprite(img, p, slide.img, textBoxes);
        el.style.backgroundImage = `url('${spriteUrl}')`;
      }
    }

    if (p.morphId) {
      el.dataset.morphId = p.morphId;
      nextPartsMap.set(p.morphId, p);
    }

    const prev = p.morphId ? prevPartsMap.get(p.morphId) : null;

    if (!isInitial && prev) {
      const dx = prev.x - p.x;
      const dy = prev.y - p.y;
      const sx = prev.w / Math.max(1, p.w);
      const sy = prev.h / Math.max(1, p.h);
      const drot = prev.rot || 0;

      el.style.transition = "none";
      el.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy}) rotate(${drot}deg)`;
      el.style.opacity = "0.85";

      elementsToAnimate.push({
        el,
        delay: 0,
        finalTransform: `translate(0px, 0px) scale(1, 1) rotate(${p.rot}deg)`,
        finalOpacity: p.op ?? 1,
      });
    } else if (!isInitial) {
      const dirY = p.type === "text" ? 28 : p.role === "hero" ? 54 : 36;
      const dirX = p.type === "text" ? 0 : p.x < 960 ? -36 : 36;
      const initScale = p.type === "text" ? 0.94 : p.role === "hero" ? 0.84 : 0.9;
      const delay = Math.min(idx * 104, 1440);

      el.style.transition = "none";
      el.style.transform = `translate(${dirX}px, ${dirY}px) scale(${initScale}) rotate(${p.rot}deg)`;
      el.style.opacity = "0";

      elementsToAnimate.push({
        el,
        delay,
        finalTransform: `translate(0px, 0px) scale(1) rotate(${p.rot}deg)`,
        finalOpacity: p.op ?? 1,
      });
    } else {
      el.style.transform = `rotate(${p.rot}deg)`;
      el.style.opacity = String(p.op ?? 1);
    }

    partsLayer.appendChild(el);
  });

  // Add embedded HTML5 video player if this slide matches one of the 4 videos
  const videoCfg = VIDEO_MAP[slide.page];
  if (videoCfg) {
    const vWrap = document.createElement("div");
    vWrap.className = "el-part el-video-wrap";
    vWrap.style.left = `${videoCfg.x}px`;
    vWrap.style.top = `${videoCfg.y}px`;
    vWrap.style.width = `${videoCfg.w}px`;
    vWrap.style.height = `${videoCfg.h}px`;
    vWrap.innerHTML = `<video src="${videoCfg.src}" controls autoplay ${isInitial ? "muted" : ""} playsinline loop preload="auto" title="${videoCfg.label}"></video>`;
    const videoEl = vWrap.querySelector("video");
    videoEl.currentTime = 0;

    // Auto-play on slide entry; if browser blocks unmuted autoplay, fall back to muted autoplay
    requestAnimationFrame(() => {
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          videoEl.muted = true;
          videoEl.play().catch(() => {});
        });
      }
    });

    if (!isInitial) {
      vWrap.style.transition = "none";
      vWrap.style.transform = "translateY(40px) scale(0.9)";
      vWrap.style.opacity = "0";
      elementsToAnimate.push({
        el: vWrap,
        delay: 320,
        finalTransform: "translate(0px, 0px) scale(1)",
        finalOpacity: 1,
      });
    }
    partsLayer.appendChild(vWrap);
  }

  if (elementsToAnimate.length > 0) {
    void partsLayer.offsetWidth;
    requestAnimationFrame(() => {
      for (const item of elementsToAnimate) {
        item.el.style.transition = `transform 3.4s cubic-bezier(0.22, 1, 0.36, 1) ${item.delay}ms, opacity 2.4s ease ${item.delay}ms, filter 0.6s ease`;
        item.el.style.transform = item.finalTransform;
        item.el.style.opacity = String(item.finalOpacity);
      }
    });
  }

  prevPartsMap = nextPartsMap;
}

function updateIdeas(index) {
  const info = extraIdeas[index];
  ideasBadge.textContent = `💡 Ý mở rộng • Slide ${index + 1}`;
  ideasList.innerHTML = info.points.map((p) => `<li>${p}</li>`).join("");
  ideasInteractive.innerHTML = "";

  if (info.habitInput) {
    ideasInteractive.innerHTML = `
      <input class="habit-input-mini" id="miniHabit" placeholder="Nhập 1 việc nhỏ hôm nay..." />
      <button class="mini-cta" id="miniHabitBtn">Chốt ✨</button>
    `;
    document.getElementById("miniHabitBtn").addEventListener("click", () => {
      const val = document.getElementById("miniHabit").value.trim() || "Đọc sách 15 phút";
      ideasList.innerHTML = `<li>🔥 Mục tiêu đã chốt: <strong>${val}</strong></li>`;
      launchConfetti(70);
    });
  } else if (info.confettiBtn) {
    ideasInteractive.innerHTML = `<button class="mini-cta" id="miniConfetti">🎊 Bắn pháo hoa chúc mừng</button>`;
    document.getElementById("miniConfetti").addEventListener("click", () => launchConfetti(120));
  }
}

function goToSlide(index, isInitial = false) {
  currentIndex = Math.max(0, Math.min(totalSlides - 1, index));
  renderSlide(currentIndex, isInitial);
  slideCounter.textContent = `${currentIndex + 1} / ${totalSlides}`;
  progressFill.style.width = `${((currentIndex + 1) / totalSlides) * 100}%`;
  updateAmbientMorph(currentIndex);
  updateIdeas(currentIndex);
  renderOverviewActive();

  if (currentIndex === totalSlides - 1 && !isInitial) launchConfetti(90);
}

function nextSlide() { goToSlide(currentIndex + 1 < totalSlides ? currentIndex + 1 : 0); }
function prevSlide() { goToSlide(currentIndex - 1 >= 0 ? currentIndex - 1 : totalSlides - 1); }

document.getElementById("nextBtn").addEventListener("click", nextSlide);
document.getElementById("prevBtn").addEventListener("click", prevSlide);

function toggleIdeas() {
  ideasPanel.classList.toggle("open");
  ideasBtn.classList.toggle("active", ideasPanel.classList.contains("open"));
}
ideasBtn.addEventListener("click", toggleIdeas);
document.getElementById("closeIdeasBtn").addEventListener("click", toggleIdeas);

const themes = ["default", "ocean", "sunrise"];
let themeIdx = 0;
document.getElementById("themeBtn").addEventListener("click", () => {
  themeIdx = (themeIdx + 1) % themes.length;
  document.body.setAttribute("data-theme", themes[themeIdx]);
});

const laserDot = document.getElementById("laserDot");
const laserBtn = document.getElementById("laserBtn");
function toggleLaser() {
  document.body.classList.toggle("laser-on");
  laserBtn.classList.toggle("active", document.body.classList.contains("laser-on"));
}
laserBtn.addEventListener("click", toggleLaser);
document.addEventListener("mousemove", (e) => {
  if (document.body.classList.contains("laser-on")) {
    laserDot.style.left = `${e.clientX}px`;
    laserDot.style.top = `${e.clientY}px`;
  }
});

document.addEventListener("keydown", (e) => {
  if (document.activeElement && document.activeElement.tagName === "INPUT") return;
  if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); nextSlide(); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); prevSlide(); }
  else if (e.key.toLowerCase() === "m") toggleIdeas();
  else if (e.key.toLowerCase() === "l") toggleLaser();
  else if (e.key.toLowerCase() === "g") overviewModal.classList.toggle("open");
  else if (e.key === "Escape") overviewModal.classList.remove("open");
  else if (e.key.toLowerCase() === "f") toggleFullscreen();
});

const autoBtn = document.getElementById("autoBtn");
autoBtn.addEventListener("click", () => {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer);
    autoPlayTimer = null;
    autoBtn.classList.remove("active");
    autoBtn.textContent = "▶ Tự chạy";
  } else {
    autoBtn.classList.add("active");
    autoBtn.textContent = "⏸ Dừng";
    autoPlayTimer = setInterval(nextSlide, 5500);
  }
});

function toggleFullscreen() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  else document.exitFullscreen().catch(() => {});
}
document.getElementById("fsBtn").addEventListener("click", toggleFullscreen);

document.getElementById("gridBtn").addEventListener("click", () => overviewModal.classList.add("open"));
document.getElementById("closeOverviewBtn").addEventListener("click", () => overviewModal.classList.remove("open"));

function buildOverview() {
  overviewGrid.innerHTML = "";
  slidesData.forEach((s, idx) => {
    const item = document.createElement("div");
    item.className = "overview-item" + (idx === currentIndex ? " current" : "");
    item.innerHTML = `<img src="${s.img}" alt="Slide ${s.page}" /><div class="overview-cap">${s.page}. ${s.title}</div>`;
    item.addEventListener("click", () => {
      goToSlide(idx);
      overviewModal.classList.remove("open");
    });
    overviewGrid.appendChild(item);
  });
}

function renderOverviewActive() {
  Array.from(overviewGrid.children).forEach((el, idx) => {
    el.classList.toggle("current", idx === currentIndex);
  });
}

const canvas = document.getElementById("confetti-canvas");
const ctx = canvas.getContext("2d");
let particles = [];
let animFrame = null;

function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function launchConfetti(count = 90) {
  const colors = ["#ffbe0b", "#ff006e", "#00f5d4", "#3a86ff", "#fb5607", "#ffffff"];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.55,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 14 - 4,
      size: 6 + Math.random() * 7,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 12,
      alpha: 1,
    });
  }
  if (!animFrame) tickConfetti();
}

function tickConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter((p) => p.alpha > 0.02 && p.y < canvas.height + 30);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.32;
    p.rot += p.vRot;
    p.alpha *= 0.985;
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rot * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
    ctx.restore();
  }
  if (particles.length > 0) animFrame = requestAnimationFrame(tickConfetti);
  else animFrame = null;
}

buildOverview();
goToSlide(0, true);

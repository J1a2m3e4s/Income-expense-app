const sliderTrack = document.getElementById("sliderTrack");
const sliderShell = document.querySelector(".slider-shell");
const items = [...sliderTrack.querySelectorAll(".wat")];
const dotsWrap = document.getElementById("dots");
const colSelect = document.getElementById("colSelect");
const autoPlayChk = document.getElementById("autoPlayChk");

let currentSlide = 0;
let autoPlayTimer = null;
const autoPlayDelay = 3000; // 3000ms

let progressStartTime = null;
let progressReqId = null;

function getCols() {
  return parseInt(
    getComputedStyle(document.documentElement).getPropertyValue("--cols")
  );
}

function getTotalSlides() {
  return Math.ceil(items.length / getCols());
}

function buildDots() {
  dotsWrap.innerHTML = "";
  const totalSlides = getTotalSlides();
  for (let i = 0; i < totalSlides; i++) {
    const d = document.createElement("span");
    d.className = "dot" + (i === currentSlide ? " active" : "");

    // inner progress bar
    const bar = document.createElement("div");
    bar.className = "dot-progress";
    d.appendChild(bar);

    d.addEventListener("click", () => {
      goToSlide(i);
      resetProgress();
      if (autoPlayChk.checked) startProgress();
    });

    dotsWrap.appendChild(d);
  }
}

function goToSlide(n) {
  const totalSlides = getTotalSlides();
  currentSlide = (n + totalSlides) % totalSlides;

  const cols = getCols();
  const startIndex = currentSlide * cols;

  if (items[startIndex]) {
    const target = items[startIndex];
    const offset = target.offsetLeft;
    sliderTrack.style.transform = `translateX(${-offset}px)`;
  } else {
    sliderTrack.style.transform = `translateX(0px)`;
  }

  updateDotsVisual();
}

function updateDotsVisual() {
  const dots = [...dotsWrap.children];
  dots.forEach((dot, i) => {
    if (i === currentSlide) {
      dot.classList.add("active");
    } else {
      dot.classList.remove("active");
      const bar = dot.querySelector(".dot-progress");
      if (bar) bar.style.width = "0%";
    }
  });
}

// -------- Progress Bar Logic --------
function resetProgress() {
  progressStartTime = null;
  if (progressReqId) cancelAnimationFrame(progressReqId);
  // reset current dot bar to 0%
  const curDot = dotsWrap.children[currentSlide];
  if (curDot) {
    const bar = curDot.querySelector(".dot-progress");
    if (bar) bar.style.width = "0%";
  }
}

function startProgress() {
  resetProgress();
  progressReqId = requestAnimationFrame(stepProgress);
}

function stepProgress(timestamp) {
  if (!progressStartTime) progressStartTime = timestamp;
  const elapsed = timestamp - progressStartTime;
  const pct = Math.min(elapsed / autoPlayDelay, 1);

  const curDot = dotsWrap.children[currentSlide];
  if (curDot) {
    const bar = curDot.querySelector(".dot-progress");
    if (bar) {
      bar.style.width = (pct * 100).toFixed(1) + "%";
    }
  }

  if (pct >= 1) {
    // go to next slide
    goToSlide(currentSlide + 1);
    // restart progress if autoplay still on
    if (autoPlayChk.checked) {
      progressStartTime = null;
      progressReqId = requestAnimationFrame(stepProgress);
    }
  } else {
    progressReqId = requestAnimationFrame(stepProgress);
  }
}

// -------- Events --------

// change columns
colSelect.addEventListener("change", (e) => {
  const v = parseInt(e.target.value);
  document.documentElement.style.setProperty("--cols", v);
  currentSlide = 0;

  setTimeout(() => {
    buildDots();
    goToSlide(0);
    // restart progress
    if (autoPlayChk.checked) 
        startProgress();
    else 
        resetProgress();
  }, 80);
});

// autoplay toggle
autoPlayChk.addEventListener("change", (e) => {
  if (e.target.checked) {
    dotsWrap.classList.remove("no-autoplay");
    startProgress();
  } else {
    dotsWrap.classList.add("no-autoplay");
    resetProgress();
  }
});

// re-align on resize
window.addEventListener("resize", () => {
  setTimeout(() => {
    goToSlide(currentSlide);
  }, 50);
});

// init
buildDots();
goToSlide(0);
if (autoPlayChk.checked) 
    startProgress();

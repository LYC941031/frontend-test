const slogans = [
  "今天，有人陪你去吃火锅吗？",
  "周末爬山缺个搭子？",
  "和同好穿汉服游古城，社死也变社牛！",
  "从“你好”到“下次再约”，只需要一场活动。"
];

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function startTypewriter() {
  const target = document.getElementById("typed-slogan");

  if (!target) return;

  if (prefersReducedMotion) {
    target.textContent = slogans[0];
    return;
  }

  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const tick = () => {
    const current = slogans[phraseIndex];

    if (!deleting) {
      charIndex += 1;
      target.textContent = current.slice(0, charIndex);

      if (charIndex === current.length) {
        deleting = true;
        window.setTimeout(tick, 1500);
        return;
      }

      window.setTimeout(tick, 70);
      return;
    }

    charIndex -= 1;
    target.textContent = current.slice(0, charIndex);

    if (charIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % slogans.length;
      window.setTimeout(tick, 260);
      return;
    }

    window.setTimeout(tick, 32);
  };

  tick();
}

function animateCounter(element) {
  const goal = Number(element.dataset.counter);
  if (!goal || element.dataset.counted === "true") return;

  element.dataset.counted = "true";

  if (prefersReducedMotion) {
    element.textContent = goal.toLocaleString("zh-CN");
    return;
  }

  const duration = 1800;
  const start = performance.now();

  const step = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.floor(goal * eased);

    element.textContent = value.toLocaleString("zh-CN");

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      element.textContent = goal.toLocaleString("zh-CN");
    }
  };

  requestAnimationFrame(step);
}

function setupRevealObserver() {
  const reveals = document.querySelectorAll(".reveal");
  const counters = document.querySelectorAll("[data-counter]");

  if (!("IntersectionObserver" in window) || prefersReducedMotion) {
    reveals.forEach((item) => item.classList.add("is-visible"));
    counters.forEach(animateCounter);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.2 }
  );

  reveals.forEach((item) => observer.observe(item));

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.45 }
  );

  counters.forEach((item) => counterObserver.observe(item));
}

function setupFormFeedback() {
  const form = document.getElementById("join-form");
  const phoneInput = document.getElementById("phone");
  const note = document.getElementById("form-note");

  if (!form || !phoneInput || !note) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const phone = phoneInput.value.trim();
    const isValid = /^1\d{10}$/.test(phone);

    if (!isValid) {
      note.textContent = "请输入正确的 11 位手机号，我们会在上线时联系你。";
      note.style.color = "#d14f5c";
      phoneInput.focus();
      return;
    }

    note.textContent = "预约成功。你的快乐开场白，我们先替你留一个位置。";
    note.style.color = "#4a30c8";
    phoneInput.value = "";
  });
}

startTypewriter();
setupRevealObserver();
setupFormFeedback();

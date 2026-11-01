const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const filterButtons = document.querySelectorAll(".filter-chip");
const publicationCards = document.querySelectorAll(".publication-card");
const currentDateElement = document.getElementById("current-date");

function openPhoto(slide) {
  const image = slide.querySelector("img");
  if (!image) return;
  const viewer = document.createElement("dialog");
  viewer.className = "photo-viewer";
  viewer.innerHTML = `
    <div class="photo-viewer-content">
      <button class="modal-close" type="button" aria-label="Fechar foto">×</button>
      <img src="${image.currentSrc || image.src}" alt="${image.alt}">
      <p>${slide.querySelector("figcaption")?.textContent || ""}</p>
    </div>`;
  viewer.querySelector(".modal-close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("close", () => viewer.remove());
  document.body.append(viewer);
  viewer.showModal();
}

const photoCarousel = document.getElementById("photo-carousel");
const photoTrack = document.getElementById("photo-track");
const photoSlides = photoTrack ? Array.from(photoTrack.querySelectorAll(".photo-slide")) : [];
const photoDots = document.getElementById("photo-dots");
const photoPrevious = document.getElementById("photo-prev");
const photoNext = document.getElementById("photo-next");
const photoToggle = document.getElementById("photo-toggle");
const reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let activePhoto = 0;
let photoTimer;
let photoPausedByUser = reducedMotionPreference.matches;
let photoPointerInside = false;
let photoHasFocus = false;

function renderPhotoCarousel() {
  if (!photoTrack || !photoSlides.length || !photoDots) return;
  photoDots.replaceChildren();
  photoSlides.forEach((slide, index) => {
    const caption = slide.querySelector("figcaption")?.textContent.trim() || "Momento do CACB";
    slide.setAttribute("role", "button");
    slide.setAttribute("aria-label", `Ampliar foto ${index + 1} de ${photoSlides.length}: ${caption}`);
    slide.setAttribute("aria-hidden", String(index !== activePhoto));
    slide.tabIndex = index === activePhoto ? 0 : -1;
    slide.addEventListener("click", () => openPhoto(slide));
    slide.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openPhoto(slide);
      }
    });

    const dot = document.createElement("button");
    dot.className = `carousel-dot${index === activePhoto ? " is-active" : ""}`;
    dot.type = "button";
    dot.setAttribute("aria-label", `Ir para foto ${index + 1}`);
    dot.setAttribute("aria-current", String(index === activePhoto));
    dot.addEventListener("click", () => goToPhoto(index));
    photoDots.append(dot);
  });
  goToPhoto(activePhoto, false);
  updatePhotoTimer();
}

function goToPhoto(index, restart = true) {
  if (!photoSlides.length || !photoTrack) return;
  activePhoto = (index + photoSlides.length) % photoSlides.length;
  photoTrack.style.transform = `translateX(-${activePhoto * (100 / photoSlides.length)}%)`;
  photoSlides.forEach((slide, slideIndex) => {
    const isActive = slideIndex === activePhoto;
    slide.setAttribute("aria-hidden", String(!isActive));
    slide.tabIndex = isActive ? 0 : -1;
  });
  photoDots?.querySelectorAll(".carousel-dot").forEach((dot, dotIndex) => {
    const isActive = dotIndex === activePhoto;
    dot.classList.toggle("is-active", isActive);
    dot.setAttribute("aria-current", String(isActive));
  });
  if (restart) updatePhotoTimer();
}

function updatePhotoTimer() {
  window.clearInterval(photoTimer);
  if (!photoToggle || photoSlides.length < 2) return;
  const shouldPause = photoPausedByUser || photoPointerInside || photoHasFocus;
  photoToggle.textContent = photoPausedByUser ? "Retomar" : "Pausar";
  photoToggle.setAttribute("aria-pressed", String(photoPausedByUser));
  if (!shouldPause) {
    photoTimer = window.setInterval(() => goToPhoto(activePhoto + 1, false), 5000);
  }
}

photoPrevious?.addEventListener("click", () => goToPhoto(activePhoto - 1));
photoNext?.addEventListener("click", () => goToPhoto(activePhoto + 1));
photoToggle?.addEventListener("click", () => {
  photoPausedByUser = !photoPausedByUser;
  updatePhotoTimer();
});
photoCarousel?.addEventListener("mouseenter", () => {
  photoPointerInside = true;
  updatePhotoTimer();
});
photoCarousel?.addEventListener("mouseleave", () => {
  photoPointerInside = false;
  updatePhotoTimer();
});
photoCarousel?.addEventListener("focusin", () => {
  photoHasFocus = true;
  updatePhotoTimer();
});
photoCarousel?.addEventListener("focusout", (event) => {
  if (!photoCarousel.contains(event.relatedTarget)) {
    photoHasFocus = false;
    updatePhotoTimer();
  }
});
photoCarousel?.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  goToPhoto(activePhoto + (event.key === "ArrowRight" ? 1 : -1));
  if (event.target.classList.contains("photo-slide")) {
    photoSlides[activePhoto].focus();
  }
});
reducedMotionPreference.addEventListener("change", (event) => {
  if (event.matches) photoPausedByUser = true;
  updatePhotoTimer();
});

renderPhotoCarousel();

function formatDate(date, longMonth = false) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: longMonth ? "long" : "short",
    year: "numeric",
  }).format(date);
}

function updateDates() {
  const today = new Date();

  document.querySelectorAll("time").forEach((element) => {
    const offsetDays = Number(element.dataset.offsetDays || 0);
    const date = new Date(today);
    date.setDate(today.getDate() + offsetDays);

    element.textContent = formatDate(date);
    element.setAttribute("datetime", date.toISOString().slice(0, 10));
  });

  if (currentDateElement) {
    currentDateElement.textContent = `Atualizado em ${formatDate(today, true)}`;
    currentDateElement.setAttribute("datetime", today.toISOString().slice(0, 10));
  }
}

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    siteNav.classList.toggle("is-open", !isExpanded);
  });
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");

    publicationCards.forEach((card) => {
      const matches = filter === "todos" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !matches);
    });
  });
});

updateDates();

const now = new Date();
const nextMidnight = new Date(now);
nextMidnight.setHours(24, 0, 0, 0);

setTimeout(() => {
  updateDates();
  setInterval(updateDates, 24 * 60 * 60 * 1000);
}, nextMidnight.getTime() - now.getTime());

const newsTrack = document.getElementById("news-track");
const newsDots = document.getElementById("news-dots");
const newsPrevious = document.getElementById("news-prev");
const newsNext = document.getElementById("news-next");
let activeNews = 0;
let newsTimer;
let newsModal;
let remoteNews = null;

const exampleNews = [
  {
    title: "CACB abre escuta estudantil para o semestre",
    category: "Ações do CA",
    summary: "A diretoria está reunindo sugestões e demandas dos estudantes para orientar as próximas ações do Centro Acadêmico.",
    date: new Date().toISOString(),
    link: ""
  },
  {
    title: "Reunião com a direção discute melhorias na Faculdade",
    category: "Comunicados",
    summary: "Representantes do CA levaram pautas de infraestrutura, permanência e rotina acadêmica para a mesa de diálogo.",
    date: new Date(Date.now() - 86400000 * 3).toISOString(),
    link: ""
  },
  {
    title: "Agenda cultural do CA: atividades para integrar a comunidade",
    category: "Eventos",
    summary: "Confira as próximas atividades que aproximam estudantes, movimentos e a comunidade da Faculdade de Direito.",
    date: new Date(Date.now() - 86400000 * 7).toISOString(),
    link: ""
  }
];

function getAllNews() {
  return remoteNews === null ? exampleNews : remoteNews;
}

function newsDateParts(value) {
  const date = new Date(value);
  return {
    day: new Intl.DateTimeFormat("pt-BR", { day: "2-digit" }).format(date),
    month: new Intl.DateTimeFormat("pt-BR", { month: "short", year: "numeric" }).format(date).replace(".", "")
  };
}

function validExternalLink(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

function getNewsModal() {
  if (newsModal || !document.body) return newsModal;
  newsModal = document.createElement("dialog");
  newsModal.className = "news-modal";
  newsModal.innerHTML = `
    <div class="news-modal-content">
      <button class="modal-close" type="button" aria-label="Fechar resumo">×</button>
      <span class="badge"></span>
      <h2></h2>
      <p></p>
      <time class="news-modal-date"></time>
    </div>`;
  newsModal.querySelector(".modal-close").addEventListener("click", () => newsModal.close());
  newsModal.addEventListener("click", (event) => {
    if (event.target === newsModal) newsModal.close();
  });
  document.body.append(newsModal);
  return newsModal;
}

function openNewsModal(item) {
  const modal = getNewsModal();
  if (!modal) return;
  const date = new Date(item.date);
  modal.querySelector(".badge").textContent = item.category;
  modal.querySelector("h2").textContent = item.title;
  modal.querySelector("p").textContent = item.summary;
  const time = modal.querySelector("time");
  time.dateTime = date.toISOString().slice(0, 10);
  time.textContent = `Publicado em ${formatDate(date, true)}`;
  modal.showModal();
}

function openNews(item) {
  if (item.id) {
    window.location.assign(`article.html?id=${encodeURIComponent(item.id)}`);
    return;
  }
  openNewsModal(item);
}

function renderNews() {
  if (!newsTrack || !newsDots) return;
  const items = getAllNews();
  activeNews = Math.max(0, Math.min(activeNews, items.length - 1));
  newsTrack.replaceChildren();
  newsDots.replaceChildren();

  if (!items.length) {
    const emptyCard = document.createElement("article");
    emptyCard.className = "news-card";
    emptyCard.innerHTML = "<div class=\"news-content\"><span class=\"badge\">Em breve</span><h3>Novas ações do CACB serão publicadas aqui.</h3><p>Acompanhe este espaço para receber as atualizações do Centro Acadêmico.</p></div>";
    newsTrack.append(emptyCard);
    return;
  }

  items.forEach((item, index) => {
    const date = newsDateParts(item.date);
    const card = document.createElement("article");
    card.className = "news-card";
    card.setAttribute("aria-label", `Ler notícia: ${item.title}`);
    card.tabIndex = 0;
    card.addEventListener("click", (event) => {
      if (!event.target.closest("a")) openNews(item);
    });
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openNews(item);
      }
    });
    const dateBox = document.createElement("div");
    dateBox.className = "news-date";
    const day = document.createElement("strong");
    day.textContent = date.day;
    const month = document.createElement("span");
    month.textContent = date.month;
    dateBox.append(day, month);
    const content = document.createElement("div");
    content.className = "news-content";
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = item.category;
    const title = document.createElement("h3");
    title.textContent = item.title;
    const summary = document.createElement("p");
    summary.textContent = item.summary;
    content.append(badge, title, summary);
    const link = validExternalLink(item.link);
    if (link) {
      const readMore = document.createElement("a");
      readMore.className = "news-link";
      readMore.href = link;
      readMore.target = "_blank";
      readMore.rel = "noreferrer";
      readMore.textContent = "Ler mais →";
      content.append(readMore);
    }
    card.append(dateBox, content);
    newsTrack.append(card);

    const dot = document.createElement("button");
    dot.className = `carousel-dot${index === activeNews ? " is-active" : ""}`;
    dot.type = "button";
    dot.setAttribute("aria-label", `Ir para notícia ${index + 1}`);
    dot.setAttribute("aria-current", String(index === activeNews));
    dot.addEventListener("click", () => goToNews(index));
    newsDots.append(dot);
  });
  goToNews(activeNews, false);
}

function goToNews(index, restart = true) {
  const count = getAllNews().length;
  if (!count || !newsTrack) return;
  activeNews = (index + count) % count;
  newsTrack.style.transform = `translateX(-${activeNews * 100}%)`;
  newsDots?.querySelectorAll(".carousel-dot").forEach((dot, dotIndex) => {
    const isActive = dotIndex === activeNews;
    dot.classList.toggle("is-active", isActive);
    dot.setAttribute("aria-current", String(isActive));
  });
  if (restart) startNewsTimer();
}

function startNewsTimer() {
  if (!newsTrack || getAllNews().length < 2) return;
  window.clearInterval(newsTimer);
  newsTimer = window.setInterval(() => goToNews(activeNews + 1, false), 5500);
}

newsPrevious?.addEventListener("click", () => goToNews(activeNews - 1));
newsNext?.addEventListener("click", () => goToNews(activeNews + 1));
newsTrack?.closest(".news-carousel")?.addEventListener("mouseenter", () => window.clearInterval(newsTimer));
newsTrack?.closest(".news-carousel")?.addEventListener("mouseleave", startNewsTimer);
newsTrack?.closest(".news-carousel")?.addEventListener("focusin", () => window.clearInterval(newsTimer));
newsTrack?.closest(".news-carousel")?.addEventListener("focusout", startNewsTimer);

async function loadPublicNews() {
  const url = window.CACB_SUPABASE_URL;
  const key = window.CACB_SUPABASE_ANON_KEY;
  if (!url || !key) return;
  try {
    if (!window.supabase) throw new Error("Biblioteca do Supabase indisponível");
    const supabase = window.supabase.createClient(url, key);
    const { data, error } = await supabase
      .from("news")
      .select("id, title, category, summary, link, published_at")
      .order("published_at", { ascending: false })
      .limit(12);
    if (error) throw error;
    remoteNews = data.map((item) => ({ ...item, date: item.published_at }));
    renderNews();
    startNewsTimer();
  } catch {
    // Mantém os exemplos enquanto a configuração não estiver disponível.
  }
}

renderNews();
startNewsTimer();
loadPublicNews();

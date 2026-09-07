const articleState = document.getElementById("article-state");
const article = document.getElementById("article");
const articleId = new URLSearchParams(window.location.search).get("id");

function safeLink(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}

async function loadArticle() {
  if (!articleId) { articleState.textContent = "Não encontramos a notícia solicitada."; return; }
  if (!window.CACB_SUPABASE_URL || !window.CACB_SUPABASE_ANON_KEY || !window.supabase) {
    articleState.textContent = "A conexão com as notícias ainda não foi configurada.";
    return;
  }
  const supabase = window.supabase.createClient(window.CACB_SUPABASE_URL, window.CACB_SUPABASE_ANON_KEY);
  const { data, error } = await supabase.from("news").select("title, category, summary, content, link, published_at").eq("id", articleId).maybeSingle();
  if (error || !data) { articleState.textContent = "Esta notícia não está disponível."; return; }
  document.title = `${data.title} — CACB`;
  document.getElementById("article-category").textContent = data.category;
  document.getElementById("article-title").textContent = data.title;
  const date = new Date(data.published_at);
  const time = document.getElementById("article-date");
  time.dateTime = date.toISOString().slice(0, 10);
  time.textContent = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric" }).format(date);
  document.getElementById("article-summary").textContent = data.summary;
  const content = document.getElementById("article-content");
  (data.content || data.summary).split(/\n\s*\n/).filter(Boolean).forEach((paragraph) => {
    const element = document.createElement("p");
    element.textContent = paragraph.trim();
    content.append(element);
  });
  const relatedLink = safeLink(data.link);
  if (relatedLink) { const link = document.getElementById("article-link"); link.href = relatedLink; link.classList.remove("is-hidden"); }
  articleState.classList.add("is-hidden");
  article.classList.remove("is-hidden");
}

loadArticle();

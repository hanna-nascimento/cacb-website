const configUrl = window.CACB_SUPABASE_URL;
const configKey = window.CACB_SUPABASE_ANON_KEY;
const loginArea = document.getElementById("login-area");
const workspace = document.getElementById("workspace");
const loginStatus = document.getElementById("login-status");
const publishStatus = document.getElementById("publish-status");
const list = document.getElementById("admin-news-list");

if (!configUrl || !configKey) {
  loginStatus.textContent = "Configure a URL e a chave pública em supabase-config.js antes de entrar.";
} else if (!window.supabase) {
  loginStatus.textContent = "Não foi possível carregar o Supabase. Verifique a conexão com a internet e recarregue a página.";
} else {
  const supabase = window.supabase.createClient(configUrl, configKey);
  let user;
  loginStatus.textContent = "Pronto para entrar.";

  function setWorkspace(isLoggedIn) {
    loginArea.classList.toggle("is-hidden", isLoggedIn);
    workspace.classList.toggle("is-hidden", !isLoggedIn);
  }

  async function renderOwnNews() {
    const { data, error } = await supabase.from("news").select("id, title, category, published_at").eq("created_by", user.id).order("published_at", { ascending: false });
    if (error) { publishStatus.textContent = "Não foi possível carregar as notícias."; return; }
    list.replaceChildren();
    if (!data.length) { list.textContent = "Você ainda não publicou nenhuma notícia."; return; }
    data.forEach((item) => {
      const row = document.createElement("div"); row.className = "admin-news-row";
      const text = document.createElement("span"); text.textContent = `${item.title} · ${new Intl.DateTimeFormat("pt-BR").format(new Date(item.published_at))}`;
      const remove = document.createElement("button"); remove.type = "button"; remove.className = "text-button"; remove.textContent = "Remover";
      remove.addEventListener("click", async () => { if (!confirm("Remover esta notícia do portal?")) return; const { error: removeError } = await supabase.from("news").delete().eq("id", item.id); if (removeError) publishStatus.textContent = "Não foi possível remover a notícia."; else renderOwnNews(); });
      row.append(text, remove); list.append(row);
    });
  }

  document.getElementById("login-form").addEventListener("submit", async (event) => {
    event.preventDefault(); loginStatus.textContent = "Entrando...";
    const form = new FormData(event.currentTarget);
    const { data, error } = await supabase.auth.signInWithPassword({ email: form.get("email"), password: form.get("password") });
    if (error) { loginStatus.textContent = "Não foi possível entrar. Confira o e-mail e a senha."; return; }
    user = data.user; setWorkspace(true); renderOwnNews();
  });

  document.getElementById("publish-form").addEventListener("submit", async (event) => {
    event.preventDefault(); publishStatus.textContent = "Publicando...";
    const form = new FormData(event.currentTarget);
    const { error } = await supabase.from("news").insert({ title: form.get("title").trim(), category: form.get("category"), summary: form.get("summary").trim(), content: form.get("content").trim(), link: form.get("link").trim() || null });
    if (error) { publishStatus.textContent = "Não foi possível publicar. Tente novamente."; return; }
    event.currentTarget.reset(); publishStatus.textContent = "Notícia publicada no portal."; renderOwnNews();
  });

  document.getElementById("logout").addEventListener("click", async () => { await supabase.auth.signOut(); setWorkspace(false); loginStatus.textContent = "Sessão encerrada."; });
  supabase.auth.getUser().then(({ data: { user: sessionUser } }) => {
    if (sessionUser) { user = sessionUser; setWorkspace(true); renderOwnNews(); }
  });
}

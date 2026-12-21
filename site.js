// ttheu-clipper · site: animações de entrada, cartões 3D, mapa de hype e a versão mais nova do GitHub
const REPO = "ttheu7/ttheu-clipper-versoes"
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches

// se a cena 3D não subir (sem WebGL ou erro), mostra o ícone no lugar
setTimeout(() => { if (!document.querySelector(".palco canvas")) document.documentElement.classList.add("sem3d") }, 4000)

// ---------------------------------------------------------------- entrada ao rolar
const vistos = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return
  const irmaos = [...e.target.parentElement.children].filter(x => x.classList.contains("revelar"))
  e.target.style.transitionDelay = `${Math.max(0, irmaos.indexOf(e.target)) * 80}ms`
  e.target.classList.add("visto"); vistos.unobserve(e.target)
  if (e.target.classList.contains("mapa")) mapa.animar()
}), { threshold: 0.18 })
document.querySelectorAll(".revelar").forEach(el => vistos.observe(el))

// ---------------------------------------------------------------- cartões que inclinam com o mouse
document.querySelectorAll(".recurso").forEach(c => {
  c.addEventListener("pointermove", ev => {
    const r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height
    c.style.setProperty("--mx", `${x * 100}%`); c.style.setProperty("--my", `${y * 100}%`)
    if (!calmo) c.style.transform = `rotateX(${(0.5 - y) * 12}deg) rotateY(${(x - 0.5) * 14}deg) translateZ(6px)`
  })
  c.addEventListener("pointerleave", () => { c.style.transform = "" })
})

// ---------------------------------------------------------------- mapa de hype
const mapa = (() => {
  const cv = document.getElementById("hype"), balao = document.getElementById("balao"), g = cv.getContext("2d")
  const N = 360, DUR = 3 * 3600
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  const ruido = (k, f) => Array.from({ length: N }, (_, i) => Math.sin(i * f + k) * 0.5 + Math.sin(i * f * 2.3 + k * 1.7) * 0.3)
  const r1 = ruido(1, 0.05), r2 = ruido(4, 0.07)
  const CLIPES = [
    { i: 38, nota: "8,4", porque: "chat explodiu de kkkk" }, { i: 92, nota: "9,1", porque: "clutch no último segundo" },
    { i: 141, nota: "7,6", porque: "você marcou ao vivo" }, { i: 205, nota: "8,8", porque: "grito + chat em peso" },
    { i: 262, nota: "7,9", porque: "piada que o chat repetiu" }, { i: 318, nota: "9,4", porque: "raid chegou na hora da jogada" },
  ]
  const pico = (i, c, w, h) => h * Math.exp(-((i - c) ** 2) / (2 * w * w))
  const audio = [], chat = []
  for (let i = 0; i < N; i++) {
    let a = 0.22 + 0.1 * r1[i] + rnd() * 0.08, c = 0.12 + 0.07 * r2[i] + rnd() * 0.05
    for (const k of CLIPES) { a += pico(i, k.i, 3.5, 0.5 + rnd() * 0.1); c += pico(i, k.i + 2, 5, 0.62) }
    audio.push(Math.min(1, a)); chat.push(Math.min(1, c))
  }
  const MARCAS = [141, 207, 316]
  let prog = 0, foco = -1, w = 0, h = 0

  const hora = seg => { const H = Math.floor(seg / 3600), M = Math.floor(seg % 3600 / 60), S = Math.floor(seg % 60); return `${H}:${String(M).padStart(2, "0")}:${String(S).padStart(2, "0")}` }
  function medir() {
    const d = Math.min(devicePixelRatio, 2); w = cv.clientWidth; h = cv.clientHeight
    cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); desenhar()
  }
  const X = i => 10 + (i / (N - 1)) * (w - 20), BASE = () => h - 26, ALT = () => h - 64
  function curva(dados, cor, preencher) {
    const lim = Math.floor(prog * (N - 1))
    g.beginPath(); g.moveTo(X(0), BASE() - dados[0] * ALT())
    for (let i = 1; i <= lim; i++) g.lineTo(X(i), BASE() - dados[i] * ALT())
    if (preencher) {
      g.lineTo(X(lim), BASE()); g.lineTo(X(0), BASE()); g.closePath()
      const gr = g.createLinearGradient(0, 20, 0, BASE()); gr.addColorStop(0, cor.replace(")", ",.35)").replace("rgb", "rgba")); gr.addColorStop(1, cor.replace(")", ",0)").replace("rgb", "rgba"))
      g.fillStyle = gr; g.fill()
    } else { g.strokeStyle = cor; g.lineWidth = 2; g.lineJoin = "round"; g.stroke() }
  }
  function desenhar() {
    if (!w) return
    g.clearRect(0, 0, w, h)
    // grade de horas
    g.font = "600 11px Poppins, sans-serif"; g.fillStyle = "rgba(205,182,255,.55)"; g.textAlign = "center"
    for (let k = 0; k <= 6; k++) {
      const x = 10 + k / 6 * (w - 20)
      g.fillStyle = "rgba(200,160,255,.08)"; g.fillRect(x, 16, 1, BASE() - 16)
      g.fillStyle = "rgba(205,182,255,.6)"; g.textAlign = k === 0 ? "left" : k === 6 ? "right" : "center"; g.fillText(hora(k / 6 * DUR).slice(0, 4), x, h - 6)
    }
    curva(audio, "rgb(205,182,255)", true); curva(audio, "rgb(205,182,255)")
    curva(chat, "rgb(255,194,236)")
    const lim = prog * (N - 1)
    for (const m of MARCAS) if (m <= lim) { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(X(m), BASE() + 2); g.lineTo(X(m) - 5, BASE() + 10); g.lineTo(X(m) + 5, BASE() + 10); g.fill() }
    // agulhas dos clipes, sempre do mesmo tamanho
    CLIPES.forEach((c, n) => {
      if (c.i > lim) return
      const x = X(c.i), ativo = foco === n
      const gr = g.createLinearGradient(0, 18, 0, BASE()); gr.addColorStop(0, "#c84dff"); gr.addColorStop(1, "rgba(124,77,255,.15)")
      g.fillStyle = gr; g.fillRect(x - 1.5, 18, 3, BASE() - 18)
      g.fillStyle = ativo ? "#fff" : "#c84dff"; g.beginPath(); g.roundRect(x - 14, 2, 28, 20, 10); g.fill()
      g.fillStyle = ativo ? "#7c4dff" : "#fff"; g.font = "800 11px Poppins, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`#${n + 1}`, x, 12.5); g.textBaseline = "alphabetic"
    })
  }
  function animar() {
    if (calmo) { prog = 1; desenhar(); return }
    const t0 = performance.now()
    const passo = agora => { prog = Math.min(1, (agora - t0) / 1600); prog = 1 - (1 - prog) ** 3; desenhar(); if (prog < 1) requestAnimationFrame(passo) }
    requestAnimationFrame(passo)
  }
  const mostrar = ev => {
    const r = cv.getBoundingClientRect(), x = ev.clientX - r.left
    let melhor = -1, dist = ev.pointerType === "touch" ? 34 : 22
    CLIPES.forEach((c, n) => { const d = Math.abs(X(c.i) - x); if (d < dist) { dist = d; melhor = n } })
    if (melhor !== foco) { foco = melhor; desenhar() }
    if (foco < 0) { balao.classList.remove("ver"); return }
    const c = CLIPES[foco]
    balao.innerHTML = `<b>Clipe #${foco + 1} · nota <em>${c.nota}</em></b>${hora(c.i / N * DUR)} · ${c.porque}`
    balao.style.left = `${Math.min(Math.max(cv.offsetLeft + X(c.i), 100), cv.offsetLeft + w - 100)}px`; balao.style.top = `${cv.offsetTop + 4}px`; balao.classList.add("ver")
  }
  cv.addEventListener("pointermove", mostrar)
  cv.addEventListener("pointerdown", mostrar)
  cv.addEventListener("pointerleave", ev => { if (ev.pointerType === "touch") return; foco = -1; balao.classList.remove("ver"); desenhar() })
  new ResizeObserver(medir).observe(cv)
  document.fonts.ready.then(desenhar)
  return { animar }
})()

// ---------------------------------------------------------------- versão mais nova (API pública do GitHub)
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]))
function notasHTML(md) {
  const linhas = (md || "").replace(/\r/g, "").split("\n").map(l => l.trim()).filter(Boolean).slice(0, 40)
  let html = "", lista = false
  const inline = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>")
  for (const l of linhas) {
    if (/^```/.test(l)) continue
    if (/^[-*] /.test(l)) { if (!lista) { html += "<ul>"; lista = true } html += `<li>${inline(l.slice(2))}</li>`; continue }
    if (lista) { html += "</ul>"; lista = false }
    if (/^#{1,6} /.test(l)) html += `<h4>${inline(l.replace(/^#+ /, ""))}</h4>`
    else html += `<p>${inline(l)}</p>`
  }
  return html + (lista ? "</ul>" : "")
}
function haQuanto(data) {
  const dias = Math.round((Date.now() - new Date(data)) / 864e5)
  return dias <= 0 ? "saiu hoje" : dias === 1 ? "saiu ontem" : `saiu há ${dias} dias`
}
fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } })
  .then(r => r.ok ? r.json() : Promise.reject(r.status))
  .then(rel => {
    const tag = rel.tag_name || rel.name, versao = String(tag).replace(/^v/, ""), as = rel.assets || []
    // cada botão aponta pro arquivo certo da versão mais nova (instalador .exe, .msi ou .zip)
    const arq = { exe: as.find(a => /instalador.*\.exe$/i.test(a.name)) || as.find(a => /\.exe$/i.test(a.name)),
                  msi: as.find(a => /\.msi$/i.test(a.name)), zip: as.find(a => /\.zip$/i.test(a.name)) }
    document.querySelectorAll("[data-versao]").forEach(el => el.innerHTML = `<span class="bolinha"></span><span>Versão <b>${esc(versao)}</b> · ${haQuanto(rel.published_at)}</span>`)
    document.querySelectorAll("[data-baixar]").forEach(a => { const x = arq[a.dataset.baixar] || arq.zip; a.href = x ? x.browser_download_url : rel.html_url })
    document.querySelectorAll("[data-rotulo]").forEach(s => {
      const k = s.dataset.rotulo, x = arq[k], mb = x ? ` · ${(x.size / 2 ** 20).toFixed(1).replace(".", ",")} MB` : ""
      s.textContent = k === "msi" ? `Instalador .msi${mb}` : x ? `Baixar o instalador ${versao} (.exe${mb})` : `Baixar ${versao}`
    })
    document.querySelector("[data-tag]").textContent = versao
    document.querySelector("[data-quando]").textContent = new Date(rel.published_at).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })
    document.querySelector("[data-notas]").innerHTML = notasHTML(rel.body) || "<p>Sem notas nesta versão.</p>"
  })
  .catch(() => {
    document.querySelectorAll("[data-versao]").forEach(el => el.innerHTML = `<span class="bolinha"></span><span>Todas as versões no GitHub</span>`)
    document.querySelector("[data-notas]").innerHTML = `<p>Não deu pra carregar as novidades agora. Veja tudo na <a href="https://github.com/${REPO}/releases">página de versões</a>.</p>`
  })

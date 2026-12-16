// ttheu-clipper · cena 3D do topo: celular com um clipe rodando, hype em volta, plataformas em órbita.
// Arraste pra girar, clique no celular pra "gerar um clipe".
import * as THREE from "three"
import { RoundedBoxGeometry } from "./vendor/RoundedBoxGeometry.js"
import { RoomEnvironment } from "./vendor/RoomEnvironment.js"

const palco = document.querySelector(".palco")
const dica = palco.querySelector(".dica3d span")
const parado = new URLSearchParams(location.search).has("parado")   // pra testes: não roda o loop sozinho
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches

let renderer
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" })
  if (!renderer.getContext()) throw new Error("sem webgl")
} catch (e) {
  document.documentElement.classList.add("sem3d")
  throw e
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.05
palco.prepend(renderer.domElement)

const cena = new THREE.Scene()
const pmrem = new THREE.PMREMGenerator(renderer)
cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)

const COR = { a: 0x7c4dff, b: 0xc84dff, lilas: 0xcdb6ff, rosa: 0xffc2ec, noite: 0x140d33 }

// ---------------------------------------------------------------- luzes
cena.add(new THREE.AmbientLight(0x6a4dff, 0.55))
const luzA = new THREE.PointLight(COR.a, 60, 30); luzA.position.set(-4, 3, 4); cena.add(luzA)
const luzB = new THREE.PointLight(COR.b, 50, 30); luzB.position.set(4, -2, 3); cena.add(luzB)
const luzTopo = new THREE.DirectionalLight(0xffffff, 1.1); luzTopo.position.set(2, 5, 6); cena.add(luzTopo)

// ---------------------------------------------------------------- utilidades de canvas
const FONTE = "Poppins, 'Segoe UI', sans-serif"
function tela2d(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")] }
function caminhoArredondado(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r) }
function textura(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }

// ---------------------------------------------------------------- grupo principal (segue o mouse)
const grupo = new THREE.Group(); cena.add(grupo)

// ---------------------------------------------------------------- celular
const celular = new THREE.Group(); grupo.add(celular)
const CW = 1.9, CH = 3.75, CP = 0.2
const corpo = new THREE.Mesh(new RoundedBoxGeometry(CW, CH, CP, 8, 0.26),
  new THREE.MeshPhysicalMaterial({ color: 0x1d1540, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 }))
celular.add(corpo)
// contorno brilhante (atrás do corpo, um pouco maior)
const aura = new THREE.Mesh(new RoundedBoxGeometry(CW + 0.06, CH + 0.06, CP * 0.6, 6, 0.28),
  new THREE.MeshBasicMaterial({ color: COR.b, transparent: true, opacity: 0.55 }))
aura.position.z = -0.03; celular.add(aura)
// costas: logo em relevo leve
const [lc, lg] = tela2d(256, 256)
lg.fillStyle = "#fff"; lg.globalAlpha = 0.9
lg.beginPath(); lg.moveTo(92, 66); lg.lineTo(196, 128); lg.lineTo(92, 190); lg.closePath(); lg.fill()
const costas = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ map: textura(lc), transparent: true, opacity: 0.35 }))
costas.position.z = -CP / 2 - 0.002; costas.rotation.y = Math.PI; celular.add(costas)

// tela: canvas animado com um clipe "de verdade"
const TW = 480, TH = 960
const [tc, tg] = tela2d(TW, TH)
const texTela = textura(tc)
const tela = new THREE.Mesh(new THREE.PlaneGeometry(CW - 0.12, CH - 0.12),
  new THREE.MeshBasicMaterial({ map: texTela, transparent: true, toneMapped: false }))
tela.position.z = CP / 2 + 0.003; celular.add(tela)
const brilhoTela = new THREE.Mesh(new THREE.PlaneGeometry(CW - 0.12, CH - 0.12),
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
brilhoTela.position.z = CP / 2 + 0.006; celular.add(brilhoTela)

const FRASES = [
  ["NÃO", "ACREDITO", "QUE", "ISSO", "DEU", "CERTO"],
  ["CHAT,", "OLHA", "ISSO", "AQUI"],
  ["CLUTCH", "ABSURDO", "NO", "ÚLTIMO", "SEGUNDO"],
  ["QUE", "ISSO", "MANO", "KKKKK"],
  ["FOI", "DE", "BASE", "AO", "VIVO"],
  ["ALGUÉM", "CLIPA", "ESSA", "JOGADA"],
]
const CHAT = [["lua_azul", "KKKKKKKKK"], ["neko_gg", "CLIPA ISSO"], ["sakura77", "que jogada"], ["ronin_br", "+1 clipe"], ["kitsu", "AAAAAA"], ["bambuzin", "ttheu brabo"]]
let fraseI = 0, fraseT0 = 0, clipeN = 7

function desenharTela(t) {
  const g = tg, W = TW, H = TH, gy = H * 0.55
  g.clearRect(0, 0, W, H)
  g.save()
  caminhoArredondado(g, 0, 0, W, H, 46); g.clip()
  // ----- jogo (céu synthwave + chão em grade)
  const hz = gy * 0.6
  let gr = g.createLinearGradient(0, 0, 0, hz)
  gr.addColorStop(0, "#160a3f"); gr.addColorStop(0.55, "#4b1a86"); gr.addColorStop(1, "#ff6fb5")
  g.fillStyle = gr; g.fillRect(0, 0, W, hz)
  for (let i = 0; i < 26; i++) { const sx = (i * 97.3) % W, sy = (i * 53.1) % (hz * 0.6); g.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * Math.abs(Math.sin(t * 1.3 + i))})`; g.fillRect(sx, sy, 2, 2) }
  const sol = g.createLinearGradient(0, hz - 150, 0, hz)
  sol.addColorStop(0, "#ffe1f4"); sol.addColorStop(1, "#ff4fa0")
  g.fillStyle = sol; g.beginPath(); g.arc(W / 2, hz, 118, Math.PI, 0); g.fill()
  g.fillStyle = "#4b1a86"
  for (let i = 0; i < 6; i++) { const y = hz - 14 - i * 17; g.fillRect(W / 2 - 130, y, 260, 3 + i * 0.6) }
  g.fillStyle = "#1f0b46"; g.beginPath(); g.moveTo(0, hz)
  for (let x = 0; x <= W; x += 24) g.lineTo(x, hz - 26 - 22 * Math.abs(Math.sin(x * 0.021 + 1.7)) - 18 * Math.abs(Math.sin(x * 0.047)))
  g.lineTo(W, hz); g.fill()
  g.fillStyle = "#12072e"; g.fillRect(0, hz, W, gy - hz)
  g.strokeStyle = "rgba(200,77,255,.75)"; g.lineWidth = 2
  for (let i = -9; i <= 9; i++) { g.beginPath(); g.moveTo(W / 2 + i * 14, hz); g.lineTo(W / 2 + i * 120, gy); g.stroke() }
  for (let i = 0; i < 9; i++) {
    const z = ((i + (t * 1.6) % 1) / 9), y = hz + (gy - hz) * z * z
    g.globalAlpha = z; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke()
  }
  g.globalAlpha = 1
  // nave do "jogo"
  const nx = W / 2 + Math.sin(t * 1.7) * 70, ny = gy - 118
  g.fillStyle = "#cdb6ff"; g.beginPath(); g.moveTo(nx, ny - 26); g.lineTo(nx + 30, ny + 16); g.lineTo(nx, ny + 6); g.lineTo(nx - 30, ny + 16); g.closePath(); g.fill()
  g.fillStyle = "rgba(255,194,236,.8)"; g.fillRect(nx - 4, ny + 10, 8, 14 + 8 * Math.abs(Math.sin(t * 20)))

  // ----- câmera
  gr = g.createLinearGradient(0, gy, 0, H)
  gr.addColorStop(0, "#2a1b6e"); gr.addColorStop(1, "#4a2390")
  g.fillStyle = gr; g.fillRect(0, gy, W, H - gy)
  for (let i = 0; i < 7; i++) {
    g.fillStyle = `rgba(${i % 2 ? "200,77,255" : "255,194,236"},.14)`
    g.beginPath(); g.arc((i * 131) % W, gy + 60 + ((i * 89) % (H - gy - 80)), 30 + (i % 3) * 18, 0, 7); g.fill()
  }
  const bob = Math.sin(t * 2.2) * 5, px = W / 2 + Math.sin(t * 0.8) * 16, py = gy + (H - gy) * 0.5 + bob
  g.fillStyle = "#0f0a2a"
  g.beginPath(); g.ellipse(px, H + 30, 170, 150, 0, Math.PI, 0); g.fill()
  g.beginPath(); g.arc(px, py, 74, 0, 7); g.fill()
  g.strokeStyle = "#c84dff"; g.lineWidth = 13; g.lineCap = "round"
  g.beginPath(); g.arc(px, py - 4, 88, Math.PI * 1.08, Math.PI * 1.92); g.stroke()
  g.fillStyle = "#7c4dff"; g.beginPath(); g.roundRect(px - 104, py - 12, 26, 46, 10); g.roundRect(px + 78, py - 12, 26, 46, 10); g.fill()

  // ----- divisória
  gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, "#7c4dff"); gr.addColorStop(1, "#c84dff")
  g.fillStyle = gr; g.fillRect(0, gy - 2, W, 4)

  // ----- legenda palavra por palavra (grupos de 2)
  const f = FRASES[fraseI], dt = t - fraseT0, ritmo = 2.7
  const pal = Math.min(f.length - 1, Math.floor(dt * ritmo))
  const ini = pal - (pal % 2), grupoPal = f.slice(ini, ini + 2)
  g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round"
  const esp = 18, medir = fs => { g.font = `800 ${fs}px ${FONTE}`; return grupoPal.map(p => g.measureText(p).width) }
  let larg = medir(64)
  const total = larg.reduce((a, b) => a + b, 0) + esp * (grupoPal.length - 1)
  if (total > W - 70) larg = medir(Math.floor(64 * (W - 70) / total))
  let x = W / 2 - (larg.reduce((a, b) => a + b, 0) + esp * (grupoPal.length - 1)) / 2
  grupoPal.forEach((p, i) => {
    const atual = ini + i === pal, entrou = ini + i <= pal
    const pop = atual ? 1 + 0.16 * Math.max(0, 1 - (dt * ritmo - pal) * 4) : 1
    g.save(); g.translate(x + larg[i] / 2, gy); g.scale(pop, pop); g.rotate(atual ? -0.03 : 0)
    g.globalAlpha = entrou ? 1 : 0.35
    g.lineWidth = 14; g.strokeStyle = "#0d0828"; g.strokeText(p, -larg[i] / 2, 0)
    g.fillStyle = atual ? "#ffc2ec" : "#fff"; g.fillText(p, -larg[i] / 2, 0)
    g.restore(); x += larg[i] + esp
  })

  // ----- balões do chat
  const ch = Math.floor(t / 1.6)
  for (let k = 0; k < 2; k++) {
    const [nome, msg] = CHAT[(ch + k * 3) % CHAT.length]
    const vida = (t / 1.6) % 1, y = 120 + k * 84 - (k === 0 ? 0 : 0)
    const a = k === 0 ? Math.min(1, vida * 5) : 0.85
    g.globalAlpha = a
    g.font = `700 22px ${FONTE}`; const wn = g.measureText(nome).width
    g.font = `800 26px ${FONTE}`; const wm = g.measureText(msg).width
    const bw = Math.max(wn, wm) + 40, bx = 26 + (k === 0 ? (1 - a) * -30 : 0)
    g.fillStyle = "rgba(26,22,56,.86)"; caminhoArredondado(g, bx, y, bw, 72, 18); g.fill()
    g.fillStyle = "#c84dff"; caminhoArredondado(g, bx, y, 6, 72, 3); g.fill()
    g.textAlign = "left"; g.textBaseline = "alphabetic"
    g.fillStyle = "#ffc2ec"; g.font = `700 22px ${FONTE}`; g.fillText(nome, bx + 20, y + 30)
    g.fillStyle = "#fff"; g.font = `800 26px ${FONTE}`; g.fillText(msg, bx + 20, y + 60)
  }
  g.globalAlpha = 1

  // ----- selo do clipe e barra de progresso
  g.font = `800 22px ${FONTE}`
  const selo = `CLIPE #${String(clipeN).padStart(2, "0")}`, ws = g.measureText(selo).width
  gr = g.createLinearGradient(W - ws - 70, 0, W - 26, 0); gr.addColorStop(0, "#7c4dff"); gr.addColorStop(1, "#c84dff")
  g.fillStyle = gr; caminhoArredondado(g, W - ws - 60, 34, ws + 36, 44, 22); g.fill()
  g.fillStyle = "#fff"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(selo, W - ws - 42, 57)
  g.fillStyle = "#ff2d48"; g.beginPath(); g.arc(46, 57, 9, 0, 7); g.fill()
  g.fillStyle = "#fff"; g.font = `700 20px ${FONTE}`; g.fillText("AO VIVO", 64, 58)
  const prog = (t % 22) / 22
  g.fillStyle = "rgba(255,255,255,.2)"; caminhoArredondado(g, 30, H - 34, W - 60, 8, 4); g.fill()
  g.fillStyle = "#ffc2ec"; caminhoArredondado(g, 30, H - 34, (W - 60) * prog, 8, 4); g.fill()
  g.restore()
  texTela.needsUpdate = true
}

// ---------------------------------------------------------------- base: disco de luz + anel de barras (hype)
const [dc, dg] = tela2d(256, 256)
let rg = dg.createRadialGradient(128, 128, 0, 128, 128, 128)
rg.addColorStop(0, "rgba(200,77,255,.75)"); rg.addColorStop(0.35, "rgba(124,77,255,.35)"); rg.addColorStop(1, "rgba(124,77,255,0)")
dg.fillStyle = rg; dg.fillRect(0, 0, 256, 256)
const disco = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.MeshBasicMaterial({ map: textura(dc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
disco.rotation.x = -Math.PI / 2; disco.position.y = -2.12; grupo.add(disco)

const NB = 72, RAIO = 2.05
const geoBarra = new THREE.BoxGeometry(0.055, 1, 0.055); geoBarra.translate(0, 0.5, 0)
const barras = new THREE.InstancedMesh(geoBarra, new THREE.MeshBasicMaterial({ toneMapped: false }), NB)
barras.position.y = -2.1; grupo.add(barras)
const tmp = new THREE.Object3D(), corTmp = new THREE.Color(), corA = new THREE.Color(COR.a), corB = new THREE.Color(COR.rosa)
for (let i = 0; i < NB; i++) barras.setColorAt(i, corTmp.copy(corA).lerp(corB, (Math.sin(i / NB * Math.PI * 2) + 1) / 2))

// trilhas das órbitas
for (const [rx, rz, y, op] of [[2.5, 2.9, 0.6, 0.3], [2.75, 3.2, -0.6, 0.2]]) {
  const anel = new THREE.Mesh(new THREE.TorusGeometry(1, 0.006 / rx, 6, 160), new THREE.MeshBasicMaterial({ color: COR.lilas, transparent: true, opacity: op }))
  anel.rotation.x = Math.PI / 2; anel.scale.set(rx, rz, 1); anel.position.y = y; grupo.add(anel)
}

// ---------------------------------------------------------------- cartões em órbita: de onde vem a live, pra onde vai o clipe
// placa arredondada de verdade (a forma já tem os cantos, a imagem não tem transparência: nada de contorno quadrado)
const PW = 1.36, PH = 0.68, PR = 0.13
const formaPlaca = new THREE.Shape()
formaPlaca.moveTo(-PW / 2 + PR, -PH / 2); formaPlaca.lineTo(PW / 2 - PR, -PH / 2); formaPlaca.quadraticCurveTo(PW / 2, -PH / 2, PW / 2, -PH / 2 + PR)
formaPlaca.lineTo(PW / 2, PH / 2 - PR); formaPlaca.quadraticCurveTo(PW / 2, PH / 2, PW / 2 - PR, PH / 2)
formaPlaca.lineTo(-PW / 2 + PR, PH / 2); formaPlaca.quadraticCurveTo(-PW / 2, PH / 2, -PW / 2, PH / 2 - PR)
formaPlaca.lineTo(-PW / 2, -PH / 2 + PR); formaPlaca.quadraticCurveTo(-PW / 2, -PH / 2, -PW / 2 + PR, -PH / 2)
const geoFrente = new THREE.ShapeGeometry(formaPlaca, 16)
{ const pos = geoFrente.attributes.position, uv = geoFrente.attributes.uv
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + PW / 2) / PW, (pos.getY(i) + PH / 2) / PH) }
const geoCorpo = new THREE.ExtrudeGeometry(formaPlaca, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 16 })
geoCorpo.translate(0, 0, -0.053)

// fundo e cor de cada rede (só cores e nomes, sem logos)
const ESTILO = {
  Twitch:  { fundo: ["#a970ff", "#6b2fd6", "#4b1fa8"], corpo: 0x4b1fa8 },
  Kick:    { fundo: ["#53fc18", "#22b80f", "#0e6b04"], corpo: 0x0e6b04, tinta: "#062b02" },
  YouTube: { fundo: ["#ff4a5f", "#ff0033", "#a3001c"], corpo: 0xa3001c },
  TikTok:  { fundo: ["#16161f", "#0b0b10", "#000"], corpo: 0x0b0b10, tiktok: true },
  Reels:   { fundo: ["#feda75", "#fa7e1e", "#d62976", "#962fbf", "#4f5bd5"], corpo: 0x962fbf, angulo: true },
  Shorts:  { fundo: ["#ffffff", "#fff1f3", "#ffd9df"], corpo: 0xff0033, tinta: "#ff0033", sub: "#7a1022", faixa: "#ff0033" },
}
function cartao(rot, sub) {
  const e = ESTILO[rot], [c, g] = tela2d(512, 256)
  const gr = e.angulo ? g.createLinearGradient(0, 256, 512, 0) : g.createLinearGradient(0, 0, 512, 256)
  e.fundo.forEach((cor, i) => gr.addColorStop(i / (e.fundo.length - 1), cor))
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256)
  // brilho de vidro em cima
  const br = g.createLinearGradient(0, 0, 0, 140); br.addColorStop(0, "rgba(255,255,255,.22)"); br.addColorStop(1, "rgba(255,255,255,0)")
  g.fillStyle = br; g.fillRect(0, 0, 512, 140)
  if (e.faixa) { g.fillStyle = e.faixa; g.fillRect(0, 0, 14, 256) }
  if (e.tiktok) { // listras ciano e rosa nas bordas
    let b = g.createLinearGradient(0, 0, 512, 0); b.addColorStop(0, "#25f4ee"); b.addColorStop(1, "#fe2c55")
    g.strokeStyle = b; g.lineWidth = 8; g.beginPath(); g.roundRect(4, 4, 504, 248, 45); g.stroke()
  }
  g.textBaseline = "alphabetic"; g.font = `800 72px ${FONTE}`
  const x = e.faixa ? 48 : 40
  if (e.tiktok) { g.fillStyle = "#25f4ee"; g.fillText(rot, x - 4, 118); g.fillStyle = "#fe2c55"; g.fillText(rot, x + 4, 122) }
  g.fillStyle = e.tinta || "#fff"; g.fillText(rot, x, 120)
  g.font = `600 26px ${FONTE}`; g.fillStyle = e.sub || e.tinta || "#fff"; g.globalAlpha = 0.85; g.fillText(sub, x, 166); g.globalAlpha = 1
  for (let i = 0; i < 18; i++) {
    const h = 10 + 34 * Math.abs(Math.sin(i * 1.7 + rot.length))
    g.fillStyle = e.tiktok ? (i % 2 ? "#fe2c55" : "#25f4ee") : (e.tinta || "#fff"); g.globalAlpha = e.tiktok ? 0.9 : 0.55
    g.fillRect(x + i * 24, 228 - h, 12, h)
  }
  g.globalAlpha = 1
  // selo: ponto "ao vivo" nas origens, seta de envio nos destinos
  const destino = sub.includes("saindo")
  g.fillStyle = e.tinta || "#fff"
  if (destino) { g.beginPath(); g.moveTo(454, 44); g.lineTo(474, 68); g.lineTo(462, 68); g.lineTo(462, 84); g.lineTo(446, 84); g.lineTo(446, 68); g.lineTo(434, 68); g.closePath(); g.fill() }
  else { g.beginPath(); g.arc(456, 62, 12, 0, 7); g.fill() }
  const placa = new THREE.Group()
  placa.add(new THREE.Mesh(geoCorpo, new THREE.MeshStandardMaterial({ color: e.corpo, metalness: 0.35, roughness: 0.35 })))
  const frente = new THREE.Mesh(geoFrente, new THREE.MeshBasicMaterial({ map: textura(c), toneMapped: false }))
  frente.position.z = 0.002; placa.add(frente)
  return placa
}
const orbita = new THREE.Group(); grupo.add(orbita)
const CARTOES = [
  ["Twitch", "live entrando"], ["Kick", "live entrando"], ["YouTube", "live entrando"],
  ["TikTok", "clipe saindo", 1], ["Reels", "clipe saindo", 1], ["Shorts", "clipe saindo", 1],
].map(([r, s, v], i) => {
  const m = cartao(r, s)
  m.userData = { ang: (i % 3) / 3 * Math.PI * 2 + (v ? Math.PI / 3 : 0), rx: v ? 2.75 : 2.5, rz: v ? 3.2 : 2.9, y: v ? -0.6 : 0.6, vel: v ? -0.16 : 0.2 }
  m.scale.setScalar(0.88)
  orbita.add(m); return m
})

// ---------------------------------------------------------------- botão de play 3D
const forma = new THREE.Shape(); { const r = 0.09, p = [[-0.42, 0.5], [0.52, 0], [-0.42, -0.5]]
  forma.moveTo(p[0][0], p[0][1] - r); forma.quadraticCurveTo(p[0][0], p[0][1], p[0][0] + r * 0.9, p[0][1] - r * 0.45)
  forma.lineTo(p[1][0] - r * 0.9, p[1][1] + r * 0.45); forma.quadraticCurveTo(p[1][0], p[1][1], p[1][0] - r * 0.9, p[1][1] - r * 0.45)
  forma.lineTo(p[2][0] + r * 0.9, p[2][1] + r * 0.45); forma.quadraticCurveTo(p[2][0], p[2][1], p[2][0], p[2][1] + r); forma.closePath() }
const geoPlay = new THREE.ExtrudeGeometry(forma, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 5, curveSegments: 10 }); geoPlay.center()
const play = new THREE.Mesh(geoPlay, new THREE.MeshPhysicalMaterial({ color: 0xffffff, emissive: COR.b, emissiveIntensity: 0.55, metalness: 0.1, roughness: 0.18, clearcoat: 1 }))
play.position.set(1.95, 1.75, -0.9); play.scale.setScalar(0.75); grupo.add(play)
const play2 = play.clone(); play2.material = play.material.clone(); play2.material.emissive.set(COR.a)
play2.position.set(-2.2, -1.2, -1.2); play2.scale.setScalar(0.42); grupo.add(play2)

// ---------------------------------------------------------------- partículas (pétalas lilás e rosa)
const NP = 220, posP = new Float32Array(NP * 3), corP = new Float32Array(NP * 3), velP = new Float32Array(NP)
for (let i = 0; i < NP; i++) {
  posP[i * 3] = (Math.random() - 0.5) * 11; posP[i * 3 + 1] = (Math.random() - 0.5) * 8; posP[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1
  corTmp.set(Math.random() < 0.5 ? COR.lilas : COR.rosa); corP.set([corTmp.r, corTmp.g, corTmp.b], i * 3); velP[i] = 0.1 + Math.random() * 0.25
}
const geoP = new THREE.BufferGeometry()
geoP.setAttribute("position", new THREE.BufferAttribute(posP, 3)); geoP.setAttribute("color", new THREE.BufferAttribute(corP, 3))
const [pc, pg] = tela2d(64, 64); rg = pg.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(0.4, "rgba(255,255,255,.5)"); rg.addColorStop(1, "rgba(255,255,255,0)"); pg.fillStyle = rg; pg.fillRect(0, 0, 64, 64)
const particulas = new THREE.Points(geoP, new THREE.PointsMaterial({ size: 0.075, map: textura(pc), vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }))
cena.add(particulas)

// ---------------------------------------------------------------- clipes voando (ao clicar)
const VOO = []
const corClipe = ["#7c4dff", "#c84dff", "#ff6fb5", "#8a45ff"]
for (let i = 0; i < 14; i++) {
  const [c, g] = tela2d(128, 228)
  const gr = g.createLinearGradient(0, 0, 0, 228); gr.addColorStop(0, corClipe[i % 4]); gr.addColorStop(1, "#140d33")
  g.fillStyle = gr; caminhoArredondado(g, 0, 0, 128, 228, 18); g.fill()
  g.fillStyle = "#fff"; g.beginPath(); g.moveTo(50, 92); g.lineTo(84, 114); g.lineTo(50, 136); g.closePath(); g.fill()
  g.fillStyle = "rgba(255,255,255,.85)"; caminhoArredondado(g, 16, 190, 96, 10, 5); g.fill()
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.75), new THREE.MeshBasicMaterial({ map: textura(c), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }))
  m.visible = false; m.userData = { vida: 0, v: new THREE.Vector3(), giro: new THREE.Vector3() }
  grupo.add(m); VOO.push(m)
}

// ---------------------------------------------------------------- estado e interação
const estado = { mx: 0, my: 0, rx: 0, ry: 0, giro: 0, velGiro: 0, arrastando: false, pulso: 0, salto: 0, ultimaTela: -1 }
const ray = new THREE.Raycaster(), ponto = new THREE.Vector2()
let toque = null

function noCelular(ev) {
  const r = renderer.domElement.getBoundingClientRect()
  ponto.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1)
  ray.setFromCamera(ponto, camera)
  return ray.intersectObjects([corpo, tela], false).length > 0
}
addEventListener("pointermove", ev => {
  estado.mx = (ev.clientX / innerWidth) * 2 - 1; estado.my = (ev.clientY / innerHeight) * 2 - 1
  if (toque) {
    const dx = ev.clientX - toque.x; toque.x = ev.clientX; toque.andou += Math.abs(dx)
    estado.velGiro = Math.max(-0.25, Math.min(0.25, dx * 0.008))
    estado.giro += dx * 0.012
  } else if (ev.target === renderer.domElement) renderer.domElement.style.cursor = noCelular(ev) ? "pointer" : ""
}, { passive: true })
renderer.domElement.addEventListener("pointerdown", ev => {
  toque = { x: ev.clientX, t: performance.now(), andou: 0, noCel: noCelular(ev) }
  estado.arrastando = true; renderer.domElement.classList.add("arrastando")
})
addEventListener("pointerup", ev => {
  if (!toque) return
  if (toque.andou < 6 && toque.noCel) gerarClipe()
  toque = null; estado.arrastando = false; renderer.domElement.classList.remove("arrastando")
})
renderer.domElement.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); gerarClipe() } })
renderer.domElement.tabIndex = 0
renderer.domElement.setAttribute("role", "button")
renderer.domElement.setAttribute("aria-label", "Celular 3D mostrando um clipe. Pressione Enter pra gerar outro clipe.")

let relogio = 0
function gerarClipe() {
  clipeN++; fraseI = (fraseI + 1) % FRASES.length; fraseT0 = relogio
  estado.pulso = 1; estado.salto = 1
  let n = 0
  for (const m of VOO) {
    if (m.userData.vida > 0 || n >= 5) continue
    n++; m.visible = true; m.userData.vida = 1
    m.position.set((Math.random() - 0.5) * 1.2, (Math.random() - 0.3) * 2, 0.3)
    const ang = Math.random() * Math.PI * 2
    m.userData.v.set(Math.cos(ang) * (2.2 + Math.random() * 1.5), Math.sin(ang) * 1.6 + 0.8, 1.5 + Math.random() * 2)
    m.userData.giro.set(Math.random() * 3, Math.random() * 4, Math.random() * 2)
    m.rotation.set(0, 0, 0)
  }
  if (dica) dica.textContent = `mais um! clipe #${String(clipeN).padStart(2, "0")} gerado`
}

// ---------------------------------------------------------------- tamanho
function ajustar() {
  const w = renderer.domElement.parentElement.clientWidth + 120, h = renderer.domElement.parentElement.clientHeight + 120
  const ww = renderer.domElement.clientWidth || w, hh = renderer.domElement.clientHeight || h
  renderer.setSize(ww, hh, false)
  camera.aspect = ww / hh
  const meiaAltura = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
  camera.position.set(0, 0.15, Math.max(9.4, 3.35 / (meiaAltura * camera.aspect)))
  camera.lookAt(0, -0.1, 0)
  camera.updateProjectionMatrix()
}
new ResizeObserver(ajustar).observe(palco)
ajustar()

// ---------------------------------------------------------------- quadro
const amaciar = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
function quadro(t, dt) {
  relogio = t
  const vel = calmo ? 0.25 : 1
  // mouse: inclina o conjunto
  estado.rx = amaciar(estado.rx, estado.my * 0.16, 4, dt)
  estado.ry = amaciar(estado.ry, estado.mx * 0.32, 4, dt)
  grupo.rotation.set(estado.rx + 0.06, estado.ry, 0)
  // celular: arrasto com inércia e volta pra frente
  if (!estado.arrastando) {
    estado.velGiro *= Math.exp(-2.2 * dt)
    estado.giro += estado.velGiro
    if (Math.abs(estado.velGiro) < 0.004) { const alvo = Math.round(estado.giro / (Math.PI * 2)) * Math.PI * 2; estado.giro = amaciar(estado.giro, alvo, 2.5, dt) }
  }
  estado.salto = Math.max(0, estado.salto - dt * 1.6)
  estado.pulso = Math.max(0, estado.pulso - dt * 1.1)
  const s = estado.salto
  celular.rotation.set(Math.sin(t * 0.6 * vel) * 0.05, estado.giro + Math.sin(t * 0.45 * vel) * 0.22 + Math.sin(s * Math.PI) * 0.5, Math.sin(t * 0.5 * vel) * 0.04)
  celular.position.y = Math.sin(t * 1.1 * vel) * 0.08 + Math.sin(s * Math.PI) * 0.25
  brilhoTela.material.opacity = Math.pow(estado.pulso, 3) * 0.55
  aura.material.opacity = 0.45 + 0.1 * Math.sin(t * 2) + estado.pulso * 0.4

  // tela a ~30 fps
  if (t - estado.ultimaTela > 1 / 30) {
    if (t - fraseT0 > FRASES[fraseI].length / 2.7 + 1.3) { fraseI = (fraseI + 1) % FRASES.length; fraseT0 = t; clipeN++ }
    desenharTela(t); estado.ultimaTela = t
  }

  // barras do hype
  const angMouse = Math.atan2(estado.mx, 0.6)
  for (let i = 0; i < NB; i++) {
    const a = i / NB * Math.PI * 2
    let h = 0.1 + 0.3 * Math.abs(Math.sin(a * 3 + t * 2.1 * vel) * Math.sin(a * 5 - t * 1.3 * vel))
    h += 0.45 * Math.pow(Math.max(0, Math.cos(a - angMouse - Math.PI / 2)), 8) * (0.6 + 0.4 * Math.sin(t * 6))
    h += estado.pulso * (0.6 + 0.6 * Math.abs(Math.sin(i * 12.9898)))
    tmp.position.set(Math.cos(a) * RAIO, 0, Math.sin(a) * RAIO); tmp.scale.set(1, h, 1); tmp.rotation.set(0, -a, 0); tmp.updateMatrix()
    barras.setMatrixAt(i, tmp.matrix)
  }
  barras.instanceMatrix.needsUpdate = true

  // órbitas
  for (const m of CARTOES) {
    const u = m.userData, a = u.ang + t * u.vel * vel
    m.position.set(Math.cos(a) * u.rx, u.y + Math.sin(a * 2 + u.rx) * 0.12, Math.sin(a) * u.rz)
    m.lookAt(camera.position); m.rotateY(Math.sin(a) * 0.35)
  }
  play.rotation.set(Math.sin(t * 0.7) * 0.25, Math.sin(t * 0.55 * vel) * 0.7 - 0.25, Math.sin(t * 0.5) * 0.15)
  play.position.y = 1.75 + Math.sin(t * 0.9 * vel) * 0.12
  play2.rotation.set(Math.sin(t * 0.4) * 0.4, Math.sin(t * 0.5 * vel) * 0.8 + 0.3, 0.3)

  // partículas subindo
  if (!calmo) {
    for (let i = 0; i < NP; i++) {
      posP[i * 3 + 1] += velP[i] * dt; posP[i * 3] += Math.sin(t * 0.8 + i) * dt * 0.08
      if (posP[i * 3 + 1] > 4.2) posP[i * 3 + 1] = -4.2
    }
    geoP.attributes.position.needsUpdate = true
  }

  // clipes voando
  for (const m of VOO) {
    const u = m.userData
    if (u.vida <= 0) continue
    u.vida -= dt * 0.7
    m.position.addScaledVector(u.v, dt); u.v.multiplyScalar(Math.exp(-0.9 * dt)); u.v.y -= dt * 0.6
    m.rotation.x += u.giro.x * dt; m.rotation.y += u.giro.y * dt; m.rotation.z += u.giro.z * dt
    m.material.opacity = Math.min(1, u.vida * 2.5); m.scale.setScalar(0.6 + (1 - u.vida) * 0.8)
    if (u.vida <= 0) m.visible = false
  }
  renderer.render(cena, camera)
}

// ---------------------------------------------------------------- loop (pausa fora da tela)
let visivel = true, anterior = performance.now(), t = 0, rodando = false
function laco(agora) {
  rodando = visivel && !document.hidden
  if (!rodando) return
  const dt = Math.min(0.05, (agora - anterior) / 1000); anterior = agora; t += dt
  quadro(t, dt)
  requestAnimationFrame(laco)
}
function retomar() { if (!rodando && !parado) { anterior = performance.now(); requestAnimationFrame(laco) } }
new IntersectionObserver(([e]) => { visivel = e.isIntersecting; retomar() }, { threshold: 0.02 }).observe(palco)
document.addEventListener("visibilitychange", retomar)

await document.fonts.load(`800 64px Poppins`).catch(() => {})
await document.fonts.load(`700 22px Poppins`).catch(() => {})
fraseT0 = 0
quadro(0.0001, 0.016)
window.__ttheu3d = { quadro: (tt, dt = 1 / 60) => { t = tt; quadro(tt, dt) }, gerarClipe, estado }
retomar()

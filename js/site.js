(function () {
  const C = window.GABIROBA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const linkBom = (u) => /^https:\/\/\S+$/.test(u || "");

  // ---------------------------------------------------------- pisca-pisca
  const CORES = ["#ffc425", "#ff4a36", "#8fd955", "#ff8f2b", "#fff3d1"];
  const FASES = 4;
  const f1 = (n) => n.toFixed(1);

  // Lâmpada pendurada em (x, y), girada em `a` graus.
  const lampada = (l) =>
    `<g transform="translate(${f1(l.x)} ${f1(l.y)}) rotate(${f1(l.a)})"><rect x="-3.5" y="-1" width="7" height="7" rx="1.5" fill="#0a1d15"/><path d="M0 22C-6 17-6.5 10-3.5 5.5H3.5C6.5 10 6 17 0 22Z" fill="${l.cor}" fill-opacity=".34"/></g>`;
  const acesa = (l, h) =>
    `<g transform="translate(${f1(l.x)} ${f1(l.y)}) rotate(${f1(l.a)})"><circle cy="13" r="24" fill="url(#${h}${l.c})"/><path d="M0 22C-6 17-6.5 10-3.5 5.5H3.5C6.5 10 6 17 0 22Z" fill="${l.cor}"/><path d="M-1.5 8.5C-3 11-3 14-2 16.5" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.5" stroke-linecap="round"/></g>`;

  let serie = 0;
  function pendura(host, desenho) {
    const id = "luz" + serie++ + "_";
    const refaz = () => {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      const { fio, luzes } = desenho(w, h);
      luzes.forEach((l, i) => { l.c = i % CORES.length; l.cor = CORES[l.c]; });
      const defs = CORES.map((c, i) => `<radialGradient id="${id}${i}"><stop stop-color="${c}" stop-opacity=".6"/><stop offset=".45" stop-color="${c}" stop-opacity=".16"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join("");
      const svg = (cls, x) => `<svg class="${cls}" width="${w}" height="${h}" aria-hidden="true">${x}</svg>`;
      let html = svg("fio", `<path d="${fio}" fill="none" stroke="#0a1d15" stroke-width="3"/>` + luzes.map(lampada).join(""));
      for (let f = 0; f < FASES; f++)
        html += svg("luz f" + f, (f ? "" : `<defs>${defs}</defs>`) + luzes.filter((_, i) => i % FASES === f).map((l) => acesa(l, id)).join(""));
      host.innerHTML = html;
    };
    new ResizeObserver(refaz).observe(host);
  }

  // Varal: o fio faz barrigas de um gancho a outro.
  const varal = (w) => {
    const n = Math.max(2, Math.round(w / 210)), v = w / n, barriga = 30, luzes = [];
    let fio = "M0 2";
    for (let i = 0; i < n; i++) {
      fio += `Q${f1(v * (i + 0.5))} ${2 + barriga * 2} ${f1(v * (i + 1))} 2`;
      for (const t of [0.1, 0.3, 0.5, 0.7, 0.9])
        luzes.push({ x: v * (i + t), y: 2 + 4 * barriga * t * (1 - t), a: (t - 0.5) * -26 });
    }
    return { fio, luzes };
  };

  // Moldura: o fio ondula em volta da caixa, com as lâmpadas para fora.
  const moldura = (w, h) => {
    const m = 26, W = w - 2 * m, H = h - 2 * m, passo = 46, luzes = [], pts = [];
    const lados = [[m, m, 1, 0, W, 180], [w - m, m, 0, 1, H, 270], [w - m, h - m, -1, 0, W, 0], [m, h - m, 0, -1, H, 90]];
    for (const [x, y, dx, dy, L, a] of lados) {
      const n = Math.max(2, Math.round(L / passo));
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5) / n) * L;
        luzes.push({ x: x + dx * t, y: y + dy * t, a: a + (i % 2 ? 9 : -9) });
        for (const [k, o] of [[0, -3], [0.5, 1]]) {
          const s = ((i + k) / n) * L;
          pts.push([x + dx * s - dy * o, y + dy * s + dx * o]);
        }
      }
    }
    return { fio: "M" + pts.map((p) => p.map(f1).join(" ")).join("L") + "Z", luzes };
  };

  // Fogos de Ano-Novo no rodapé.
  const fogos = (host) => {
    const B = [[9, 42, 58, 0], [26, 26, 34, 2], [74, 30, 38, 3], [90, 38, 62, 1]];
    host.innerHTML = B.map(([x, y, r, c], k) => {
      let s = "";
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2, q = i % 2 ? 0.72 : 1, X = Math.cos(a), Y = Math.sin(a);
        s += `<path d="M${f1(X * r * 0.28)} ${f1(Y * r * 0.28)}L${f1(X * r * q * 0.86)} ${f1(Y * r * q * 0.86)}"/><circle cx="${f1(X * r * q)}" cy="${f1(Y * r * q)}" r="2.6" stroke="none" fill="${CORES[(c + (i % 2) * 4) % 5]}"/>`;
      }
      return `<svg class="luz f${k}" viewBox="-70 -70 140 140" style="left:${x}%;top:${y}%;width:${r * 3.4}px" fill="none" stroke="${CORES[c]}" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">${s}</svg>`;
    }).join("");
  };

  const raiz = document.documentElement;
  if (C.festas) {
    $$('[data-luzes="varal"]').forEach((h) => pendura(h, varal));
    $$('[data-luzes="moldura"]').forEach((h) => pendura(h, moldura));
    $$("[data-fogos]").forEach(fogos);
    const chave = "gabiroba-luzes";
    let paradas = false;
    try { paradas = localStorage.getItem(chave) === "paradas"; } catch (e) {}
    const b = $("#luzes");
    const mostra = () => {
      raiz.classList.toggle("paradas", paradas);
      $("span", b).textContent = paradas ? "Piscar as luzes" : "Parar de piscar";
    };
    b.addEventListener("click", () => {
      paradas = !paradas;
      try { localStorage.setItem(chave, paradas ? "paradas" : ""); } catch (e) {}
      mostra();
    });
    mostra();
  }

  // ---------------------------------------------------------- LinkedIn e Instagram
  $$("[data-link]").forEach((a) => {
    const url = C.links[a.dataset.link];
    if (linkBom(url)) { a.href = url; a.target = "_blank"; a.rel = "noopener me"; }
    else a.hidden = true;
  });

  // ---------------------------------------------------------- galeria (capa da loja e página do jogo)
  $$("[data-galeria]").forEach((g) => {
    const grande = $("[data-grande]", g), leg = $("[data-legenda]", g), bs = $$("[data-foto]", g);
    const troca = (b) => {
      grande.src = b.dataset.foto; grande.alt = $("img", b).alt;
      if (leg) leg.textContent = $("img", b).alt;
      bs.forEach((x) => x.setAttribute("aria-pressed", x === b));
    };
    bs.forEach((b) => {
      b.addEventListener("click", () => troca(b));
      if (g.dataset.galeria === "passar") b.addEventListener("pointerenter", () => troca(b));
    });
  });

  // ---------------------------------------------------------- baixar: o download começa e a página de apoio abre em outra aba
  $$("a[data-baixar]").forEach((a) =>
    a.addEventListener("click", () => {
      const apoio = a.dataset.baixar;
      // 1,5 s: dá tempo de o download começar e ainda conta como clique da pessoa para o navegador
      setTimeout(() => {
        const aba = window.open(apoio, "_blank");
        if (aba) return;
        const d = $("#aviso");
        $("a", d).href = apoio;
        d.showModal();
      }, 1500);
    })
  );
  $$("dialog [data-fecha]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));

  // ---------------------------------------------------------- página de apoio
  const apoio = $("#apoio");
  if (apoio) {
    const jogo = {
      tekoa: ["Tekoá", "downloads/Tekoa-Demo-Windows.zip"],
      piraboom: ["Piraboom", "downloads/Piraboom-Demo-Windows.zip"],
    }[new URLSearchParams(location.search).get("baixou")];
    if (jogo) {
      const r = $("#baixou");
      $("[data-nome]", r).textContent = jogo[0];
      $("[data-zip]", r).href = jogo[1];
      $("[data-pagina]", r).href = `jogos/${new URLSearchParams(location.search).get("baixou")}.html`;
      r.hidden = false;
    }

    const temPix = !!C.pix.chave.trim();
    const links = C.doacao.filter((d) => linkBom(d.url));
    const nada = !temPix && !links.length;
    $("#nada").hidden = !nada;
    $("#pix").hidden = !temPix && !nada;

    const ul = $("#outros");
    (nada ? C.doacao : links).forEach((d) => {
      const li = document.createElement("li"), a = document.createElement("a"), b = document.createElement("b"), s = document.createElement("span");
      b.textContent = d.nome;
      s.textContent = nada ? "Em breve" : d.texto;
      if (nada) a.setAttribute("aria-disabled", "true");
      else { a.href = d.url; a.target = "_blank"; a.rel = "noopener"; }
      a.append(b, s); li.append(a); ul.append(li);
    });
    ul.hidden = !ul.children.length;
    apoio.classList.toggle("so-um", ul.hidden || $("#pix").hidden);

    if (temPix) {
      const cod = $("#codigo"), qr = $("#qr"), copia = $("#copiar"), st = $("#copiado");
      const gera = () => {
        const valor = $("input[name=valor]:checked").value;
        const txt = window.pixCopiaECola({ ...C.pix, valor });
        const q = qrcode(0, "M");
        q.addData(txt); q.make();
        qr.innerHTML = q.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
        cod.value = txt; st.textContent = "";
      };
      $$("input[name=valor]").forEach((r) => r.addEventListener("change", gera));
      copia.addEventListener("click", async () => {
        cod.select();
        try { await navigator.clipboard.writeText(cod.value); }
        catch (e) { document.execCommand("copy"); }
        st.textContent = "Código copiado. Agora é só colar no app do seu banco.";
      });
      gera();
    } else $("#pix").classList.add("vazio");
  }

  // ---------------------------------------------------------- a viagem (página do Tekoá)
  const v = $("#viagem");
  if (v) {
    const bs = $$("[role=tab]", v), ps = $$("[role=tabpanel]", v);
    const abre = (i, foco) => {
      bs.forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
      ps.forEach((p, k) => (p.hidden = k !== i));
      if (foco) { bs[i].focus(); bs[i].scrollIntoView({ block: "nearest", inline: "center" }); }
    };
    bs.forEach((b, i) => {
      b.addEventListener("click", () => abre(i));
      b.addEventListener("keydown", (e) => {
        const n = bs.length, k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
        if (k === undefined) return;
        e.preventDefault(); abre((k + n) % n, true);
      });
    });
  }
})();

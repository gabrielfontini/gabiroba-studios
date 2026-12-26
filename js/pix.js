// Monta o "Pix copia e cola" (BR Code estático do Banco Central).
(function () {
  const campo = (id, v) => id + String(v.length).padStart(2, "0") + v;
  const limpa = (s, max) =>
    s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 .\-]/g, "").trim().slice(0, max);

  function crc16(s) {
    let c = 0xffff;
    for (const ch of s) {
      c ^= ch.charCodeAt(0) << 8;
      for (let i = 0; i < 8; i++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff;
    }
    return c.toString(16).toUpperCase().padStart(4, "0");
  }

  function chaveLimpa(chave) {
    const c = chave.trim();
    if (/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(c) || /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/.test(c)) return c.replace(/\D/g, "");
    if (c.startsWith("+")) return "+" + c.replace(/\D/g, "");
    return c.includes("@") ? c.toLowerCase() : c;
  }

  function pixCopiaECola({ chave, nome, cidade, valor }) {
    const s =
      campo("00", "01") +
      campo("26", campo("00", "br.gov.bcb.pix") + campo("01", chaveLimpa(chave))) +
      campo("52", "0000") +
      campo("53", "986") +
      (valor ? campo("54", Number(valor).toFixed(2)) : "") +
      campo("58", "BR") +
      campo("59", limpa(nome || "", 25) || "Gabiroba Studios") +
      campo("60", limpa(cidade || "", 15) || "BRASIL") +
      campo("62", campo("05", "***")) +
      "6304";
    return s + crc16(s);
  }

  if (typeof module === "object") module.exports = { pixCopiaECola };
  else window.pixCopiaECola = pixCopiaECola;
})();

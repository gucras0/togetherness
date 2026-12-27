// Foto do aparelho ou gerador de imagem vira miniatura ou fundo. AGPL-3.0
// A chave fica só no localStorage deste aparelho: nunca entra na mesa compartilhada.
const LINKS = [
  ['Dados no random.org', 'https://www.random.org/dice/'],
  ['Google Imagens', 'https://images.google.com'],
  ['Gemini', 'https://gemini.google.com'],
  ['ChatGPT', 'https://chatgpt.com'],
  ['Bing Image Creator', 'https://www.bing.com/images/create'],
];
const MODELOS = { gemini: 'gemini-2.5-flash-image', openai: 'gpt-image-1' };

export function medidas(w, h, max) {
  const e = Math.min(1, max / Math.max(w, h));
  return [Math.round(w * e), Math.round(h * e)];
}

// Reduz a imagem: ela viaja para os outros jogadores dentro da mesa.
async function encolher(blob, max) {
  const bmp = await createImageBitmap(blob);
  const [w, h] = medidas(bmp.width, bmp.height, max);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').drawImage(bmp, 0, 0, w, h);
  return { url: c.toDataURL('image/jpeg', 0.8), w, h };
}

export async function gerar(qual, chave, pedido, buscar = fetch) {
  const gemini = qual === 'gemini';
  const r = await buscar(gemini
    ? `https://generativelanguage.googleapis.com/v1beta/models/${MODELOS.gemini}:generateContent`
    : 'https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json',
      ...(gemini ? { 'x-goog-api-key': chave } : { Authorization: 'Bearer ' + chave }) },
    body: JSON.stringify(gemini
      ? { contents: [{ parts: [{ text: pedido }] }], generationConfig: { responseModalities: ['IMAGE'] } }
      : { model: MODELOS.openai, prompt: pedido, size: '1024x1024' }),
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  const parte = gemini
    ? j.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData
    : j.data?.[0]?.b64_json && { mimeType: 'image/png', data: j.data[0].b64_json };
  if (!parte) throw new Error('sem imagem na resposta');
  return `data:${parte.mimeType};base64,${parte.data}`;
}

export function instalar(App, centro) {
  document.body.insertAdjacentHTML('beforeend', `
<button id="btnFoto" aria-label="Foto ou imagem" style="position:fixed;left:calc(12px + env(safe-area-inset-left));top:calc(78px + env(safe-area-inset-top));z-index:60;width:56px;height:56px;border-radius:50%;border:2px solid #111;background:#fff;font-size:24px">📷</button>
<dialog id="dFoto" style="max-width:320px;width:90vw;border-radius:14px;font:16px system-ui">
  <p><b>Foto ou imagem sua</b></p>
  <p><label><input type="radio" name="uso" value="mini" checked> Miniatura</label>
     <label><input type="radio" name="uso" value="fundo"> Fundo</label></p>
  <p><input type="file" id="fFoto" accept="image/*"></p>
  <hr><p><b>Gerar com a sua chave</b> (pode ser cobrado pela empresa)</p>
  <p><select id="fQual"><option value="gemini">Gemini</option><option value="openai">OpenAI</option></select></p>
  <p><input id="fChave" type="password" placeholder="sua chave (fica neste aparelho)" style="width:100%"></p>
  <p><input id="fPedido" placeholder="ex.: elfa arqueira, corpo inteiro" style="width:100%"></p>
  <p><button id="fGerar">Gerar</button> <button id="fEsquecer">Esquecer chave</button></p>
  <p id="fAviso" role="status"></p>
  <p>Links (imagem salva entra pelo botão de arquivo acima):<br>${LINKS.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(' · ')}</p>
  <p><button id="fFechar">Fechar</button></p>
</dialog>`);
  const $ = id => document.getElementById(id);
  const uso = () => document.querySelector('#dFoto input[name=uso]:checked').value;
  const nome = () => 'mesa-ia-chave-' + $('fQual').value; // mesmo nome da Mesa Livre
  const guardada = () => { try { return localStorage.getItem(nome()) || ''; } catch { return ''; } };
  const aviso = t => { $('fAviso').textContent = t; };

  async function colocar(blob) {
    const paraFundo = uso() === 'fundo';
    const img = await encolher(blob, paraFundo ? 1280 : 240);
    if (paraFundo) App.setBackground({ url: img.url, width: img.w, height: img.h });
    else {
      const ferramenta = App.getTools('toys').find(t => t.toyType === 'foto_mini').name;
      App.getToolParams(ferramenta).foto = img.url;
      App.commitToy(ferramenta, ...centro());
    }
    $('dFoto').close();
  }

  $('btnFoto').onclick = () => { $('fChave').value = guardada(); aviso(''); $('dFoto').showModal(); };
  $('fFechar').onclick = () => $('dFoto').close();
  $('fQual').onchange = () => { $('fChave').value = guardada(); };
  $('fEsquecer').onclick = () => { try { localStorage.removeItem(nome()); } catch {} $('fChave').value = ''; aviso('Chave apagada.'); };
  $('fFoto').onchange = async e => {
    const arq = e.target.files[0]; e.target.value = '';
    if (arq) await colocar(arq).catch(err => aviso('Não abriu a imagem: ' + err.message));
  };
  $('fGerar').onclick = async () => {
    const chave = $('fChave').value.trim(), pedido = $('fPedido').value.trim();
    if (!chave || !pedido) return aviso('Preencha a chave e o pedido.');
    try { localStorage.setItem(nome(), chave); } catch {}
    aviso('Gerando…'); $('fGerar').disabled = true;
    try {
      const url = await gerar($('fQual').value, chave, pedido);
      await colocar(await (await fetch(url)).blob());
    } catch (err) { aviso('O gerador não respondeu: ' + err.message); }
    $('fGerar').disabled = false;
  };
}

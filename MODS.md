# Mods desta cópia (fork do Gustavo)

Base: Togetherness Table, de sjbrown, AGPL-3.0. Esta cópia mantém a licença.

Mods adicionados aqui, código e texturas próprios, sem arte ou texto de livro:

- **Bandeja Traço Savage Worlds** (`src/toy/tray_sw.svg`): dado da característica
  + Dado Selvagem, explosão no máximo, falha crítica, ampliações, coringa manual.
- **3D com perspectiva** (`src/canvas.js`, botão flutuante em `src/index.html`):
  perspectiva do próprio navegador (CSS `perspective` + `rotateX(38deg)`),
  fundo afunilando para longe, sem biblioteca pesada. O toque faz a conta
  inversa (`desprojetar3d`) em arrasto, zoom, seleção e caixa, para o dedo
  pegar a peça onde ela aparece; miniatura com foto contra-inclina para
  ficar em pé. Campo no Moto G15 frio: NÃO PROVADO.
- **Explosão Pequena / Média / Grande e Modelo de Cone**
  (`src/toy/explosao_*.svg`, `src/toy/modelo_cone.svg`): modelos com textura
  própria de fogo (gradiente + salpicos em SVG).
- **Névoa lisa** (`src/toy/nevoa_lisa.svg`): cobertura em gradiente liso,
  sem círculos.
- **Botão 📷 foto/gerador** (`src/foto_gerador.js`, `src/toy/foto_mini.svg`):
  foto do aparelho vira miniatura em pé ou fundo, reduzida antes de viajar
  para os outros jogadores; gerar com chave Gemini/OpenAI da própria pessoa,
  guardada só no aparelho, nunca na mesa compartilhada; links Google Imagens,
  Gemini, ChatGPT, Bing Image Creator e dados no random.org. Material externo
  auditado em 27/12/2026; SVG da miniatura escrito aqui no mesmo formato.
  No 3D, a miniatura com foto contra-inclina (scaleY 1,27) para ficar em pé.

Licenças conferidas: pacote oficial Savage Pathfinder (Foundry/Roll20) é pago e
a Fan License da Pinnacle exclui cenários e propriedades licenciadas, por isso
nenhuma textura, arte ou texto oficial foi copiado. Gravewright é GPL-3.0-only
e precisa de servidor; sem valor agregado para o celular, nada foi copiado dele.

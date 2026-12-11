# Órbita para Komari Monitor

Tema com modo escuro, ondas de partículas em Three.js e seletor de idioma com **PT**, **EN** e **中文**.

![Prévia do tema Órbita](preview.png)

## Instalação

Baixe o ZIP na [release mais recente](https://github.com/Alpak-AI/komari-orbita/releases/latest). No painel administrativo do Komari, envie o arquivo na seção **Temas** e ative **Órbita**.

## Desenvolvimento

Use Node.js 22 ou mais recente. Copie `.env.example` para `.env.local` e ajuste `NEXT_PUBLIC_API_TARGET` para a URL do seu servidor Komari.

```bash
npm ci
npm run dev
```

Use `npm run build` para gerar `dist/`. O pacote de instalação inclui `dist/`, `komari-theme.json` e `preview.png`.

O tema é baseado no [Komari Next](https://github.com/tonyliuzj/komari-next) de Tony Liu e distribuído sob a [licença MIT](LICENSE). A documentação original está no projeto de origem.

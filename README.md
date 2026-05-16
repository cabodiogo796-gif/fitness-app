# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Configuração do Firebase

Este projeto agora usa variáveis de ambiente para configurar o Firebase. Copie o arquivo `.env.example` para `.env` e preencha os valores com as informações do seu projeto Firebase.

Exemplo:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Em seguida, reinicie o servidor de desenvolvimento.

## Publicação

Este projeto pode ser publicado usando GitHub Pages. Para preparar e publicar:

1. Instale o Node.js e npm no seu sistema.
2. No terminal, execute:
   - `npm install`
   - `npm run build`
3. Suba o projeto para um repositório GitHub.
4. O GitHub Actions já está configurado em `.github/workflows/deploy.yml` para publicar o conteúdo de `dist/` automaticamente quando você fizer push para a branch `main` ou `master`.

Se você quiser publicar em Vercel, Netlify ou Cloudflare Pages, use o comando `npm run build` e a pasta `dist/` como diretório de publicação.

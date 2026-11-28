# Dragon RPG · ATLAS 1.0.1

App de RPG de texto para celular. Publicação automática pelo GitHub Actions na branch `main`.

**Site esperado:** https://meliinor.github.io/meli/

## Atualização

Sempre que arquivos do aplicativo são enviados para `main`, o workflow `Publicar ATLAS no GitHub Pages` tenta republicar automaticamente o site. Atualize a aba do navegador para carregar a versão mais recente.

## Dados e Gemini

- Personagens, fichas, cenas e históricos são salvos localmente no navegador e **não** são sincronizados entre aparelhos.
- Dados do antigo `localhost` não migraram automaticamente: importe no site público um backup JSON exportado pelo aplicativo antigo.
- Não comite chaves de IA. Em GitHub Pages, a chave fornecida na tela de configurações do app fica somente no navegador local, e as requisições são enviadas diretamente ao Google Gemini. Isso exige uma chave pessoal e conexão com a API; evite usar uma chave sem restrições de quota.
- `server.py` intencionalmente não é publicado: o servidor Python é utilizado apenas pelo modo localhost.

## Segurança

O site público expõe o código-fonte da aplicação, **não** as fichas e cenas guardadas no seu `localStorage`. Não cole dados privados no repositório.

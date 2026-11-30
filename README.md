# Zeratta · Catálogo CJ Dropshipping USA/USD

Catálogo público: https://paulozeratta.github.io/zeratta-catalog/  
Calculadora de precificação: https://paulozeratta.github.io/zeratta-catalog/precificacao/  
Planilha mestre: https://docs.google.com/spreadsheets/d/1VK3Q6wIYbjOpqsS1RhyD7mqwmraLlegehcPAQKDg_RA/edit

## Estado da sincronização — 30/11/2026

A sincronização foi auditada contra as abas originais da planilha e a loja Shopify conectada da Zeratta.

| Fonte | Registros |
|---|---:|
| Fall/Winter | 188 links CJ |
| Accs | 147 links CJ |
| Summer | 0 |
| Total CJ | 335 IDs únicos, sem duplicações |
| Excluídos por regra Zeratta | 2 |
| Catálogo HTML | 333 produtos elegíveis |
| Shopify | 244 produtos ativos |
| Vínculos CJ ↔ Shopify confirmados | 185 |
| CJ pendentes de vínculo | 148 |
| Shopify sem origem CJ confirmada | 59 |

### Abas de conciliação na planilha

- **CJ Sync:** um registro por URL CJ, com origem, categoria, ID, status Shopify e os três acessos: Zeratta Admin, Link CJ e Link Zeratta.
- **Shopify Sync:** todos os 244 produtos ativos da Shopify, com links Admin e loja; o link CJ aparece quando a correspondência foi confirmada.
- As abas originais Fall/Winter, Accs e Summer foram preservadas. Os cabeçalhos de contagem foram atualizados.

### Critérios de correspondência

1. Registros existentes: Shopify ID e handle conferidos com a loja atual.
2. Novos registros: correspondência apenas quando o slug CJ e o título Shopify são exatamente iguais após normalização.
3. Não são criados vínculos por semelhança aproximada de título.
4. Os 2 IDs excluídos continuam bloqueados para reimportação.
5. Um registro antigo sem produto correspondente na Shopify permanece sinalizado como REMOVIDO, com os links Admin e Loja desativados.

### Pendências identificadas

- Os 147 links de acessórios da aba Accs ainda precisam de uma chave de conciliação CJ confiável.
- Há 59 acessórios ativos na Shopify sem origem CJ confirmada.
- Um produto antigo da categoria SWEATER não foi localizado na Shopify atual.
- Os fretes e custos não foram inventados nem preenchidos.
- Nenhum produto foi criado, editado ou excluído na Shopify nesta auditoria.

### Atualizações futuras

A planilha é privada. O catálogo público não pode ler todas as abas automaticamente sem autorização OAuth/API. Para atualizar a base pelo painel, exporte os CSVs **Fall/Winter** e **Accs** e selecione os dois arquivos juntos; **Summer** é opcional. O importador bloqueia a publicação de uma única aba para evitar apagar registros das demais. Depois, publique no GitHub.

O arquivo de dados atual é `data/products.js`; a lógica de importação múltipla fica em `data/cj-sync.js`. A interface sempre apresenta os três botões solicitados, desativando os links que ainda não têm correspondência verificada.


Relatório detalhado da auditoria: [reports/sync-2026-11-30.md](reports/sync-2026-11-30.md).

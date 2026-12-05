# Floricultura — Flora & Afeto

Aplicação de e-commerce para floricultura, construída com Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL Neon e Prisma ORM. O projeto está preparado para desenvolvimento local, GitHub e deploy na Vercel. Nenhum repositório, commit ou deploy foi criado.

## Requisitos
- Node.js 20.9+ (recomendado Node 22 LTS)
- npm 10+
- Conta Neon com banco PostgreSQL
- Git e Antigravity

## 1. Instalação

```bash
npm install
cp .env.example .env
```

No Windows PowerShell, use `Copy-Item .env.example .env`.

## 2. Neon PostgreSQL
1. Crie um projeto e um banco no Neon.
2. Copie a connection string **pooled** (host normalmente contém `-pooler`) para `DATABASE_URL`.
3. Copie a connection string **direct** para `DIRECT_URL`.
4. Mantenha `sslmode=require`. A string pooled pode incluir `pgbouncer=true`.
5. Gere um segredo para `AUTH_SECRET` com `openssl rand -base64 32` (ou outro gerador criptograficamente seguro com pelo menos 32 caracteres).
6. Ajuste `NEXT_PUBLIC_APP_URL` para `http://localhost:3000` localmente.

Não publique `.env` no GitHub. O `.env.example` contém apenas valores ilustrativos.

## 3. Banco, migrações e dados iniciais

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
```

O seed cria categorias, alguns produtos iniciais e um administrador. Configure `SEED_ADMIN_EMAIL` e `SEED_ADMIN_PASSWORD` no `.env` antes de executar o seed. Altere a senha inicial imediatamente após o primeiro acesso. Para produção, aplique migrações com `npm run db:deploy` e não execute `migrate dev`.

## 4. Executar localmente

```bash
npm run dev
```

Abra http://localhost:3000. A rota `/api/health` verifica a conectividade do banco.

## 5. Áreas implementadas
- Loja pública, catálogo, categorias, busca por nome, página de produto e destaques.
- Carrinho persistido no navegador.
- Cadastro e login com hash bcrypt e sessão JWT em cookie HttpOnly.
- Checkout com endereço, data/período, observações e método de pagamento.
- Criação transacional de pedido, validação de estoque e movimentação de estoque.
- Conta do cliente e histórico de pedidos.
- Painel administrativo protegido por papel ADMIN: visão geral, cadastro de produtos, estoque, pedidos/status, clientes e relatórios.
- Endpoint de saúde do banco.

## 6. Vercel
1. Faça os commits e envie o repositório ao GitHub usando o Antigravity.
2. Na Vercel, importe o repositório GitHub. Framework preset: Next.js.
3. Configure `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET` e `NEXT_PUBLIC_APP_URL` nas variáveis de ambiente de Production, Preview e Development conforme necessário.
4. Build command: `npm run build` (já executa `prisma generate`).
5. Antes do primeiro deploy com schema novo, execute `npm run db:deploy` apontando `DIRECT_URL` para o banco Neon de produção. Pode ser executado localmente com o `.env` de produção ou em etapa de release controlada.
6. Faça o deploy pela Vercel. Não inclua credenciais no código.

## 7. Segurança e operação
- Sessão em cookie `HttpOnly`, `SameSite=Lax` e `Secure` em produção.
- Senhas com bcrypt (12 rounds).
- Validação de payloads com Zod e autorização ADMIN nas rotas administrativas.
- Valores e totais são recalculados no servidor a partir do banco; o navegador não define preços.
- Baixa de estoque e criação de pedido ocorrem na mesma transação.
- A connection string pooled é usada em runtime e a direct em migrações.

## 8. Integrações que exigem configuração comercial
O checkout registra o pedido e permite selecionar PIX, cartão ou dinheiro, mas **não captura pagamentos automaticamente**. Para cobrar online, escolha um gateway (ex.: Mercado Pago ou Stripe), crie credenciais, configure webhooks assinados e implemente a confirmação idempotente do pagamento antes de marcar `PaymentStatus.PAID`. O frete está inicialmente como R$ 0,00; defina área atendida, tabela de taxas e regras de entrega antes de vender. Configure também telefone, identidade da loja, política de privacidade, termos, política de troca e canais reais de atendimento.

## 9. Comandos úteis

```bash
npm run typecheck
npm run lint
npm run build
npm run db:studio
```

## Estrutura

```text
src/app/                 Rotas, páginas e API
src/components/          Componentes reutilizáveis
src/lib/                 Prisma, autenticação e utilitários
prisma/schema.prisma     Modelo relacional
prisma/migrations/       Histórico de migrações
prisma/seed.ts           Dados iniciais
.env.example             Variáveis documentadas
```

## Limitações conhecidas desta primeira entrega
- Integração de pagamento, webhook, cálculo real de frete, notificações transacionais e recuperação de senha ainda precisam ser conectados a provedores escolhidos pela floricultura.
- Gestão de categorias, edição/exclusão avançada de produtos e ajuste manual de estoque podem ser incrementados em uma próxima iteração.
- A loja usa imagens públicas do Unsplash como conteúdo inicial; substitua por fotos licenciadas dos produtos reais.

## Direção visual e experiência comercial
A interface pública foi atualizada para uma identidade original premium **Flora & Afeto**, com verde-oliva, verde-sálvia, off-white, bege e dourado discreto. A organização da loja usa padrões comuns de e-commerce (busca, navegação por categoria, vitrine, filtros e cards), sem copiar marca, código, textos ou imagens proprietárias de qualquer referência.

### Recursos de loja nesta versão
- Cabeçalho responsivo com busca, acesso à conta, favoritos, contador de carrinho e navegação por categorias.
- Página inicial editorial com banner, categorias, produtos em destaque, ofertas, ocasiões, diferenciais e inscrição na newsletter.
- Catálogo com busca, categorias, filtros combináveis por ocasião, tipo de flor, cor, preço e tipo de presente, além de ordenação.
- Favoritos persistidos no navegador e cards conectados aos dados do PostgreSQL.
- Consulta de CEP com validação de região e taxa de entrega baseada em faixas cadastradas na tabela `DeliveryZone`.
- Newsletter com persistência no PostgreSQL.

### Configuração obrigatória das entregas
A consulta de CEP não inventa cobertura. Para habilitar uma região, cadastre no banco uma `DeliveryZone` com nome, CEP inicial/final (somente 8 dígitos), taxa, antecedência mínima e horário limite para entrega no mesmo dia. Use Prisma Studio (`npm run db:studio`) ou crie uma tela administrativa de zonas antes da operação comercial. Sem zonas ativas, o sistema informa que o CEP ainda não está coberto. Os prazos calculados são estimativas operacionais; cadastre regras reais e dias sem entrega antes de aceitar pedidos.

### Campos para filtros de catálogo
O modelo `Product` possui `flowerType`, `color`, `occasion` e `giftType`. Preencha esses campos ao cadastrar produtos para que os filtros correspondentes retornem resultados. Os valores são comparados com os identificadores usados no catálogo. O filtro de disponibilidade por data deve ser considerado em conjunto com a consulta de CEP; disponibilidade de estoque não substitui confirmação de rota.

### Observações comerciais ainda necessárias
- Definir a cidade, endereço, telefone, WhatsApp, e-mail e redes sociais reais da floricultura.
- Configurar zonas e calendário de entrega, incluindo feriados, capacidade diária, horário de corte e datas bloqueadas.
- Escolher e integrar gateway de pagamento com webhooks assinados. O checkout existente ainda registra pedidos sem capturar pagamento.
- Definir regra de frete, política de troca, privacidade, termos e textos legais.
- Substituir imagens de demonstração por fotografias próprias/licenciadas e validar direitos de uso.
- A página de categorias e os produtos usam URLs legíveis. Páginas locais indexáveis devem ser criadas somente após configurar cidades/faixas reais, conteúdo original útil e disponibilidade comprovada; não gerar páginas locais vazias.

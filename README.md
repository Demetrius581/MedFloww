# MedFlow — Gestão de Clínicas

Aplicação web responsiva para gestão de clínicas, desenvolvida com React, TypeScript, Vite, Tailwind CSS, Supabase, TanStack Query e Zustand.

## Funcionalidades
- Dashboard e páginas de pacientes, médicos, consultas, salas e convênios
- Login, criação de conta e recuperação de senha via Supabase Auth
- CRUD com persistência no Supabase nas páginas de cadastro reutilizáveis
- Modo demonstração com dados locais do navegador
- TanStack Query para consulta, atualização e invalidação de dados
- Zustand para estado global de sessão e modo de demonstração
- Políticas RLS no banco e restrições de integridade para consultas

## Equipe
- Demetrius de Moura
- James Emanoel
- Thawana Dantas

> Cada integrante deve manter commits próprios e registrar no material de apresentação as funcionalidades que realmente implementou. Não atribua contribuições ou commits a alguém sem confirmação.

## Banco de dados Supabase

O esquema inicial está em `supabase/migrations/001_initial_schema.sql`. A migração seguinte torna o CPF opcional e insere registros fictícios para a demonstração:

`supabase/migrations/002_optional_cpf_and_seed.sql`

**Para habilitar o banco no projeto publicado, execute os arquivos SQL na ordem indicada pelo SQL Editor do Supabase.** A aplicação não executa migrações automaticamente. Os registros iniciais são fictícios e servem apenas para apresentação acadêmica.

### Configuração local
1. Requer Node.js 20 ou superior.
2. Execute `npm install`.
3. Copie `.env.example` para `.env.local` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
4. Execute `supabase/migrations/001_initial_schema.sql` e depois `supabase/migrations/002_optional_cpf_and_seed.sql` no SQL Editor do Supabase.
5. Execute `npm run dev`.
6. Valide a compilação com `npm run build`.

## Entrega
- Site publicado: https://med-floww-pzen.vercel.app
- Repositório: https://github.com/Demetrius581/MedFloww
- Vídeo de até 3 minutos com áudio: adicionar o link do YouTube após gravar e publicar.
- PDF de apresentação: entregar pelo Teams junto com o link do repositório e do site.

## Segurança
Nunca publique a chave `service_role` no navegador nem no repositório. Para produção real, revise os papéis, as políticas RLS, a confirmação de e-mail e as regras de criação de contas antes de armazenar dados reais de pacientes.

# MedFlow — Gestão de Clínicas

Aplicação web responsiva para gestão de clínicas, desenvolvida com React, TypeScript, Vite, Tailwind CSS e Supabase.

## Funcionalidades
- Dashboard de gestão clínica
- Cadastro de pacientes, médicos, consultas, salas e convênios
- Autenticação pelo Supabase
- Papéis de acesso e políticas RLS no banco
- Restrições no banco para evitar conflitos de agenda

## Requisitos
- Node.js 20+
- Projeto Supabase

## Configuração local
1. `npm install`
2. Copie `.env.example` para `.env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
3. Execute `supabase/migrations/001_initial_schema.sql` no SQL Editor do Supabase.
4. Rode `npm run dev`.
5. Para validar o projeto, rode `npm run build`.

## Estrutura
- `src/components/`: componentes reutilizáveis e layout
- `src/pages/`: dashboard, login e módulos de gestão
- `src/lib/`: cliente Supabase e utilitários
- `src/types/`: tipos do banco
- `supabase/migrations/`: schema SQL, índices, triggers e políticas RLS
- `docs/DEPLOY.md`: orientações de publicação

Nunca publique a chave `service_role`. Revise o fluxo de criação do primeiro administrador e as políticas RLS antes de produção.

## Equipe
Demetrius de Moura, James Emanoel e Thawana Dantas.

# Publicação

## Vercel
1. Envie o repositório para o GitHub.
2. Importe o projeto na Vercel.
3. Defina `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` nas variáveis de ambiente de Preview/Production.
4. Faça o deploy.

## Antes de produção
- Desative signups públicos em Supabase Auth.
- Confirme que o primeiro usuário criado é o administrador.
- Revise RLS com uma conta não autorizada.
- Ative MFA e backups, defina política de retenção e canal de atendimento LGPD.
- Configure domínio e HTTPS.
- Faça revisão de segurança e testes de concorrência para agendamento.

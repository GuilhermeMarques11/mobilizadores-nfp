# Mobilizadores NFP - Plataforma de Gestão e Repasses

Plataforma completa para gestão de mobilizadores e automação do processamento de comissões da Nota Fiscal Paulista (NFP).

[🚀 **Acesse o projeto ao vivo aqui**]([https://seu-link-na-vercel.vercel.app](https://mobilizadores-nfp.vercel.app/))
*Acesso de teste de Administrador: `admin@teste.com` | Senha: `1234567`*
*Acesso de teste de Mobilizador: `mobilizador@teste.com` | Senha: `1234567`*

---

## Sobre o Projeto
Este sistema foi desenvolvido para resolver um problema real de negócio: a gestão manual (e suscetível a erros) de cadastros de mobilizadores e o cruzamento de dados da Nota Fiscal Paulista para o cálculo de repasses. 

A aplicação possui dois grandes pilares:
1. **Gestão de Pessoas:** Fluxo de cadastro, aprovação, assinatura de contrato e controle de roles (Mobilizador vs. Admin).
2. **Motor NFP:** Um sistema que recebe relatórios `.csv`, normaliza os dados, cruza com os CPFs aprovados na base e calcula os repasses da comissão.

---

## Funcionalidades Principais

### Para o Mobilizador
- Cadastro e fluxo de onboarding com assinatura de termo de adesão.
- Painel exclusivo para cadastro de novos CPFs.
- Acompanhamento de status dos CPFs cadastrados (Pendentes, Aprovados, Rejeitados).

### Para o Administrador
- **Gestão de Mobilizadores:** Aprovação de contas, rejeição e promoção a administrador.
- **Base Geral de CPFs:** Auditoria e aprovação dos CPFs enviados pelos mobilizadores.
- **Motor NFP (Upload de CSV):** Upload do arquivo da Nota Fiscal Paulista, processamento automático e geração de prévia de repasses (20% sobre os créditos).
- **Histórico de Lotes:** Consulta de lotes processados de forma "congelada" (imutável) para fins de auditoria e prestação de contas.

---

## Stack e Arquitetura Técnica
- **Frontend:** Next.js 16 (App Router), React Server Components, TypeScript, Tailwind CSS e Shadcn/UI.
- **Backend & Banco de Dados:** Supabase (PostgreSQL), Row Level Security (RLS) e Server Actions.
- **Autenticação:** Supabase Auth

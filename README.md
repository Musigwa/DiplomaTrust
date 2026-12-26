# DiplomaTrust (working name)

Consent-based verification of Rwandan diplomas for foreign credential evaluators, on Ethereum Sepolia.

> Work in progress for ITLBT801.

## Setup

Use Node.js 22 and pnpm 10.29.3:

```bash
pnpm install --frozen-lockfile
pnpm approve-builds
```

Copy `.env.example` to `.env` and fill in local throwaway Sepolia credentials. Never commit `.env`.

## Commands

```bash
pnpm dev
pnpm compile
pnpm test:web
pnpm test:contracts
pnpm build
pnpm test
```

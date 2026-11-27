# GOVUK-style Express with Typescript Template

This template is heavily based on MoJ's [Legal Aid Agency - Express with TypeScript template (ETT)](https://github.com/ministryofjustice/laa-express-typescript-template)

Code has been reorganised and additions have been made:

 - Non-GOVUK branding
 - Templates for form pages & specific question pages
 - Cookie consent mechanisms & a Cookies page

## Technical documentation

[TBC](#)

## Get started

### Prerequisites

 - node stable version 26.13.x
 - pnpm version 12.21.0
 - nvm

#### Installing Node & pnpm

This project pins pnpm 12.21.0 in the packageManager field of package.json. Corepack uses that pin to select the correct pnpm version. Node.js 26 does not bundle Corepack, so you may need to install Corepack separately before following these steps:

#### 1. Install the correct Node version with nvm

```sh
nvm install
```

#### 2. Enable corepack

```sh
corepack enable
```

#### 3. Install dependencies

```sh
pnpm install
```

### Run the application

#### Set your local environment variables

Create your local `.env` from the template file:

```sh
cp .env.example .env
```

#### Run in dev mode

```sh
pnpm dev
```

#### Install deps, build and run for production

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

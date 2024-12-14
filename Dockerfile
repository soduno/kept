# One image for the whole workspace: compose.prod.yml runs the API, the frontend and the
# migrations from it with different commands. Dev dependencies stay in, since the Prisma CLI
# (migrations) needs them.
FROM node:24-slim

ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable

WORKDIR /app

COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api/package.json apps/api/
COPY apps/frontend/package.json apps/frontend/
COPY packages/contracts/package.json packages/contracts/
COPY packages/db/package.json packages/db/
RUN pnpm install --frozen-lockfile

COPY . .

# Next.js writes its rewrites into the build, so the address the frontend proxies /api to is
# fixed here: the api service on the compose network. turbo.json passes it through to the build.
ARG API_PROXY_TARGET=http://api:4000
ENV API_PROXY_TARGET=$API_PROXY_TARGET
# "Prøv demo" is shown or hidden at build time; compose.prod.yml passes it from .env.
ARG NEXT_PUBLIC_DEMO_LOGIN=false
ENV NEXT_PUBLIC_DEMO_LOGIN=$NEXT_PUBLIC_DEMO_LOGIN
ENV NEXT_PUBLIC_API_URL=/api
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm build

ENV NODE_ENV=production
CMD ["pnpm", "--filter", "@kept/api", "start"]

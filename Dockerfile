FROM node:23.7.0-bookworm-slim

WORKDIR /app

# Add pkh mng
RUN corepack enable && corepack prepare pnpm@latest --activate

COPY ./app/package.json ./app/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY ./app .
RUN pnpm build

# イメージは本番用のサーバー（next start）で動かす。開発サーバーは compose.yaml から起動する
CMD ["pnpm", "start"]

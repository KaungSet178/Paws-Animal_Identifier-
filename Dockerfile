# Stage 1: Generate Prolog knowledge base from canonical CSV/JSON data
FROM node:22-bookworm-slim AS prolog-gen
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY data/ ./data/
COPY scripts/generatePrologKnowledge.js ./scripts/generatePrologKnowledge.js
RUN node scripts/generatePrologKnowledge.js

# Stage 2: Build the React + Vite frontend
FROM node:22-bookworm-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 3: Production runtime with Node.js + SWI-Prolog
FROM node:22-bookworm-slim AS runtime
RUN apt-get update \
  && apt-get install -y --no-install-recommends swi-prolog-nox ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY backend/package*.json ./backend/
RUN npm --prefix backend ci --omit=dev

COPY data/ ./data/
COPY prolog/ ./prolog/
COPY --from=prolog-gen /app/prolog/generated/mammal_traits.pl ./prolog/generated/mammal_traits.pl
COPY backend/ ./backend/
COPY --from=frontend-build /app/frontend/dist ./frontend/dist

ENV NODE_ENV=production
ENV PORT=10000
EXPOSE 10000

CMD ["node", "backend/src/server.js"]

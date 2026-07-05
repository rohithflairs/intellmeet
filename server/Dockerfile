# ── Build stage ──────────────────────────────────────────────
FROM node:22-alpine AS build
WORKDIR /app/server
COPY server/package.json ./
RUN npm install
COPY server/tsconfig.json ./
COPY server/src ./src
RUN npm run build

# ── Production stage ─────────────────────────────────────────
FROM node:22-alpine AS prod
WORKDIR /app/server
ENV NODE_ENV=production
COPY server/package.json ./
RUN npm install --omit=dev && npm cache clean --force
COPY --from=build /app/server/dist ./dist
EXPOSE 5000
USER node
CMD ["node", "dist/index.js"]

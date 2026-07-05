# ── Build stage ──────────────────────────────────────────────
FROM node:22-alpine AS build
WORKDIR /app/client
COPY client/package.json ./
RUN npm install
COPY client/ ./
# Bake in the backend URL at build time (Vite inlines VITE_* vars).
ARG VITE_API_URL=http://localhost:5000
ARG VITE_SOCKET_URL=http://localhost:5000
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_SOCKET_URL=$VITE_SOCKET_URL
RUN npm run build

# ── Serve stage (static via nginx) ───────────────────────────
FROM nginx:alpine AS prod
COPY client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/client/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

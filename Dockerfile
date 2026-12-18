# syntax=docker/dockerfile:1
# Chat with Gaurav — one image: Vite frontend built as static files, served same-origin by the
# Express + Socket.IO API (server.js serves ../frontend/dist when NODE_ENV=production).

FROM node:22-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
# VITE_API_URL / VITE_SOCKET_URL are intentionally unset: the bundle falls back to "/api" and "/",
# i.e. same-origin, which is how the Express server serves it behind Traefik.
RUN npm run build

FROM node:22-alpine AS backend-deps
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund

FROM node:22-alpine AS runtime
WORKDIR /app/backend
ENV NODE_ENV=production PORT=3000
COPY --from=backend-deps /app/backend/node_modules ./node_modules
COPY backend/ ./
COPY --from=frontend-build /app/frontend/dist /app/frontend/dist
# Build identity read by GET /api/health — proves which artifact is actually serving.
RUN date -u +%Y-%m-%dT%H:%M:%SZ > /app/BUILD_TIME
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]

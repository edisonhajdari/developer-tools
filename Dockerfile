FROM node:20-alpine AS frontend-build
WORKDIR /app

COPY frontend/package*.json ./frontend/
RUN npm --prefix frontend install
COPY frontend ./frontend
RUN npm --prefix frontend run build

FROM node:20-alpine AS backend-build
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY uploads ./uploads
COPY --from=frontend-build /app/frontend/dist ./frontend/dist

FROM node:20-alpine AS runtime
WORKDIR /app
COPY --from=backend-build /app /app
ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "src/server.js"]

# syntax=docker/dockerfile:1.7
FROM node:24-alpine AS build
WORKDIR /app

COPY src/frontend/gymbro-web/package*.json ./
RUN npm ci

COPY src/frontend/gymbro-web/ ./
ARG VITE_API_BASE_URL=http://localhost:8080/api/v1
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
RUN npm run build

FROM nginx:1.27-alpine AS runtime
COPY src/frontend/gymbro-web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80

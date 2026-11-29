# Stage 1: build
FROM node:22-alpine AS build
WORKDIR /app

COPY package*.json .npmrc ./
RUN npm ci

COPY . .
RUN npx nx run jobs:build --configuration=production --output-path=dist/jobs
RUN find /app/dist -maxdepth 3 -name index.html

# Stage 2: serve
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/jobs/browser /usr/share/nginx/html

LABEL org.opencontainers.image.source=https://github.com/reposman33/jobs:latest

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

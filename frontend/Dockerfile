FROM node:18-alpine AS builder

ARG API_URL=https://innovo.pepper.dev.br/api

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN echo "export const environment = { production: true, apiUrl: '${API_URL}' };" > src/environments/environment.ts

RUN npm run build

FROM nginx:alpine

COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

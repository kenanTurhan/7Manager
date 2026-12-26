# ---- Étape 1 : build du front avec Node ----
FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite "grave" VITE_API_URL dans le JS au moment du build.
# Par défaut /api : nginx redirige ensuite vers le backend (même origine, pas de CORS).
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# ---- Étape 2 : on sert les fichiers statiques avec nginx ----
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

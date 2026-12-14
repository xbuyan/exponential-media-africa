FROM node:24-bookworm-slim AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
ARG VITE_API_BASE_URL=https://ema-api-252959640289.europe-west2.run.app
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build


FROM node:24-bookworm-slim AS runtime

WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/server.js ./server.js
COPY --from=build /app/dist ./dist
COPY --from=build /app/firebase-applet-config.json ./firebase-applet-config.json
COPY --from=build /app/scripts/start-production.mjs ./scripts/start-production.mjs

EXPOSE 8080

CMD ["npm", "start"]

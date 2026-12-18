FROM node:22-bookworm-slim AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci --include=dev
COPY client/ ./
RUN npm run build

FROM node:22-bookworm-slim
ENV NODE_ENV=production
ENV PORT=3000
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/src/ ./src/
COPY server/scripts/ ./scripts/
RUN node scripts/create-demo-audio.js
COPY --from=client-build /app/client/dist /app/client/dist
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]

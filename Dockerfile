FROM node:18-alpine AS builder
WORKDIR /app

# Copy project files
COPY . .

# Build frontend
WORKDIR /app/luct-reporting-app
RUN npm install --no-audit --no-fund && npm run build

# Install server dependencies (production only)
WORKDIR /app/Server
RUN npm install --no-audit --no-fund --production

FROM node:18-alpine
WORKDIR /app
ENV NODE_ENV=production

# Copy server and built frontend from builder stage
COPY --from=builder /app/Server /app/Server
COPY --from=builder /app/luct-reporting-app/dist /app/luct-reporting-app/dist

WORKDIR /app/Server

EXPOSE 5000

CMD ["node", "server.js"]

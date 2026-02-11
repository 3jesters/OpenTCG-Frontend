# Frontend Dockerfile
# Multi-stage build for React application

# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies with cache mount for faster builds
RUN --mount=type=cache,target=/root/.npm \
    npm ci --prefer-offline --no-audit --no-fund --silent

# Copy source code
COPY . .

# Build arguments for environment variables
# Default to /api/v1 for nginx proxy approach
ARG REACT_APP_API_BASE_URL=/api/v1
ENV REACT_APP_API_BASE_URL=$REACT_APP_API_BASE_URL

# Serve app at root; use / so asset paths are absolute (/static/...) and work on all routes
ARG PUBLIC_URL=/
ENV PUBLIC_URL=$PUBLIC_URL

# Build the React app
RUN npm run build

# Verify manifest.json was copied to build output
RUN ls -la /app/build/manifest.json || (echo "ERROR: manifest.json not found in build output" && ls -la /app/build/ && exit 1)

# Production stage - serve with nginx
FROM nginx:alpine

# Install wget for health checks
RUN apk add --no-cache wget

# Copy built files to nginx
COPY --from=builder /app/build /usr/share/nginx/html

# Explicitly ensure manifest.json exists (React should copy it, but ensure it's there)
COPY --from=builder /app/public/manifest.json /usr/share/nginx/html/manifest.json

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]

# syntax=docker/dockerfile:1

# ---- Build Stage ----
FROM node:20-alpine AS build
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build argument for API URL (set during docker build)
ARG VITE_API_URL=https://regapp-api.azurewebsites.net
ENV VITE_API_URL=$VITE_API_URL

# Build the app (Vite bakes VITE_API_URL into the JavaScript bundle)
RUN npm run build

# ---- Runtime Stage ----
FROM nginx:alpine AS runtime

# Copy built assets from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy nginx configuration for SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]

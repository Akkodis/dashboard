### STAGE 1: Compile and build angular codebase ###
FROM node:24.23.0-alpine AS build
WORKDIR /usr/local/app

# Install dependencies first so Docker can cache this layer
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Build the application
COPY . .
RUN npm run build

### STAGE 2: Serve app with nginx server ###
FROM nginx:1.31-alpine

# Copy the build output to replace the default nginx contents
COPY --from=build /usr/local/app/dist/fivegmeta /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80
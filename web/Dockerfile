# web/Dockerfile
FROM node:20-alpine

WORKDIR /usr/src/app

# Install deps
COPY package*.json ./
RUN npm ci --no-audit --no-fund

# Copy source
COPY . .

# Expose the Vite dev server port
EXPOSE 5127

# Environment defaults
ENV PORT=5127

# Start Vite dev server and listen on all interfaces so container is reachable.
# This assumes your package.json has "dev": "vite" (typical Vite project).
# The --host and --port flags ensure Vite binds to 0.0.0.0 and the requested port.
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5127"]

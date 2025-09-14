# backend/Dockerfile
FROM node:20-alpine

# Create app directory
WORKDIR /usr/src/app

# Install dependencies first (using package*.json)
COPY package*.json ./
# If you want to use package-lock.json in the image, ensure it's copied as well.
RUN npm ci --no-audit --no-fund

# Copy the rest of the backend source
COPY . .

# Expose the port the app listens on
EXPOSE 4000

# Default env (can be overridden by docker-compose)
ENV NODE_ENV=production
ENV PORT=4000

# Use your start script; ensure package.json has "start": "node src/index.js"
CMD ["npm", "run", "start"]

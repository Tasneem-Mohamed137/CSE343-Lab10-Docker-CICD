ARG NODE_VERSION=22
FROM node:${NODE_VERSION}-alpine

# Use production mode inside the container
ENV NODE_ENV=production

WORKDIR /usr/src/app

# Install production dependencies first (better Docker layer caching)
COPY package*.json ./
RUN npm ci --omit=dev

# Copy application source owned by non-root user
COPY --chown=node:node . .

# Run as non-root user for safety
USER node

# Document the port the server listens on (publish with -p 5000:5000)
EXPOSE 5000

# Start the Express server
CMD ["node", "server.js"]

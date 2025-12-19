FROM node:18-alpine

# Install build dependencies for sqlite3
RUN apk add --no-cache python3 py3-setuptools make g++

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies and rebuild sqlite3 for alpine
RUN npm ci --only=production && \
    npm rebuild sqlite3 --build-from-source

# Copy application source
COPY . .

# Create data and uploads directories
RUN mkdir -p /app/data /app/uploads

# Expose port
EXPOSE 5000

# Start application
CMD ["node", "server.js"]

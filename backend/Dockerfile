FROM node:18-alpine

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application source
COPY . .

# Create data and uploads directories
RUN mkdir -p /app/data /app/uploads

# Expose port
EXPOSE 5000

# Start application
CMD ["node", "server.js"]

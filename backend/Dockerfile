FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies first for better caching
COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci
RUN npx prisma generate

# Copy rest of the code
COPY . .

# Expose port
EXPOSE 3001

# Command to run
CMD ["npm", "start"]

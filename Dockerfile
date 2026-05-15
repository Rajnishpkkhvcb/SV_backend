# Use official Node.js image
FROM node:20-slim

# Create app directory
WORKDIR /usr/src/app

# Install openssl for Prisma
RUN apt-get update -y && apt-get install -y openssl

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm install

# Generate Prisma client
RUN npx prisma generate

# Copy application source
COPY . .

# Expose the port your app runs on (usually 5000 or 8080)
EXPOSE 5000

# Start the application
CMD [ "npm", "start" ]

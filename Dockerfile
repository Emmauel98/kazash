# Use Node.js LTS version
FROM node:22

# Create app directory
WORKDIR /usr/src/app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source code
COPY . ./

# Expose port
EXPOSE 4000

# Start app
CMD ["npm", "run", "dev"]

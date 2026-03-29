FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Setting the command to start the server
EXPOSE 5000
CMD ["npm", "start"]

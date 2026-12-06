FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=development

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma/
COPY prisma.config.ts ./
RUN DATABASE_URL="mysql://placeholder:placeholder@localhost:3306/placeholder" npx prisma generate

COPY . .

EXPOSE 4000

CMD ["node", "--watch", "src/index.js"]

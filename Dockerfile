FROM oven/bun:1
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY public ./public
EXPOSE 3000
CMD ["bun", "run", "start"]

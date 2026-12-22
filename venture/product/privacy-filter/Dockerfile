# The privacy filter as a Cloudflare Container beside the Worker. WRITTEN, NOT BUILT OR RUN YET: Containers need the Workers
# Paid plan. Run ./fetch-weights.sh first, so the weights (about 917 MB) are in the image and nothing is downloaded at start.
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY weights ./weights
# Inside the container only: Cloudflare gives a container no public address, and only our Worker is bound to it.
ENV HOST=0.0.0.0 PORT=8080 NODE_ENV=production
USER node
EXPOSE 8080
CMD ["node", "src/server.ts"]

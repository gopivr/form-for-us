# Express API from frontend/server. Build context: frontend/.
FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app
# RDS requires TLS. Node only trusts the RDS certificate authority with this bundle.
ADD --chmod=644 https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem /usr/local/share/rds.pem
ENV NODE_EXTRA_CA_CERTS=/usr/local/share/rds.pem
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server ./server
USER node
CMD ["node", "server/index.js"]

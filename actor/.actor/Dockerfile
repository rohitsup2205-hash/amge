FROM node:24-alpine
WORKDIR /app
RUN chown node:node /app
COPY --chown=node:node package*.json ./
RUN --mount=type=secret,id=localca if [ -f /run/secrets/localca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/localca; fi; npm ci --fetch-retries=1 --omit=dev --no-audit --no-fund
COPY --chown=node:node main.js audit.js ./
USER node
CMD ["node","main.js"]

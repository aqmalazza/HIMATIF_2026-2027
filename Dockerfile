# Image dasar dikunci dengan digest supaya tidak berganti tanpa disengaja.
FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS dasar
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM dasar AS bangun
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

FROM dasar AS web
# Perbaikan keamanan Alpine dipasang saat build, karena image dasar sering terlambat memuatnya.
# npm tidak dipakai saat situs berjalan, jadi dihapus supaya celahnya tidak ikut terbawa.
RUN apk upgrade --no-cache \
  && rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=bangun /app/.next/standalone ./
COPY --from=bangun /app/.next/static ./.next/static
COPY --from=bangun /app/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD wget -q -O /dev/null http://127.0.0.1:3000/api/health || exit 1
CMD ["node", "server.js"]

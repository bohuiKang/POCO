FROM node:20-alpine   
WORKDIR /app
COPY poco-client/package*.json ./
RUN npm install --legacy-peer-deps
COPY poco-client/ .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0"]
FROM node:18-slim AS build

RUN apt-get update && apt-get install -y --no-install-recommends build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev

WORKDIR /usr/src/app


COPY package*.json ./

 
RUN npm install

FROM node:18-slim

WORKDIR /usr/src/app

COPY --from=build /usr/src/app/node_modules ./node_modules


COPY . .


EXPOSE 3000


CMD [ "node", "index.js" ]

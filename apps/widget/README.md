# Bargain Widget
This repo contains both the widget and the widget server. The widget is a preact app that is built and deployed to the widget server. The widget server is a node app that serves the widget to the client. The widget server is deployed to heroku.

## Getting Started

1. Go to widget folder `cd widget`

2. Install dependencies in widget: `npm install`
   if you have any issues with this step, try running `rm -rf node_modules package-lock.json && export NODE_OPTIONS=--openssl-legacy-provider` first then run `npm install` again

2. Run the app: `npm run start`
   This opens the app in your browser at http://localhost:8080. The app will automatically reload if you change any of the source files.

3. You can paste your widget snippet code on /dev/index.html to test


## Build and Deploy

Run `npm run build` in `widget/`. It builds the widget and copies `dist/bargain-widget.js` to `../public/`, which the Express server in this folder serves. Commit and deploy yourself; the build no longer runs git or pushes to Heroku.
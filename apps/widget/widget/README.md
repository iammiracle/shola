# Bargain Widget UI

## Getting Started

1. Install dependencies: `npm install`
   if you have any issues with this step, try running `export NODE_OPTIONS=--openssl-legacy-provider` first then run `npm install` again

2. Run the app: `npm run start`
   This opens the app in your browser at http://localhost:8080. The app will automatically reload if you change any of the source files.

3. You can paste your widget snippet code on /dev/index.html to test


## Build

Run `npm run build` to build the project. The build artifacts(bargain-widget.js) will be stored in the `dist/` directory.

## Deploy
Once you have run `npm run build` you can deploy the widget by copying `/dist/bargain-widget.js` folder to your web server.
Copy the bargain-widget.js file to the widget server repo. https://bitbucket.org/bargain-space/bargain-widget-server/src/master/. Paste to the `public` folder.

Run `git add .` to add the new file to the repo.
Run `git commit -m "add widget"` to commit the new file to the repo.
Run `git push` to push the new file to the bitbucket origin.
Run `git push heroku master` to deploy to heroku. You may need to login to heroku first. `heroku login` and then connect to the heroku app `heroku git:remote -a bargain-widget`
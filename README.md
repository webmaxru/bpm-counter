# BPM Techno - Free Online Real-Time BPM Counter for DJ

<p align="center">
    <img src="public/images/social.png" width="300">
</p>

This is a 3-in-1 project:

1. A real product for DJs to help with identifying BPM (beats per minute) of the track currently playing.
2. A real-world demo and a playground for [Azure Static Web Apps](https://azure.microsoft.com/en-us/services/app-service/static/?ocid=aid3040965) service.
3. Proof of concept for a Progressive Web App (PWA) driven by Workbox-powered service worker.

### Web application (installable, offline-ready)

[BPMTech.no](https://bpmtech.no) - Free Online Real-Time BPM Counter for DJ

### Distribution surfaces

BPM Techno ships on four independent surfaces. Start here for create / update
playbooks, secrets, and how to trigger each release pipeline:

**[`STORE_RELEASES.md`](STORE_RELEASES.md)** — Web (Azure SWA), Microsoft Store,
Apple App Store, Google Play.

### Video demo

[<img src="https://img.youtube.com/vi/o9BIK5QENJU/maxresdefault.jpg" width="300">](https://youtu.be/o9BIK5QENJU)

*(click to watch on YouTube)*

## Flow and resources for the Azure Static Web Apps features demo

### Installation

```shell
git clone https://github.com/webmaxru/bpm-counter.git
cd bpm-counter
npm install

# Installing tools for Static Web Apps and Azure Functions
npm install -g @azure/static-web-apps-cli
npm install -g azure-functions-core-tools@3 --unsafe-perm true
```

### Starting local development server

```shell
# Instead of CRA's "npm start" we use SWA CLI's command to start everything at once
swa start http://localhost:3000 --run "npm start" --api-location ./api
```

Open [http://localhost:4280](http://localhost:4280) in your browser.

### Deploying to Azure

To deploy this project to Azure, you need to fork this repo to your own GitHub account. You will also need an Azure subscription. If you don't have it, you can [get Azure subscription here for free](https://aka.ms/free-azure-pass) with $200 credit.

*Please note, that Azure Static Web Apps service has a [generous free tier](https://azure.microsoft.com/en-us/pricing/details/app-service/static/?ocid=aid3040965) which is enough for many types of the personal projects.*

After you have the repo in your GitHub account, and Azure subscription ready, use an [Azure Static Web Apps extension for Visual Studio Code](https://marketplace.visualstudio.com/items?itemName=ms-azuretools.vscode-azurestaticwebapps) or [Azure Portal](https://portal.azure.com/?feature.customportal=false#create/Microsoft.StaticApp) to create an SWA resource.

<p align="center">
    <img src="public/images/cloud/vscode.gif" height="100">
    - or -
    <img src="public/images/cloud/portal.gif" height="100">
</p>

Use the following parameters:

- App location: **/**
- Api location: **api**
- Output location: **build**

What will happen:

- In a few seconds, you will see the website deployed to Azure with a development URL like *random-word.azurestaticapps.net* ([example](https://mango-mud-0136f961e.azurestaticapps.net/)). You can connect your own custom domain to it using "Custom domain" option in the portal.

<img src="public/images/cloud/domains.png" width="400">

- A GitHub Actions file will be created in `.github/workflows` folder of your repo. Similar to [the one](https://github.com/webmaxru/bpm-counter/blob/main/.github/workflows/azure-static-web-apps-mango-mud-0136f961e.yml) in the original repo.

You are now ready to explore the Azure Static Web Apps features.

### Automatic deployment on code change

1. Do any code change in the application. Something that will be clearly visible on the first page, for example [app name](https://github.com/webmaxru/bpm-counter/blob/main/src/App.js#L70) in the header.
2. Commit and push the changes to `main` branch (or the branch you specified during resource creation).
3. Go to [Actions](https://github.com/webmaxru/bpm-counter/actions) page of your repo to make sure that the workflow is running.

[<img src="public/images/cloud/actions.png" width="400">](https://github.com/webmaxru/bpm-counter/actions)

4. On completion, open your website in a browser, you will see the new version.

**Please note, this is a service worker-driven application, so you will see the prompt to reload the page.**

<img src="public/images/cloud/update.png" width="300">

### Staging environments

You can review pull requests in pre-production environment before they are merged to the main branch.

1. Create a branch for your new feature.

```shell
git checkout -b new-feature
```

Do any code change in the application. Something that will be clearly visible on the first page, for example [change background color](https://github.com/webmaxru/bpm-counter/blob/main/src/index.css#L16).

2. Commit and push the changes to the branch.

```shell
git add .
git commit -m "New feature"
git push origin new-feature
```

3. Go to you GitHub repo page and [create a new Pull Request](https://github.com/webmaxru/bpm-counter/compare/new-feature?expand=1) from the branch.

4. Go to [Actions](https://github.com/webmaxru/bpm-counter/actions) page of your repo to make sure that the workflow is running.

[<img src="public/images/cloud/pr.png" width="400">](https://github.com/webmaxru/bpm-counter/actions)

5. On completion, you will have a new version of the website deployed to Azure to a [new URL](https://mango-mud-0136f961e-2.westus2.azurestaticapps.net/). You can get this URL either from the workflow output on Azure or in the Azure Portal on Environments tab. GitHub Actions bot will also post this URL to your Pull Request [comments](https://github.com/webmaxru/bpm-counter/pull/2).

6. Now, you can run various tests on your new version.

If the new version looks good and you merge this Pull Request to the main (tracked by SWA) branch, the workflow will automatically deploy the new version to this tracked branch and delete staging environment.

<img src="public/images/cloud/environments.png" width="400">

**Please note, staged versions of your application are currently accessible publicly by their URL, even if your GitHub repository is private.**

[🗎 Documentation](https://docs.microsoft.com/en-us/azure/static-web-apps/review-publish-pull-requests?ocid=aid3040965)

### API Using Azure Functions

You can use the [Azure Functions](https://azure.microsoft.com/en-us/services/functions/?ocid=aid3040965) to build your own API for your static web app. The simplest option is using Managed Functions option: all Azure Functions you create in `api` directory will be automatically deployed to the SWA. In this project, we use [`feedback` function](https://github.com/webmaxru/bpm-counter/blob/main/api/feedback/index.js) to gather statistics on correct or wrong BPMs detected.

To test it even without the music playing, you can pass a "hardcoded" BPM value to the application: [by using bpm parameter](https://bpmtech.no/?bpm=120). How to test it:

1. Click "Start listening" button.
2. Click "Thumbs up" button.
3. Check the network POST request made to `https://bpmtech.no/api/feedback` endpoint and its response.

How to create a new API function:

1. Use "Create HTTP Function" button in VS Code extension.

<img src="public/images/cloud/function.png" width="300">

2. Follow the creation wizard.
3. Write your code.
4. Commit and push the changes to the branch.
5. Your function will be automatically deployed to the SWA.

<img src="public/images/cloud/functions.png" width="400">

[🗎 Documentation](https://docs.microsoft.com/en-us/azure/static-web-apps/add-api?ocid=aid3040965)

### Routing

Azure SWA supports custom routing which allows you to:

- Set up redirects
- Organize navigation fallback for the single-page applications
- Set up custom headers
- Register MIME types
- Define custom pages for HTTP errors
- Protect resources by a role-based access control (RBAC)

You configure the rules in [staticwebapp.config.json](https://github.com/webmaxru/bpm-counter/blob/main/src/staticwebapp.config.json) which you can put anywhere in the application folder of the repo, there is no requirement to put it in the output (public) folder).

How to test it:

1. Go directly to [/about](https://bpmtech.no/about) page. You will see the application, not error 404 because of the [navigation fallback](https://github.com/webmaxru/bpm-counter/blob/main/src/staticwebapp.config.json#L39) rule.
2. Go to [any non-existing resource](https://bpmtech.no/images/nopic.jpg) from the navigationFallback exclude list. You will see the custom 404 error page configured in [this](https://github.com/webmaxru/bpm-counter/blob/main/src/staticwebapp.config.json#L45) rule.
3. Check the response headers. They contain "X-Powered-By: Maxim Salnikov and Azure Static Web Apps" set on [this line](https://github.com/webmaxru/bpm-counter/blob/main/src/staticwebapp.config.json#L59).
4. Go to [/aboutme](https://bpmtech.no/aboutme) page. You will be redirected to [/about](https://bpmtech.no/about) because of [this](https://github.com/webmaxru/bpm-counter/blob/main/src/staticwebapp.config.json#L34) rule.

**Please note, the hosted application is controlled by a service worker. So after the first load, the routing might look not exactly like explained above. To test the app without a service worker, start a new browser session in Private/Incognito mode.**

[🗎 Documentation](https://docs.microsoft.com/en-us/azure/app-service/app-service-web-routing-overview?ocid=aid3040965)

### Authentication

With the help of Azure Static Web Apps, you can protect your application resources with the role-based access control (RBAC). 

Setting up authentication:

1. You specify the role(s) needed to access particular URLs in the [staticwebapp.config.json](https://github.com/webmaxru/bpm-counter/blob/main/src/staticwebapp.config.json) file. There are two built-in roles: `anonymous` (for all users) and `authenticated` (for those who are logged in).
2. If the user tries to access URL without the required role, they will get error 401. You might want to set up a [redirect](https://github.com/webmaxru/bpm-counter/blob/main/src/staticwebapp.config.json#L48) to the login page.
3. To let users log in, you direct users to one of the built-in identity providers (Azure Active Directory, GitHub, Twitter) login pages. For example, [/.auth/login/twitter](https://bpmtech.no/.auth/login/twitter). (You can also create a custom URL for this page using [routing rules](https://github.com/webmaxru/bpm-counter/blob/main/src/staticwebapp.config.json#L22).). The folder `.auth` on your Azure SWA project is built-in, it's so called *system folder* which contains some useful endpoints.
4. After logging in using the selected identity provider and giving consent on sharing personal information (email or user handle), the user will be redirected back to the application. And if the role is correctly set, they will get an access to the requested URL.
5. To give user a custom role (for example, `administrator`), you use "Role management" tab in the Azure Portal. Click on "Invite" button, fill in the form and click "Generate". You will receive a link to send to the user to accept the role.	

<img src="public/images/cloud/invite.png" width="400">

You can manage the users and roles in the "Role management" tab.

<img src="public/images/cloud/role.png" width="400">

6. You can read authenticated user credentials (for example to implement some logic in UI) by sending request to [/.auth/me](https://bpmtech.no/.auth/me) endpoint. To check authentication info of the API calls, you read the `x-ms-client-principal` header in the request. 
7. To log out, you redirect users to [/.auth/logout](https://bpmtech.no/.auth/logout) page.
8. To remove personally identifying information (email or user handle) from the application, you direct users to the link that is related to a particular identity provider: [/.auth/purge/twitter](https://bpmtech.no/.auth/purge/twitter).

Demo:

1. Try to access [/account](https://bpmtech.no/account) page. It's configured to be available only for `authenticated` users by [this rule](https://github.com/webmaxru/bpm-counter/blob/main/src/staticwebapp.config.json#L4).	You will be redirected to the Twitter login page and asked for consent.
2. After logging in with Twitter, you will be redirected back to the application, and now can access [/account](https://bpmtech.no/account) page.
3. Open [/.auth/me](https://bpmtech.no/.auth/me) URL in the separate tab to see the information returned by the server.
4. Log out by going to [/.auth/logout](https://bpmtech.no/.auth/logout) URL.
5. You can repeat the steps above to test the custom role needed to access [/admin](https://bpmtech.no/admin) page. In this case, you need to give the user the role `administrator` as described above.

[🗎 Documentation](https://docs.microsoft.com/en-us/azure/static-web-apps/authentication-authorization?ocid=aid3040965)

## React-only version (no cloud)

In the project directory, you can run:

### `npm run start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

The service worker is not in use in the development environment.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

The production-ready service worker will also be generated.

### Consent, affiliate programs and embed widget

Google Consent Mode v2 defaults (`ad_storage`, `analytics_storage`,
`ad_user_data`, `ad_personalization` = `denied`) are set inline in
`index.html` and via `src/consent.js` before GA4 or AdSense initialize.
That is not a CMP by itself: the owner must enable a Google-certified CMP
(AdSense → Privacy & messaging → European regulations message) so EEA/UK/CH
visitors get a consent choice whose update can grant personalization;
without it tags stay in denied/cookieless mode. In AdSense, also consider
disabling Auto ads anchor/vignette formats and excluding areas around the
tool controls, or turning Auto ads off in favour of the manual units.

Affiliate cards: Amazon Associates is live. Plugin Boutique, Loopmasters
(one shared Post Affiliate Pro account) and Thomann are wired as contextual
cards below the tools but stay hidden until the owner joins each program
and sets the build-time secrets `VITE_AFFILIATE_PLUGIN_BOUTIQUE_ID`,
`VITE_AFFILIATE_LOOPMASTERS_ID` and/or `VITE_AFFILIATE_THOMANN_AFFID`
(each with an optional `*_URL_TEMPLATE` override containing `{id}`; see
`.env.example`). Setting a secret and redeploying enables that merchant;
each card carries its own per-merchant disclosure. Note: the Azure
Static Web Apps workflow must also pass these six `VITE_AFFILIATE_*` values
through in its `env:` block (like the existing `VITE_*` secrets) before the
secrets reach the production build.

`/embed` offers a free tap-tempo iframe widget (`/embed/tap-tempo`, no ads,
affiliate links or analytics) in exchange for a visible backlink to
bpmtech.no. Framing is allowed only for `/embed` and `/embed/tap-tempo`
(`Content-Security-Policy: frame-ancestors *` in
`src/staticwebapp.config.json`); every other route sends
`frame-ancestors 'self'`.

### Advertising providers

The build enables Google AdSense by default. Set `VITE_AD_PROVIDERS` to a comma-separated list of `adsense`, `amazon`, or both to choose the providers loaded by the site. The AdSense publisher ID can be overridden with `VITE_ADSENSE_CLIENT_ID`; an Amazon Ads script URL can be overridden with `VITE_AMAZON_ADS_SCRIPT_URL`.

### For AI agents

[bpmtech.no](https://bpmtech.no) is agent-ready: [/llms.txt](https://bpmtech.no/llms.txt) indexes every page (each also available as Markdown via [/agentprose.json](https://bpmtech.no/agentprose.json)), and the calculators are exposed as typed, read-only [WebMCP](https://webmachinelearning.github.io/webmcp/) tools (`list_bpm_tools`, `calculate_bpm_note_durations`, `convert_bpm_tempo_family`, `calculate_bars_duration`, `convert_bpm_hz`, `calculate_pitch_range`, `calculate_tap_tempo`, `get_tempo_reference` in `public/webmcp-tools.js`), registered on both surfaces of the one evolving specification — the specified `window.toolManager.registerTool` with `naturalLanguageProperties`, and `document.modelContext.registerTool` in the current origin trials in Google Chrome and Microsoft Edge. Live microphone measurement stays a human action.

More by the author: [*Tools, Not Clicks: Building Agent-Ready Websites with WebMCP*](https://webmcp.salnikov.no) (free online; PDF/EPUB on [Gumroad](https://salnikov.gumroad.com/l/tools-not-clicks)), [*The Missing Package Manager*](https://apm.salnikov.no) and [*GitHub Agentic Workflows*](https://aw.salnikov.no) (free), and the [ai-native-dev](https://github.com/webmaxru/ai-native-dev) agent skills.

## About

### Credits

- Real-time BPM detection is based on [realtime-bpm-analyzer](https://www.npmjs.com/package/realtime-bpm-analyzer) library by [David Lepaux](https://github.com/dlepaux)
- BPM detection in the files is based on [bpm-detective](https://www.npmjs.com/package/bpm-detective) library by [Carl Törnqvist](https://github.com/tornqvist/)
- Spectrum analyzer is based [audioMotion-analyzer](https://www.npmjs.com/package/audiomotion-analyzer) library by [Henrique Vianna](https://github.com/hvianna/)

### Author

[Maxim Salnikov](https://twitter.com/webmaxru). Feel free to contact me if you have any questions about the project, PWA, Azure Static Web Apps.

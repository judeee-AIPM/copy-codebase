# BrydgeHQ Dashboard

[![MIT License](https://img.shields.io/github/actions/workflow/status/brydgehq/app-frontend/deploy_staging.yml)](https://github.com/brydgehq/app-frontend/.github/workflows/deploy_staging.yml)

[Preview](http://af336e136fcb145008fb9d47fc371977-614634937.eu-north-1.elb.amazonaws.com/)

## Getting Started

First, ensure you have [docker](https://docs.docker.com/engine/install/) installed

Next, clone the repository

```bash
  git clone git@github.com:brydgehq/app-frontend.git
  cd app-frontend
```

Copy the environment variable

```bash
  cp .env.example .env.development
```

Run this command to start the application

```bash
  make up
```

Visit the app at [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Hot Reloading

Hot reloading is enabled because the container watches for file changes in the mounted source code, ensuring seamless updates during development.

## Translations

- update `/i18n/index.ts` `FILES` array to include name of the newly added json
- update `/i18n/index.d.ts` to include the new directory of the newly added json `en` only

## TODO

- [ ] Fix Date Picker - locale
- [ ] Add countries.json data (supported list only ) - [look up](https://gist.github.com/anubhavshrimal/75f6183458db8c453306f93521e93d37)
- [ ] API setup should manage locale

# AGENTS.md - brasstax Project

This file provides context to AI assistants to ensure they can effectively and safely collaborate on this project.

## Project Overview

`brasstax` is a React-based tax calculation application. It provides several tools for estimating taxes, comparing state taxes, and visualizing tax liabilities with charts.

## Tech Stack

- **Frontend**: React
- **UI Library**: Material-UI (MUI)
- **Charting**: Chart.js
- **Build Tool**: Create React App (`react-scripts`)

## Key Commands

- **Run development server**: `npm start`
- **Run tests**: `npm test`
- **Lint (ESLint + Prettier, .js and .jsx, zero warnings)**: `npm run lint`
- **Format**: `npm run format` (check only: `npm run format:check`)
- **Create production build**: `npm run build` (output is directed to the `docs/` folder)

CI (`.github/workflows/ci.yml`) runs `npm ci`, lint, format check, tests and build on every PR and push to master (it can also be started by hand from the Actions tab). Keep `package-lock.json` in sync with `package.json` so `npm ci` works.

## Project Layout

- `src/components/`: one file per tool page, plus `common/` for shared UI (such as `PageHeader` for the tax pages), `megaCapIpo/` for the IPO visualizer's pure helpers, chart builders and Chart.js plugins, `marriagePenalty/` for the Marriage Penalty tabs, `prop13/` for Prop 13 personas, chart and loophole tab, `estimatedTaxes/` for the Estimated Taxes payment summary panel, `taxRateExplorer/` for the Tax Rate Explorer summary and chart, and `socialSecurity/` for the Social Security page's reference tabs and their static chart config.
- `src/constants/`: enums (`enums.js`), tax rates and chart colors; import from `../constants`. Derived lists such as `FILING_STATUS_VALUES` and `STATE_JURISDICTIONS` live in `enums.js`.
- `src/tools.jsx`: the list of tool pages (label, path, icon). App routes/nav and the landing page cards are built from it, so add new tools there.
- `src/data/`: static data (federal/state/city tax tables, state rules that brackets can't express in `stateTaxRules.js`, what states change for people 65 or older in `stateSeniorRules.js`, state payroll taxes in `statePayrollTaxData.js`, every county's income tax in Maryland and Indiana, plus typical rates, in `countyTaxData.js`, states that treat retirement accounts differently in `retirementStateData.js`, retirement account limits in `retirementAccountData.js`, estimated tax payment rules in `estimatedPaymentRules.js`, presets, Social Security reference data, IPO configs and daily closes in `ipoConfigs.js` / `ipoActuals.js`).
  Yearly tax tables and rules are keyed by tax year (`TABLE[2026]`), and every tax calculation takes `taxYear`. `TAX_YEARS` in `src/constants/taxRates.js` lists the years people can pick. When you add a year, put the income tax changes in a file like `stateTaxData2027.js`, and list states that haven't published everything in `STATES_AWAITING_FIGURES`, which shows a note on the pages.
- `src/taxFunctions.js`: core tax engine; `src/utils/`: formatters, URL param parsing, Chart.js setup.

## Conventions & Style Guide

- **Component Style**: Use functional components with React Hooks. Class components should be refactored when encountered.
- **UI Components**: Use Material-UI components for all UI elements. Avoid custom components for standard elements like buttons, inputs, and selects.
- **URL State**: Page inputs that belong in a shareable link use `useUrlState` from `src/components/common/useUrlState.js` (with `numberParam`/`enumParam`/... parsers and `handleNumberInput` for numeric fields) instead of hand-rolled `useState` + `updateSearchParams` pairs.
- **Copy**: Write in plain words, to "you", and explain a term where it's first used. Tool names use Title Case; everything else (labels, buttons, headings) uses sentence case, except filing statuses and tax names. Avoid "liability", "optimization" and similar jargon where a plain word works, and avoid em dashes.
- **Build Path**: The production build output is configured to the `docs/` directory, not the standard `build/` directory.

## Workflow & User Preferences

- **Development Server**: Do not run `npm start` automatically. Please ask for confirmation first.
- **Building**: Before committing, run `npm run build` to ensure the production assets in `docs/` are up-to-date.
- **Commit Messages**: Prefer concise commit messages.
- **Pushing**: Push changes to the remote repository immediately after a successful commit.

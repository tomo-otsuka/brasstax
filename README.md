# brasstax

**brasstax** is a comprehensive tax estimation tool designed to help users project their annual tax liabilities and understand the impact of various financial scenarios. This static web application, accessible at [tomo-otsuka.github.io/brasstax](https://tomo-otsuka.github.io/brasstax), provides a suite of calculators and visualizations to make tax planning more transparent and manageable.

## Key Features

- **Estimated Taxes:** Project quarterly federal and state tax payments using the annualized income method and prior-year safe harbor rules.
- **Tax Rate Explorer:** Total tax by federal, payroll, capital gains and state, and the tax on your next dollar of wages or long-term gains at and around your income, with optional city income tax.
- **Traditional vs Roth Analyzer:** Compare long-term net purchasing power of Traditional vs. Roth contributions, including reinvested tax savings.
- **Marriage Penalty Calculator:** Compare tax liabilities filing jointly (MFJ) versus as two single filers or filing separately (MFS), including city income tax where it applies.
- **State Tax Comparison:** Compare estimated income, property, and sales tax burdens across all 50 US states and D.C.
- **Bonus Tax Truth:** Compare flat supplemental bonus withholding (22% / 37%) against actual marginal federal income tax liability.
- **Prop 13 Analysis:** Explore California property tax timing asymmetries, revenue-neutral rates, and the commercial transfer loophole.
- **Social Security Claiming Analyzer:** Model claiming ages (62, FRA, 70), break-even ages, cohort ROI, and 2026 Trustees Report solvency projections.
- **Mega-Cap IPOs:** Model index inclusion timelines, float dynamics, and forced passive buying for mega-cap IPOs (SPCX, ANT).

## Tech Stack

- **Frontend:** [React](https://reactjs.org/)
- **UI Library:** [Material-UI (MUI)](https://mui.com/)
- **Charting:** [Chart.js](https://www.chartjs.org/)
- **Build Tool:** [Create React App](https://create-react-app.dev/)

## Getting Started

To run brasstax locally, follow these steps:

1.  **Clone the repository:**

    ```bash
    git clone https://github.com/tomo-otsuka/brasstax.git
    cd brasstax
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm start
    ```
    This will open the application in your default browser at `http://localhost:3000`.

## Available Scripts

- `npm start`: Runs the app in development mode.
- `npm test`: Runs the test suite once non-interactively (`--watchAll=false`).
- `npm run lint`: Runs ESLint and Prettier checks across the codebase.
- `npm run build`: Builds the app for production to the `docs/` folder.

## Deployment

This application is deployed as a static site on GitHub Pages. The production build is configured to output to the `docs/` directory. GitHub Pages is configured to look for the `index.html` file in this directory to serve the application.

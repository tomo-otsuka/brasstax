# brasstax

**Brass Tax** is a set of free calculators for US taxes, retirement, Prop 13 and mega-cap IPOs. Everything runs in your browser. Try it at [tomo-otsuka.github.io/brasstax](https://tomo-otsuka.github.io/brasstax).

## Tools

The tax pages cover 2026 and 2027. Pick the tax year at the top of each one.

- **Estimated Taxes:** How much to pay the IRS or your state by each due date, using the annualized income method and the prior-year safe harbor, with each state's own rules, federal and state deductions and credits for people 65 or older, and county or city tax where the state collects it.
- **Tax Rate Explorer:** Total tax by federal, payroll, capital gains and state, and the tax on your next dollar of wages or long-term gains at and around your income, including the alternative minimum tax and optional city or county income tax.
- **Trad vs Roth:** Which account leaves you with more to spend in retirement, with optional state tax now and in retirement.
- **Marriage Penalty:** Tax filing jointly compared with two single people or two separate returns, with optional city or county income tax.
- **State Tax Comparison:** Estimated income, payroll, property and sales tax in all 50 states and D.C.
- **Bonus Truth:** Federal income tax withheld from a bonus (22%, then 37% over $1M) compared with what you actually owe on it, split by tax bracket.
- **Prop 13 Analysis:** How California property tax depends on when you bought, what the rate would be without Prop 13, and the commercial loophole.
- **Social Security:** Claiming at 62, full retirement age or 70, who gets the most back, and when the trust funds are projected to run out.
- **Mega-Cap IPOs:** When index funds have to buy SpaceX (SPCX) and Anthropic (ANT), and how much.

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

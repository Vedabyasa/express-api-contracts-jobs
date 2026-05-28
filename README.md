# Express API for Contracts, Jobs, Payments, and Admin Analytics

This project provides a RESTful API built with Express.js for managing contracts, jobs, payments, balances and admin reports. 
It includes a simple frontend interface, Postman collection, ESLint configuration and Jest setup for Unit test case coverage.

## Project Structure
hometask-be-template-master/
├── api/
    ├── docs/
        ├── swagger.yaml
├── frontend/
│ └── index.html # A simple Web page to interact with the backend express APIs
├── scripts/
├── src/
    ├── routes/
    ├── controllers/
    ├── middleware/
    ├── tests/
    ├── app.js
    ├── server.js
    ├── model.js
├── eslint.config.cjs
├── Deel_hometask.postman_collection.json
└── README.md
├── package.json

## Getting Started

### Prerequisites

- Node.js >= 16
- npm

## Installation

run `npm install` to install the required packages.

### Set uo

run `npm run seed` to seed the local SQLite database. **Warning: This will drop the database if it exists**. The database will be stored in a local file named `database.sqlite3`.

## Start the Server

run `npm start` to start the local server.
Server will run at: http://localhost:3001

## API Endpoints

All requests require a profile_id header for authorization.
Below is a list of the backend APIs developed as part of this project.

1. **_GET_** `/contracts/:id` - This API returns the contract only if it belongs to the profile making the request.

2. **_GET_** `/contracts` - This API returns a list of contracts belonging to a user (client or contractor). The list contains only non-terminated contracts.

3. **_GET_** `/jobs/unpaid` - This API returns all unpaid jobs for a user (**_either_** a client or contractor), but only for **_active contracts_**.

4. **_POST_** `/jobs/:job_id/pay` - This API is used to pay for a job. A client can only pay if their balance is greater than or equal to the amount due. The payment amount should be moved from the client's balance to the contractor's balance.

5. **_POST_** `/balances/deposit/:userId` - This API is used to deposit money into a client's balance. A client cannot deposit more than 25% of the total of jobs to pay at the time of deposit.

6. **_GET_** `/admin/best-profession?start=<date>&end=<date>` - This API returns the profession that earned the most money (sum of jobs paid) for any contractor who worked within the specified time range.

7. **_GET_** `/admin/best-clients?start=<date>&end=<date>&limit=<integer>` - This API returns the clients who paid the most for jobs within the specified time period. The `limit` query parameter is applied and the default limit is 2.

## Simple Front end web application

A simple web page is created to interact with the backend express APIs.
Path: `frontend/index.html`
To run locally, just open the index.html page in a web browser.
Features:
1. Input to set `profile_id` header
2. Fetch buttons for all the APIs
3. Displays responses in a JSON format

## Postman Collection
To test the endpoints easily, we can import the attached postman collection `Deel_hometask.postman_collection.json`.
Each endpoint requires a `profile_id` header to be set.

## Swagger API Documentation
Swagger UI for the project is available at: `http://localhost:3001/api-docs`
After starting the server, just open `http://localhost:3001/api-docs` to open the swagger doc page.

## Unit testing (using jest)
The unit test cases are written using Jest and are located inside `src/tests/`.
Run `npm run test` to execute the test cases.
A html report for the coverage will be generated inside `coverage/lcov-report/index.html`.
On openning of this html, we can view the complete coverage reprt.

## Linting (using eslint)
Linting for this project is configured using eslint.
A configuration file for eslint is added inside `eslint.config.cjs`.
Run `npm run lint` to generate the eslint report.
Run `npm run lint:fix` to fix the eslint issues automatically.

## Scripts

| Script             | Description                |
| ------------------ | ------------------------   |
| `npm run seed`     | Seed local SQLite database |
| `npm start`        | Start the Express server   |
| `npm test`         | Run Jest test cases        |
| `npm run lint`     | Run ESLint                 |
| `npm run lint:fix` | Auto-fix lint errors       |

## Authorization Header
All requests must include the HTTP header: `profile_id: <id>`
This creates authorization based on user profile (e.g., client or contractor) and allows the backend APIs to run.

## Tech Stack
1. Node.js
2. Express.js
3. CORS
4. Jest (Testing)
5. ESLint (Linting)

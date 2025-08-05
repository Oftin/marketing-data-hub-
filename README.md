# Marketing Data Hub

### Table of Contents

- [Project Description](#project-description)
- [Architecture](#architecture)
- [Technologies](#technologies)
- [Directory Structure](#directory-structure)
- [Prerequisites](#prerequisites)
- [Running the Project](#running-the-project)
- [Environment Variable Configuration](#environment-variable-configuration)
<!-- - [Hosting](#hosting) -->

## Project Description

Marketing Data Hub is an integrated platform for the aggregation and analysis of marketing data, built on a microservices architecture. The main goal of the project is to retrieve data from an external source (Airtable), process it, aggregate it, and display it in an attractive, interactive dashboard.

The platform consists of four main services that communicate with each other using an API Gateway and a message queue (Redis).

#### Based on the files:

- **Airtable Database:** Airtable data serves as the source. The `marketing-data-hub-airtable.jpg` file shows two databases: `Marketing Data Hub` and `Campaigns`, containing data about marketing leads and campaigns.

  - click to see image: [marketing-data-hub-airtable.jpg](assets/images/marketing-data-hub-airtable.jpg)

- **Microservices in action:** The `fresh-vscode-terminals.jpg` and `post-on-leads-endpoint-vscode-terminals.jpg` files show the running Visual Studio Code terminals for each of the microservices (`automation-worker-service`, `api-gateway`, `airtable-platform-api`). You can see logs confirming that the services are running and communicating with each other.

  - click to see image: [fresh-vscode-terminals.jpg](assets/images/fresh-vscode-terminals.jpg)

  - click to see image: [post-on-leads-endpoint-vscode-terminals.jpg](assets/images/post-on-leads-endpoint-vscode-terminals.jpg)

- **Front-end Dashboard:** The `frontend-ui-chrome.jpg` file presents the user interface that displays aggregated data, such as "Total Leads" (12), "Qualified Leads" (3), "Conversion Rate" (25.00%), and campaign details.
  - click to see image: [frontend-ui-chrome.jpg](assets/images/frontend-ui-chrome.jpg)

## Architecture

The project is designed as a collection of loosely coupled microservices, which provides flexibility and ease of scaling:

- **Airtable Platform API**: A service responsible for direct interaction with the Airtable database.
- **Automation Worker Service**: An asynchronous worker that processes data from Airtable, aggregates it, and saves it to a MongoDB database.
- **API Gateway**: A single entry point for the client application, which routes requests to the appropriate backend services.
- **Client Dashboard Service**: A front-end application built with React, which fetches the aggregated data through the API Gateway and displays it in an interactive dashboard.

#### Based on the files:

- **Data flow (from Airtable to API Gateway):**

  - The `marketing-data-hub-airtable.jpg` file shows the raw data about leads and campaigns.

    - click to see image: [marketing-data-hub-airtable.jpg](assets/images/marketing-data-hub-airtable.jpg)

  - `post-on-leads-endpoint-postman.jpg` shows how a new lead is sent to the `POST /api/leads` endpoint on the API Gateway (port `3000`).

    - click to see image: [post-on-leads-endpoint-postman.jpg](assets/images/post-on-leads-endpoint-postman.jpg)

  - `post-on-leads-endpoint-vscode-terminals.jpg` demonstrates how this newly created lead is passed to the `automation-worker-service`, which processes the data, aggregates it, and updates MongoDB. The logs show "Aggregation process successfully saved to MongoDB".
    - click to see image: [post-on-leads-endpoint-vscode-terminals.jpg](assets/images/post-on-leads-endpoint-vscode-terminals.jpg)

- **Redis and Docker:** The `docker.jpg` file shows a running Redis container (`redis-worker`), which acts as a message queue, enabling asynchronous communication between microservices.
  - click to see image: [docker.jpg](assets/images/docker.jpg)

## Technologies

- **Frontend**: React.js, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Communication**: Redis (as a message queue)
- **External API**: Airtable
- **Language**: TypeScript

## Directory Structure

The main project folder `marketing-data-hub` contains four subdirectories:

```
/marketing-data-hub
├── /airtable-platform-api
├── /api-gateway
├── /automation-worker-service
├── /client-dashboard-service
└── /assets  <-- 🟢 all images
```

Each of these directories contains an independent microservice with its own dependencies and a `package.json` file.

## Prerequisites

To run the project locally, you need:

- Node.js (version 16.x or newer)
- npm or yarn
- Docker (recommended for easy setup of Redis and MongoDB databases)
- An Airtable developer account

## Running the Project

### 1. Clone the repository

```bash
git clone https://github.com/YourUsername/marketing-data-hub.git
cd marketing-data-hub
```

### 2. Start Redis and MongoDB (using Docker)

```bash
# Start Redis container
docker run --name redis-worker -p 6379:6379 -d redis

# You can also run a MongoDB container using a similar command:
# docker run --name mongo-db -p 27017:27017 -d mongo
```

#### Based on the files:

- The `docker.jpg` file shows that the `redis-worker` container is running, confirming this section of the instructions.
  - click to see image: [docker.jpg](assets/images/docker.jpg)

### 3. Install dependencies and run each service

Open a new terminal for each service and run:

```bash
cd <service-name>
npm install
npm start
```

#### Automation Worker Service (requires two terminals)

Terminal 1 (API server):

```bash
cd automation-worker-service
npm start
```

Terminal 2 (Worker process):

```bash
cd automation-worker-service
npm run start:worker
```

#### Client Dashboard Service (set port to 4000)

```bash
cd client-dashboard-service
PORT=4000 npm start
```

#### API Gateway

```bash
cd api-gateway
npm start
```

#### Airtable Platform API

```bash
cd airtable-platform-api
npm start
```

Once all services are running, visit: [http://localhost:4000](http://localhost:4000)

#### Based on the files:

- The `fresh-vscode-terminals.jpg` file shows that all four services are running in separate terminals, and the `client-dashboard-service` is running on port `4000`, as per the instructions.

  - click to see image: [fresh-vscode-terminals.jpg](assets/images/fresh-vscode-terminals.jpg)

- The `post-on-leads-endpoint-vscode-terminals.jpg` file shows the same running services, but with additional logs that appeared after sending a new lead.

  - click to see image: [post-on-leads-endpoint-vscode-terminals.jpg](assets/images/post-on-leads-endpoint-vscode-terminals.jpg)

- `frontend-ui-chrome.jpg` presents the website available at `http://localhost:4000` after all services have been successfully launched.
  - click to see image: [frontend-ui-chrome.jpg](assets/images/frontend-ui-chrome.jpg)

## Environment Variable Configuration

Each service should have a `.env` file with the following variables:

```env
AIRTABLE_PAT=patXXXXXXXXXXXXXXXX
AIRTABLE_BASE_ID=appXXXXXXXXXXXXXXXXX
API_GATEWAY_PORT=3000
LEADS_PORT=3002
CAMPAIGNS_PORT=3001
REDIS_URL=redis://localhost:6379
MONGO_URI=mongodb://localhost:27017/marketing-data-hub
```

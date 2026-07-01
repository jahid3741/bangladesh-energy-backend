# Bangladesh Renewable Energy Platform - Backend

An enterprise-grade, secure, and AI-powered backend engine designed to power the Renewable Energy Marketplace and Advisor platform for Bangladesh. This backend system provides seamless user synchronization, robust database administration, catalog management, analytical tracking, and automated AI advisory services.

---

## 1. Project Description
This backend application serves as the core coordinator for the Bangladesh Renewable Energy Platform. It exposes a modular, RESTful API layer that coordinates user authentication (synchronized from Clerk), hierarchical Role-Based Access Control, product/category/brand inventory, monthly analytics aggregations, user bookmarks/reviews, and custom green-energy system recommendations powered by Google Gemini AI.

---

## 2. Features

*   **Clerk Authentication & Webhooks:** Validates incoming JSON Web Tokens (JWT) for secure session checks. Integrates `svix` signature validation to process Clerk webhooks and sync user account lifecycles (`user.created`, `user.updated`, `user.deleted`).
*   **Role-Based Access Control (RBAC):** Restricts route execution based on user hierarchies: `user` (level 1), `manager` (level 2), and `admin` (level 3).
*   **Database Infrastructure:** Utilizes MongoDB Atlas and Mongoose schemas mapping relational populations (e.g. nested Category/Brand references on Products, and Product/User references on Reviews).
*   **Inventory Management:** Complete CRUD capabilities across modular blocks (Categories, Brands, Products).
*   **Engagement Modules:** Allows users to submit product reviews (which automatically recalculate product rating averages) and toggle favorites/bookmarks.
*   **AI Energy Advisor:** Interfaces with the Google Gemini API to recommend customized solar panel capacities, inverter/battery requirements, cost estimations, and local energy-saving advice.
*   **AI Copywriter:** Generates marketing-ready descriptions, bullet features, and meta SEO summaries from raw specifications.
*   **Dashboard Analytics:** Executes complex aggregation pipelines generating category/brand splits and monthly growth curves (users, reviews, blogs, AI usage) optimized for Recharts mapping.
*   **Production Readiness:** Configured with Helmet headers, CORS policies, Winston logging (request traces mapped via Morgan), environment validations (Zod), and structured global exception handlers.

---

## 3. Folder Structure

```text
C:\Projects\milestone-12\bangladesh-energy-backend
├── src/
│   ├── app.ts                  # Express application configuration
│   ├── server.ts               # HTTP server lifecycle and startup bindings
│   ├── config/                 # Environment configurations and SDK client maps
│   │   ├── clerk.ts
│   │   └── env.ts
│   ├── controllers/            # Route controllers parsing inputs and invoking services
│   │   ├── aiController.ts
│   │   ├── authController.ts
│   │   ├── blogController.ts
│   │   ├── brandController.ts
│   │   ├── categoryController.ts
│   │   ├── dashboardController.ts
│   │   ├── favoriteController.ts
│   │   ├── productController.ts
│   │   └── reviewController.ts
│   ├── database/               # Seeder schemas and lifecycle configuration
│   │   ├── connection.ts
│   │   ├── seedRunner.ts
│   │   └── seeds/
│   │       ├── aiHistory.json
│   │       ├── blogs.json
│   │       ├── brands.json
│   │       ├── categories.json
│   │       ├── favorites.json
│   │       ├── products.json
│   │       ├── reviews.json
│   │       └── users.json
│   ├── errors/                 # Standard operational app error definitions
│   │   └── appError.ts
│   ├── helpers/                # Global API format adapters and logger utils
│   │   ├── apiResponse.ts
│   │   └── logger.ts
│   ├── middlewares/            # Request handlers (auth, validations, logs)
│   │   ├── authMiddleware.ts
│   │   ├── errorHandler.ts
│   │   ├── requestLogger.ts
│   │   └── validateRequest.ts
│   ├── models/                 # Mongoose collection models
│   │   ├── aiHistoryModel.ts
│   │   ├── blogModel.ts
│   │   ├── brandModel.ts
│   │   ├── categoryModel.ts
│   │   ├── favoriteModel.ts
│   │   ├── productModel.ts
│   │   ├── reviewModel.ts
│   │   └── userModel.ts
│   ├── repositories/           # Data access abstraction query layers
│   │   ├── aiRepository.ts
│   │   ├── blogRepository.ts
│   │   ├── brandRepository.ts
│   │   ├── categoryRepository.ts
│   │   ├── dashboardRepository.ts
│   │   ├── favoriteRepository.ts
│   │   ├── productRepository.ts
│   │   └── reviewRepository.ts
│   ├── routes/                 # Express API route declarations
│   │   ├── aiRoutes.ts
│   │   ├── authRoutes.ts
│   │   ├── blogRoutes.ts
│   │   ├── brandRoutes.ts
│   │   ├── categoryRoutes.ts
│   │   ├── dashboardRoutes.ts
│   │   ├── favoriteRoutes.ts
│   │   ├── productRoutes.ts
│   │   └── reviewRoutes.ts
│   ├── types/                  # Global TypeScript type overrides
│   │   └── express.d.ts
│   └── validators/             # Zod validation input check rules
│       ├── aiValidator.ts
│       ├── blogValidator.ts
│       ├── brandValidator.ts
│       ├── categoryValidator.ts
│       ├── favoriteValidator.ts
│       ├── productValidator.ts
│       └── reviewValidator.ts
├── .env.example
├── package.json
└── tsconfig.json
```

---

## 4. Installation

1.  **Clone the Repository:**
    ```bash
    git clone <your-repository-url>
    cd bangladesh-energy-backend
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```

3.  **Configure Environment Variables:**
    Copy `.env.example` to `.env` and fill in the values:
    ```bash
    cp .env.example .env
    ```

4.  **Seed the Database (Optional):**
    Populate the MongoDB Atlas database with sample categories, solar products, reviews, and blogs:
    ```bash
    npm run seed
    ```

5.  **Run in Development:**
    Start the ts-node-dev hot reload environment:
    ```bash
    npm run dev
    ```

6.  **Compile & Run in Production:**
    ```bash
    npm run build
    npm start
    ```

---

## 5. Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `PORT` | Yes | Local port binding (defaults to `5000` if omitted). |
| `NODE_ENV` | Yes | Server environment state (`development`, `production`, `test`). |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string. |
| `CLIENT_URL` | Yes | Frontend application address used to configure CORS parameters. |
| `CLERK_SECRET_KEY` | Yes | Clerk secret key credentials used to authenticate request tokens. |
| `CLERK_WEBHOOK_SECRET` | Yes | Clerk webhook signing secret key used to verify svix signatures. |
| `GEMINI_API_KEY` | Yes | Google Gemini API key used to generate advisor reports and descriptions. |

---

## 6. Available Scripts

*   `npm install` - Restores all node dependencies.
*   `npm run dev` - Launches server with hot reloading enabled via `ts-node-dev`.
*   `npm run build` - Compiles TypeScript files into pure JavaScript inside the `/dist` directory.
*   `npm start` - Launches the compiled `/dist/server.js` production application.
*   `npm run lint` - Runs ESLint to check code consistency and code quality.
*   `npm run seed` - Dispatches the seed runner to drop collections and populate Atlas with initial mocks.

---

## 7. API Overview

All routes are prefixed with `/api/v1` in the following modular groups:

*   **Authentication (`/auth`):** Receives Clerk webhook events to sync user registrations.
*   **Dashboard (`/dashboard`):** Exposes overview counts, admin charts, manager analytics, and personal stats.
*   **Categories (`/categories`):** CRUD endpoints for category entries.
*   **Brands (`/brands`):** CRUD endpoints for local and imported brands.
*   **Products (`/products`):** Catalog lookup endpoints supporting search, brand/category filters, pricing sliders, rating averages, sorting, and metadata pagination.
*   **Reviews (`/reviews`):** Submits and modifies ratings. Triggers hooks to update Product average ratings.
*   **Favorites (`/favorites`):** Toggles items inside user bookmark lists.
*   **Blogs (`/blogs`):** Manages guides and policy update entries.
*   **AI Advisor (`/ai`):** Exposes panel recommendations and description copywriter endpoints.

---

## 8. Authentication & Authorization

Authentication is managed via **Clerk**.
1.  **JWT Verification:** Requests to protected endpoints must pass a `Bearer <token>` string inside the `Authorization` header. The global `authenticate` middleware parses the token using the Clerk SDK.
2.  **Clerk Webhooks:** Clerk webhooks transmit events to `/api/v1/auth/webhook`. The endpoint parses raw body signatures using `svix` to securely update user entries inside MongoDB.
3.  **RBAC Middlewares:** Routes are secured using `requireAuth` and `requireRole(...)`. Level boundaries prevent lower roles from accessing superior paths:
    *   `user` (Level 1): Personal stats and reviews.
    *   `manager` (Level 2): Product inventory and review summaries.
    *   `admin` (Level 3): Full metrics control, billing logs, and AI history reviews.

---

## 9. AI Integration

The advisory platform integrates with the **Google Gemini API** (`gemini-1.5-flash` model).

1.  **Renewable Advisor (`POST /ai/recommend`):** Generates optimal off-grid and on-grid solar configurations based on:
    *   `propertyType` (residential, commercial, agricultural, industrial, small-business)
    *   `monthlyElectricityBill` (BDT bill values)
    *   `primaryGoal` (reduce bill, load shedding backup, off-grid independence)
2.  **Copywriter (`POST /ai/generate-description`):** Generates premium product copy and SEO parameters from product details.
3.  **History Logging:** All requests and JSON recommendations are recorded inside the `AiHistory` collection.

---

## 10. Dashboards

Analytical queries are grouped by role to optimize page rendering:
*   **User Dashboard:** Personal counts (favorites bookmarked, reviews written, AI queries executed) and personal monthly activity.
*   **Manager Dashboard:** Catalog charts (product counts grouped by category/brand) and monthly reviews.
*   **Admin Dashboard:** Full analytical access (category/brand product counts, user sign-up trends, blog creation, and monthly AI query runs).

---

## 11. Database

Collections are hosted on **MongoDB Atlas** and structured using **Mongoose**:

*   `users`: Stores user credentials (`clerkId`, `email`, `fullName`, `imageUrl`, `role`, `profile`).
*   `products`: Stores solar products inventory (title, slug, specifications, price, rating average).
*   `categories`: Stores category taxonomies (e.g. Solar Panels, Hybrid Inverters).
*   `brands`: Stores brand manufacturers (e.g. Rahimafrooz, Luminous).
*   `reviews`: Records ratings (1 to 5 stars) and comments.
*   `blogs`: Stores policy updates and guide pages.
*   `favorites`: Maps user bookmarks.
*   `aihistories`: Stores inputs and outputs of advisor queries.

---

## 12. Error Handling

*   **Global Middleware:** Intercepts uncaught operational and server exceptions, formatting details cleanly.
*   **Zod Errors:** Intercepts input parse faults, returning `400 Validation Error` along with target field indicators.
*   **Database Adapters:** Intercepts database faults:
    *   `CastError` $\rightarrow$ Returns `400 Bad Request` (indicating malformed IDs).
    *   `ValidationError` $\rightarrow$ Returns `400 Bad Request` mapping Mongoose schema constraints.
    *   `11000 Duplicate Key` $\rightarrow$ Returns `409 Conflict` (indicating duplicate fields).

---

## 13. Deployment

This backend is ready for deployment on **Render**:
1.  Connect your GitHub repository to Render.
2.  Select **Web Service** with the environment set to **Node**.
3.  Specify the build and start scripts:
    *   Build Command: `npm run build`
    *   Start Command: `npm start`
4.  Populate all required fields under **Environment Variables** (see section 5).

---

## 15. Author

*   **Designed and Developed by:** Md. Jahidul Islam
*   **GitHub:** [Md. Jahidul Islam's GitHub Profile](https://github.com/jahidul-islam)
*   **LinkedIn:** [Md. Jahidul Islam's LinkedIn Profile](https://www.linkedin.com/in/jahidul-islam)
*   **Portfolio:** [Md. Jahidul Islam's Public Portfolio](https://jahidul-islam.me)

---

## 16. License

This project is licensed under the terms of the [MIT License](https://opensource.org/licenses/MIT).

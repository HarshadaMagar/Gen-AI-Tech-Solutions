# Gen AI Tech Solutions

Responsive storefront for paid AI, Data, and Generative AI PDF study materials. The React frontend and Flask API live in separate folders and are connected through the `/api` development proxy.

## Project layout

```text
frontend/                 React + Vite storefront and npm project
  package.json            Frontend scripts and dependencies
  package-lock.json       Locked frontend dependencies
  public/images/          Public images and cover artwork
  src/
backend/                  Flask API, Python dependencies, and private PDF storage
  requirements.txt        Backend dependencies
  api/                    Auth, catalog, cart, orders, admin, contact routes
  services/               Payment and email integrations
  migrations/             Database schema migrations
  tests/                  API and payment tests
.env.example              Backend configuration template
```

## Local development

1. Install Node.js LTS and Python 3.10 or newer.
2. Install backend dependencies into your system Python (no virtual environment):

   ```powershell
   cd backend
   python -m pip install -r requirements.txt
   ```

3. Install frontend dependencies:

   ```powershell
   cd ..\frontend
   npm ci
   ```

4. Copy `.env.example` to `.env` in the project root if it does not exist. Replace the development secrets with unique random values before use beyond a local machine.
5. Start the backend in one terminal:

   ```powershell
   cd backend
   python run.py
   ```

6. Start the frontend in a second terminal:

   ```powershell
   cd frontend
   npm run dev
   ```

   Open the local URL printed by Vite (usually `http://localhost:5173`). Vite proxies `/api` requests to Flask at `http://127.0.0.1:5000`.

The local database defaults to SQLite at `backend/instance/genai.sqlite3`; tables and starter materials and courses are initialized automatically in development. Python Programming is priced at ₹1, the other paid study materials at ₹499 each, and the Full Stack AI Engineering Roadmap is free. The four course products use the prices shown in the storefront. Upload PDFs through the admin dashboard before offering them for sale. Apply committed schema migrations with the command below when updating an existing database. To use MySQL, set `DATABASE_URL` to a SQLAlchemy URL such as `mysql+pymysql://user:password@localhost/genai_tech_solution`.

### Initialize MySQL with Workbench

Open `genai_tech_solution.sql` in MySQL Workbench, connect to your MySQL server, and execute the script (lightning-bolt button). It creates and selects the `genai_tech_solution` database, creates the application tables, records the current migration revision, and inserts the starter catalog. Then set `DATABASE_URL` in the project root `.env` to the same database, for example `mysql+pymysql://your_user:your_password@localhost/genai_tech_solution`, and restart Flask. Uploaded PDFs remain files in `backend/instance/private_uploads`; the SQL script only stores the filename link for the Python PDF already in that folder.

## Payments, PDF access, and email

- Configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` in the private root `.env`. The webhook URL is `/api/payments/razorpay/webhook`.
- Configure SMTP host, port, username, password, sender, and recipient values to enable contact-form notifications.
- PDFs uploaded through the admin dashboard are stored under `backend/instance/private_uploads` and are not publicly served. Users must sign in and have a paid order for paid PDFs; the free roadmap requires sign-in but no order.
- Create an administrator interactively with `python -m flask --app backend.app create-admin` using the system Python where backend requirements are installed.

Do not put backend secrets in `frontend/` or variables prefixed with `VITE_`.

## Database migrations

Apply committed migrations with:

```powershell
python -m flask --app backend.app db upgrade
```

To create a migration after changing models, set `APP_ENV=production` and distinct secret keys for the command, then run `python -m flask --app backend.app db migrate -m "Describe schema change"` and review the generated migration before applying it.

## Validation

```powershell
cd frontend
npm test
npm run build
cd ..
python -m pytest backend\tests
```

Real Razorpay payments and SMTP notifications require provider credentials; automated tests use local SQLite and do not contact either provider.

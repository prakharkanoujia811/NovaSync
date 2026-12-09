# NovaSync

**Nova** — a sudden burst of light; **Sync** — harmony in motion. NovaSync is where scattered expenses find alignment into a balanced, unified whole.

NovaSync is an expense-splitting web application: create groups, add or invite members, log expenses with metadata, choose split rules (equal, exact amounts, or percent), view a group ledger with filtering, and get a **settlement plan** (a reduced set of payments) that tells who should pay whom. It includes a simple **group chat** for contextual discussion.

---

## Features

### Must-have (implemented)

- **Auth & profile** — Register, login, and view your profile and group count on the dashboard.
- **Expense groups** — Create named groups by searching for and picking registered users. Each group must have at least **4 members**. Members are tracked by account id, so two users with the same name are shown as "Alice" and "Alice (2)". Only group members can view or change a group's data; only the creator can delete it.
- **Expenses** — Log amount, **date**, **payer**, participants, **description**, **tags**, and split rule:
  - **Equal** — split equally among all members, or only among the people you tick  
  - **Exact amounts** — assign a specific amount per member  
  - **Percent** — assign a percentage per member  
- **Net balances** — The app computes each participant’s net balance (positive = owed / to receive, negative = owes / to pay) and shows it in the UI.
- **Settlement plan** — Greedy netting reduces the number of transfers needed to settle everyone (at most one fewer than the number of people owing or owed). Result is shown in human-readable form (e.g. “A pays B ₹50.00”) and can be **copied** to share.
- **Group ledger** — Chronological list of expenses per group with **filtering by payer and date range**.
- **Group chat** — Lightweight comments per group for discussion.

### Optional (implemented)

- **Tags** on expenses (comma-separated).
- **Shareable settlement** — Copy settlement instructions to clipboard.

---

## How to run the demo

### Prerequisites

- **Node.js** (v18+)
- **MongoDB** running locally or a connection string in backend `.env`

### Backend

```bash
cd novasync-backend
npm install
cp .env.example .env   # then set MONGO_URI and JWT_SECRET (never commit .env)
npm run dev
```

Server runs at `http://localhost:5000`.

### Frontend

```bash
cd novasync-frontend
npm install
npm run dev
```

App runs at `http://localhost:5173` (or the port Vite shows).

### Reproducing the acceptance demo

1. **Register** a user and log in.
2. **Register at least 3 more users** (e.g. Bob, Charlie, Dave), then **create a group** from the Groups page with at least **4 members**: type 2+ letters of a name in the member box and pick people from the results.
3. Go to **Expenses**, search and **select the group**.
4. **Add several expenses** with **mixed split types**:
   - One **equal** split (e.g. lunch ₹400, paid by Alice).
   - One **by value** (e.g. cab ₹200: Alice 100, Bob 100, Charlie 0, Dave 0).
   - One **by percentage** (e.g. dinner ₹1000: 25% each).
5. Check **Net balances** (who is owed / who owes).
6. Click **Settle All** to get the **settlement plan**. You should see a reduced list of who pays whom (e.g. one person paying another, or a short chain), and you can **Copy** to share.
7. Use **Group ledger** filters: choose a payer and/or date range and click **Apply** to see filtered expenses.
8. On the **Groups** page, open **Group chat** for a group and post a few comments.

---

## Settlement algorithm (plain language)

We want **few payments** so that everyone ends up square.

1. **Net balance per person**  
   For each member we compute: (total they paid) − (their share of all expenses).  
   - Positive balance = they are **owed** money.  
   - Negative balance = they **owe** money.

2. **Greedy netting**  
   We keep a list of everyone whose balance is not yet zero, then repeat: sort by balance; the smallest is the biggest debtor and the largest is the biggest creditor; the debtor pays the creditor the smaller of the two amounts, and we update both and drop anyone who reaches zero. Every payment clears at least one person, so a group of *n* people needs at most *n − 1* payments.

3. **Money handling**  
   Expenses are stored as whole paise (`schemaVersion: 2`) and all maths is done in paise; uneven splits (e.g. ₹100 between 3) hand the leftover paise out so shares always add up exactly to the expense.

### Security notes

- Login uses an **httpOnly cookie** (not readable by page scripts). The frontend sends `withCredentials`; the API allows only the origins in `CORS_ORIGIN` and requires JSON for state-changing requests (CSRF defence). If the frontend and API are on different sites, set `COOKIE_SAMESITE=none` and serve both over HTTPS.
- Every group, expense and comment route checks that the caller is a member of the group.

---

## Tech stack

- **Frontend:** React (Vite), React Router, Tailwind CSS, Lucide React, react-hot-toast  
- **Backend:** Node.js, Express  
- **Database:** MongoDB  

---

## Credits and attributions

- Mentors: Rahul Joshi, Samriddhi Singh  
- Backend tutorials: [Chai aur Code](https://www.youtube.com/playlist?list=PLu71SKxNbfoBGh_8p_NS-ZAh6v7HhYqHW), [Sheryians Coding School](https://www.youtube.com/playlist?list=PLbtI3_MArDOkXRLxdMt1NOMtCS-84ibHH)  
- Icons: [Lucide React](https://lucide.dev)  
- AI tools used for learning (settlement logic, UI/CSS, Context API, JWT auth, debugging).

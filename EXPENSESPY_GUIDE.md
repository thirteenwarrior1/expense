# ExpenseSpy - Smart Expense Management & Taxation Platform for India

A production-ready SaaS expense tracking, analytics, and Indian taxation platform built with React, TypeScript, and Tailwind CSS.

**Developer:** Sandesh Sanjay Kamble (B.Sc. IT – 3rd Year)

## 🚀 Features

### Authentication & Authorization
- Single login page with email/password
- Automatic role detection (User vs Admin)
- Session persistence via localStorage
- Protected routes with RBAC
- JWT-based session management

### User Dashboard (Personal View)
- **KPI Cards**: Total Expenses, Monthly Spend, Daily Average, Transactions
- **Visual Analytics**:
  - Spending Trend (Area Chart) - Last 15 days
  - Category Distribution (Pie Chart)
  - Category Breakdown (Bar Chart)
  - Heatmap - Daily spending patterns
  
- **Budget Management**:
  - Monthly budgets by category
  - Visual progress indicators (Green: <70%, Yellow: 70-90%, Red: >90%)
  - Real-time budget vs actual comparison

- **Expense Management**:
  - Add/Edit/Delete expenses
  - Modal form with validation
  - Fields: Amount, Category, Date, Payment Method, Notes
  - Support for multiple payment methods (Cash, Card, Bank Transfer, UPI)

- **Insights Panel**:
  - Month-over-month spending trends
  - Highest spending category
  - Peak spending day
  - Savings suggestions
  - Tax deduction estimates

### Taxation Features (Indian Income Tax Act)
- **Fiscal Year (FY) Handling**: April to March Indian financial year
- **Tax Deductible Categories**:
  - Section 80D: Healthcare/Medical Insurance (₹1,50,000 limit)
  - Section 80E: Education Loan Interest (Unlimited)
  - Section 24: Home Loan Interest (₹2,00,000 limit)
  - Section 37: Professional Expenses (Unlimited)

- **Tax Deduction Tracking**:
  - Automatic categorization of tax-deductible vs non-deductible expenses
  - Deduction limit monitoring
  - FY-wise tax summary
  - Estimated tax savings calculation
  - Section-wise breakdown

- **Tax Reports**:
  - FY summary with tax benefit estimation
  - Category-wise deduction details
  - Export tax reports (CSV)
  - Compliance documentation

- **Filters & Export**:
  - Filter by date range, category, payment method
  - Export to CSV/Excel
  - Table view of recent expenses

### Admin Dashboard (Control View)
- **System KPI Cards**: Total Users, Total Expenses, Avg per User, Transactions
  
- **System Analytics**:
  - Monthly expense trends (Line Chart)
  - Category distribution (Pie Chart)
  - Category performance (Bar Chart with Avg/Max/Min)
  - Spending variability analysis
  - User growth tracking

- **User Management**:
  - Top spenders list
  - Users exceeding budgets
  - User status indicators (Safe/Warning/Danger)
  - Recent expenses across all users

- **Approval Workflow**:
  - Pending expense approvals
  - Approve/Reject functionality
  - Approval history
  - Reason notes for rejections

- **Reports**:
  - Export system reports (CSV)
  - Monthly PDF summaries
  - User activity reports

## 🎨 UI/UX Features

### Design System
- **Colors**:
  - Primary: Blue (#217AFF) - Corporate, Trustworthy
  - Accent: Green (#22C55E) - Success, Positive
  - Warning: Amber (#FFA500) - Attention needed
  - Danger: Red (#EF4444) - Critical

- **Layout**:
  - Fixed left sidebar with icons
  - Top header with search and actions
  - 12-column responsive grid
  - Max content width: 1320px
  - Rounded cards with subtle shadows

### User Settings
- **Profile Management**:
  - Name and email management
  - PAN number storage (optional)
  - Business type selection

- **Preferences**:
  - Dark/Light mode toggle
  - Notification settings
  - Weekly email summaries
  - Currency: Fixed to INR (₹)

- **Security**:
  - Password management
  - Two-factor authentication option
  - Session management

### Responsive Design
- Desktop: Full sidebar + header + footer
- Tablet: Collapsible sidebar, optimized layout
- Mobile: Hamburger menu, floating action buttons (FAB), stacked layout
- Touch-optimized buttons and interactions
- Mobile-first design with FAB for quick expense entry

### Light & Dark Mode
- Theme toggle in header
- System preference detection
- Persistent theme selection
- Smooth transitions

### UX Enhancements
- Skeleton loaders for data loading states
- Empty states with call-to-action
- Tooltips on complex features
- Toast notifications for actions
- Smooth hover and transition effects
- Loading indicators for async operations
- Form validation with error messages
- Keyboard accessibility

## 📊 Data Visualization

### Charts Used
- **Area Chart**: Spending trends over time
- **Line Chart**: Multi-series trends (expenses vs users)
- **Bar Chart**: Category performance and comparisons
- **Pie Chart**: Category distribution and composition
- **Scatter Plot**: Spending variability by user
- **Heatmap**: Daily spending patterns

### Interactive Features
- Tooltips on hover
- Clickable legends
- Responsive container sizing
- Automatic label rotation on mobile

## 🔒 Security & Performance

- Protected routes prevent unauthorized access
- Session persistence with localStorage
- Form validation before submission
- Error boundary handling
- Optimized re-renders with useMemo
- Lazy loading for large datasets

## 🚀 Demo Credentials

### User Account
- Email: `user@example.com`
- Password: `password` (any password works in demo)

### Admin Account
- Email: `admin@example.com`
- Password: `password` (any password works in demo)

## 💡 Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS 3
- **Charts**: Recharts
- **State Management**: React Context API
- **Routing**: React Router 6
- **UI Components**: Radix UI + Shadcn UI
- **Form Handling**: React Hook Form
- **Icons**: Lucide React

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🔄 Workflow

### User Flow
1. Login with email/password
2. System detects user role
3. Redirect to user dashboard
4. View KPIs and charts
5. Add/Edit/Delete expenses
6. Set and track budgets
7. View insights and suggestions
8. Export expense reports

### Admin Flow
1. Login with admin email
2. Access admin dashboard
3. Monitor system metrics
4. Review user activity
5. Review pending approvals
6. Approve/Reject expenses
7. Generate system reports
8. Export analytics

## 🎯 Future Enhancements

- Real-time notifications
- Recurring expenses
- Budget alerts
- Shared expenses
- Receipt uploads
- Mobile app (React Native)
- AI-powered savings suggestions
- Integration with banking APIs
- Multi-currency support
- Team collaboration features

# 🦷 Dental Management System

A comprehensive full-stack dental clinic management system built with modern web technologies.

## 📋 Overview

A production-ready dental management system with patient records, appointment scheduling, treatment planning, billing, inventory management, and analytics. Features role-based access control, Google OAuth authentication, and a responsive medical dashboard.

## 🚀 Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - High-quality component library
- **Framer Motion** - Smooth animations
- **Lucide React** - Beautiful icons

### Backend
- **Supabase** - Backend-as-a-Service
- **PostgreSQL** - Relational database
- **Supabase Auth** - Authentication with Google OAuth
- **Row Level Security (RLS)** - Database-level security

### Development
- **Zod** - Schema validation
- **TypeScript** - Static typing
- **ESLint** - Code linting

## 📦 Features

### Core Modules
1. **Authentication & RBAC**
   - Google OAuth login
   - Role-based access (Admin, Dentist, Receptionist)
   - Protected routes and middleware
   - Session management

2. **Dashboard**
   - Real-time statistics (patients, appointments, revenue)
   - Recent appointments overview
   - Quick action cards
   - Dark mode support

3. **Patient Management**
   - Complete CRUD operations
   - Medical history tracking
   - File uploads (X-rays, documents)
   - Advanced search and filtering
   - Patient profile with full history

4. **Appointment System**
   - Visual calendar scheduling
   - Dentist assignment
   - Status tracking (scheduled, completed, cancelled)
   - Appointment reminders

5. **Treatment Management**
   - Treatment plans creation
   - Treatment records
   - Prescriptions
   - Pricing management

6. **Billing & Payments**
   - Invoice generation
   - Payment tracking
   - Receipt printing
   - Payment history

7. **Inventory System**
   - Stock tracking
   - Low stock alerts
   - Supplier management
   - Purchase orders

8. **Notifications**
   - Appointment reminders
   - System alerts
   - Real-time notifications

9. **Reports & Analytics**
   - Revenue reports
   - Appointment statistics
   - Patient demographics
   - Export capabilities (PDF, Excel)

10. **Audit Logs**
    - Track all system changes
    - User activity logs
    - Data modification history

## 🛠️ Installation

### Prerequisites
- Node.js 18+ and npm
- Supabase account
- Google Cloud Console account (for OAuth)

### 1. Clone the Repository
```bash
cd /home/nonbios
git clone <your-repo-url>
cd dental-management-system
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Getting Supabase Credentials:**
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Create a new project
3. Navigate to Settings > API
4. Copy `Project URL` and `anon public` key

### 4. Database Setup

#### a. Run Database Migrations
In your Supabase project:
1. Go to SQL Editor
2. Copy contents of `database/schema.sql`
3. Execute the SQL script

#### b. Seed Data (Optional)
Execute `database/seed.sql` to populate with test data.

### 5. Google OAuth Setup

#### a. Create Google OAuth Credentials
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable Google+ API
4. Go to Credentials > Create Credentials > OAuth 2.0 Client ID
5. Set authorized redirect URIs:
   - `https://your-project.supabase.co/auth/v1/callback`
   - `http://localhost:3000/auth/callback`

#### b. Configure Supabase Auth
1. Go to Supabase Dashboard > Authentication > Providers
2. Enable Google provider
3. Enter Client ID and Client Secret from Google Console
4. Save configuration

### 6. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 7. First Login
1. Navigate to `/login`
2. Click "Sign in with Google"
3. First user is automatically assigned 'receptionist' role
4. Manually update user role in Supabase if needed:
   ```sql
   UPDATE user_profiles SET role = 'admin' WHERE user_id = 'your-user-id';
   ```

## 📁 Project Structure

```
dental-management-system/
├── app/                          # Next.js App Router
│   ├── auth/                     # Authentication routes
│   ├── dashboard/                # Protected dashboard pages
│   ├── login/                    # Login page
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page
├── components/                   # React components
│   ├── dashboard/                # Dashboard-specific components
│   ├── patients/                 # Patient management components
│   ├── appointments/             # Appointment components
│   └── ui/                       # Reusable UI components
├── lib/                          # Utilities and configurations
│   ├── auth/                     # Authentication utilities
│   ├── supabase/                 # Supabase client setup
│   └── utils.ts                  # Helper functions
├── database/                     # Database files
│   ├── schema.sql                # Database schema
│   └── seed.sql                  # Seed data
├── public/                       # Static assets
└── types/                        # TypeScript type definitions
```

## 🔐 Security Features

- **Row Level Security (RLS)** - Database-level access control
- **Role-Based Access Control (RBAC)** - Three user roles (Admin, Dentist, Receptionist)
- **Protected Routes** - Middleware-based route protection
- **Google OAuth** - Secure authentication
- **Environment Variables** - Sensitive data protection
- **Audit Logs** - Track all system changes

## 👥 User Roles & Permissions

### Admin
- Full system access
- User management
- System configuration
- All CRUD operations
- Reports and analytics

### Dentist
- View all patients
- Manage appointments
- Create/update treatments
- View billing information
- Access reports

### Receptionist
- Manage patients
- Schedule appointments
- Handle billing
- Basic reports
- Limited administrative access

## 🚀 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Manual Deployment
```bash
npm run build
npm start
```

## 🧪 Development

### Run Tests
```bash
npm test
```

### Type Checking
```bash
npm run type-check
```

### Linting
```bash
npm run lint
```

### Build
```bash
npm run build
```

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes |
| `NEXT_PUBLIC_APP_URL` | Application URL | Yes |

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🐛 Troubleshooting

### Common Issues

**Issue: Authentication not working**
- Verify Google OAuth credentials
- Check Supabase Auth provider configuration
- Ensure redirect URLs are correct

**Issue: Database connection fails**
- Verify Supabase URL and keys in `.env.local`
- Check database migrations have been run
- Ensure RLS policies are enabled

**Issue: Build errors**
- Clear `.next` folder and rebuild
- Delete `node_modules` and reinstall
- Check Node.js version (18+ required)

## 📧 Support

For issues and questions, please open an issue on GitHub.

## 🎯 Roadmap

- [ ] Mobile application (React Native)
- [ ] SMS notifications
- [ ] WhatsApp integration
- [ ] Multi-clinic support
- [ ] Advanced reporting dashboards
- [ ] AI-powered appointment suggestions
- [ ] Telehealth integration

---

**Built with ❤️ for dental clinics worldwide**

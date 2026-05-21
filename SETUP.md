# 🔧 Detailed Setup Guide

This guide provides step-by-step instructions for setting up the Dental Management System.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Supabase Configuration](#supabase-configuration)
4. [Google OAuth Setup](#google-oauth-setup)
5. [Database Setup](#database-setup)
6. [Environment Variables](#environment-variables)
7. [Running the Application](#running-the-application)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
- **Node.js**: Version 18.x or higher
- **npm**: Version 9.x or higher (comes with Node.js)
- **Git**: For version control
- **Web Browser**: Chrome, Firefox, or Safari (latest version)

### Required Accounts
- **Supabase Account**: [Sign up here](https://app.supabase.com)
- **Google Cloud Account**: [Sign up here](https://console.cloud.google.com)

### Verify Installation
```bash
node --version  # Should show v18.x.x or higher
npm --version   # Should show 9.x.x or higher
git --version   # Should show git version
```

---

## Local Development Setup

### 1. Clone or Create Project
```bash
# If cloning from repository
git clone <repository-url>
cd dental-management-system

# If starting fresh (project already created in previous session)
cd /home/nonbios/dental-management-system
```

### 2. Install Dependencies
```bash
npm install
```

This will install all required packages including:
- Next.js 15
- React 18
- TypeScript
- Tailwind CSS
- Supabase clients
- Zod, Framer Motion, Lucide React, etc.

### 3. Verify Installation
```bash
npm list --depth=0
```

You should see all packages listed without errors.

---

## Supabase Configuration

### 1. Create Supabase Project

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Click **"New Project"**
3. Fill in project details:
   - **Project Name**: `dental-management-system`
   - **Database Password**: Create a strong password (save this!)
   - **Region**: Choose closest to your location
   - **Pricing Plan**: Free tier is sufficient for development
4. Click **"Create new project"**
5. Wait 2-3 minutes for project initialization

### 2. Get API Credentials

1. In your Supabase project, navigate to:
   **Settings** > **API**

2. You'll find:
   - **Project URL**: `https://xxxxxxxxxxxxx.supabase.co`
   - **Project API Keys**:
     - `anon public` key (safe to use in browser)
     - `service_role` key (never expose to browser)

3. Copy the **Project URL** and **anon public** key

### 3. Configure Authentication

1. Navigate to **Authentication** > **Providers**
2. We'll configure Google OAuth in the next section

---

## Google OAuth Setup

### 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click project dropdown > **"New Project"**
3. Enter project name: `Dental Management System`
4. Click **"Create"**
5. Wait for project creation

### 2. Enable Google+ API

1. In your project, go to **APIs & Services** > **Library**
2. Search for **"Google+ API"**
3. Click on it and press **"Enable"**

### 3. Create OAuth Consent Screen

1. Go to **APIs & Services** > **OAuth consent screen**
2. Select **"External"** user type
3. Click **"Create"**
4. Fill in required fields:
   - **App name**: Dental Management System
   - **User support email**: Your email
   - **Developer contact**: Your email
5. Click **"Save and Continue"**
6. Skip **"Scopes"** screen (click "Save and Continue")
7. Add test users if needed
8. Click **"Save and Continue"**

### 4. Create OAuth Credentials

1. Go to **APIs & Services** > **Credentials**
2. Click **"Create Credentials"** > **"OAuth 2.0 Client ID"**
3. Select **"Web application"**
4. Enter name: `Dental Management System Web Client`
5. Add **Authorized JavaScript origins**:
   ```
   http://localhost:3000
   ```
6. Add **Authorized redirect URIs**:
   ```
   https://YOUR_PROJECT_ID.supabase.co/auth/v1/callback
   http://localhost:3000/auth/callback
   ```
   (Replace `YOUR_PROJECT_ID` with your actual Supabase project ID)
7. Click **"Create"**
8. **IMPORTANT**: Copy the **Client ID** and **Client Secret**

### 5. Configure Google Auth in Supabase

1. Return to your Supabase project
2. Navigate to **Authentication** > **Providers**
3. Find **Google** provider and click to expand
4. Toggle **"Enable Sign in with Google"** to ON
5. Paste your **Client ID** from Google Cloud Console
6. Paste your **Client Secret** from Google Cloud Console
7. Click **"Save"**


### Microsoft OAuth Setup (Azure AD)

1. Go to [Azure Portal](https://portal.azure.com/)
2. Navigate to **Azure Active Directory** → **App registrations**
3. Click **"New registration"**
4. Configure your application:
   - **Name:** Sponty DMS
   - **Supported account types:** Accounts in any organizational directory and personal Microsoft accounts
   - **Redirect URI:** Select "Web" and enter: `https://YOUR_SUPABASE_PROJECT_ID.supabase.co/auth/v1/callback`
5. Click **"Register"**
6. Copy the **Application (client) ID** - you'll need this
7. Go to **Certificates & secrets** → **Client secrets** → **New client secret**
8. Add a description (e.g., "Sponty DMS Auth") and choose expiration
9. Click **"Add"** and immediately copy the **Value** (client secret) - it won't be shown again!

**Configure in Supabase:**
1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **Providers**
3. Find **"Azure"** in the list
4. Toggle **"Enable Sign in with Azure"** to ON
5. Paste your **Application (client) ID** (Azure AD Client ID)
6. Paste your **Client Secret Value** (Azure AD Client Secret)
7. For **Azure Tenant**, use `common` for multi-tenant (personal + work accounts)
8. Click **"Save"**

---

## Database Setup

### 1. Run Database Schema

1. In your Supabase project, navigate to **SQL Editor**
2. Click **"New query"**
3. Open the file `/database/schema.sql` from your project
4. Copy the entire contents
5. Paste into Supabase SQL Editor
6. Click **"Run"** or press `Ctrl+Enter`
7. Wait for execution (should take 10-15 seconds)
8. You should see success message: "Success. No rows returned"

### 2. Verify Tables Created

1. Navigate to **Table Editor** in Supabase
2. You should see these tables:
   - user_profiles
   - patients
   - appointments
   - treatments
   - treatment_records
   - prescriptions
   - invoices
   - payments
   - inventory_items
   - purchase_orders
   - notifications
   - audit_logs

### 3. Load Seed Data (Optional)

1. Return to **SQL Editor**
2. Open the file `/database/seed.sql` from your project
3. Copy and paste contents
4. Click **"Run"**
5. This will create sample patients, appointments, etc. for testing

### 4. Verify Row Level Security (RLS)

1. Go to **Authentication** > **Policies**
2. Each table should have RLS enabled with policies
3. If any table shows "RLS disabled", the schema didn't run correctly

---

## Environment Variables

### 1. Create .env.local File

In your project root (`/home/nonbios/dental-management-system/`):

```bash
cat > .env.local << 'EOF'
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

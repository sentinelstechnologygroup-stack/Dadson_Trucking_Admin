# Company Onboarding System

## Overview

The Company Onboarding System allows new trucking companies to register and set up their admin accounts on the Dadson Trucking platform. Each company operates as an isolated tenant with their own data scope.

## Onboarding Flow

### 1. Registration Form (`/onboarding`)
New company representatives visit the public onboarding page and provide:

**Required Information:**
- Company Name
- DOT Number
- MC Number
- Primary Contact Name
- Email

**Optional Information:**
- Address, City, State, ZIP
- Phone

### 2. Backend Processing
When the form is submitted:

1. **Company Creation**: A new `Company` entity is created with provided details
2. **Admin Invitation**: The provided email is invited as an admin user
3. **Empty Dashboard**: The company automatically gets an empty operational dashboard
4. **Data Isolation**: All subsequent data is automatically scoped to this company

### 3. Confirmation
User receives:
- Success page with next steps
- Email invitation to set password and login
- Link to access their dashboard

## Company Data Isolation

All operational entities are scoped to the company:

- **Loads**: filtered by `company_id`
- **Drivers**: filtered by `company_id`
- **Customers**: filtered by `company_id`
- **Documents**: filtered by load's `company_id`
- **Settlements**: filtered by `company_id`
- **Issues**: filtered by load's `company_id`
- **Vehicles**: filtered by `company_id`
- **Maintenance**: filtered by vehicle's `company_id`

### Company ID Assignment

When entities are created, the `company_id` is automatically populated based on:
1. The creating user's company context
2. Direct API calls that reference company_id
3. Inherited from parent entities (e.g., Document from Load)

## Admin Account Provisioning

### Initial Setup
1. Email invitation is sent to the primary contact
2. User clicks link in email
3. User sets password and confirms email
4. User gains admin access to their company's dashboard

### Admin Permissions
Admins can:
- View/manage all company data (loads, drivers, customers, etc.)
- Invite other users and manage roles
- Configure company settings
- Access reporting and analytics
- Export data

## Multi-Tenant Architecture

### Security Model
- Each company's data is strictly isolated
- Queries automatically filter by authenticated user's company
- Cross-company data access is blocked at the database layer
- Admin users can only see their own company's data

### Company Context
Every authenticated user has an associated company context:
- Determined by the user's company assignment at creation
- Used to automatically scope all queries
- Enforced at the Backend as a Service level

## Integration with Existing System

### Settings Page
Companies can manage:
- Company profile (DOT, MC, address)
- Users and roles
- Operational settings
- Audit logs

### Dashboard
Each company gets:
- Real-time operational metrics for their data only
- KPIs specific to their fleet
- Alerts and notifications for their loads
- Activity feed for their operations

## API Endpoints

### Onboarding
**POST `/api/onboarding`** (public)
Creates company and admin user

Request:
```json
{
  "company_name": "Dadson Trucking Inc.",
  "dot_number": "123456",
  "mc_number": "654321",
  "primary_contact_name": "John Doe",
  "email": "admin@dadson.com",
  "phone": "(312) 555-0123",
  "company_address": "123 Main St",
  "company_city": "Chicago",
  "company_state": "IL",
  "company_zip": "60601"
}
```

Response:
```json
{
  "status": "success",
  "company": {
    "id": "company_123",
    "name": "Dadson Trucking Inc.",
    "admin_email": "admin@dadson.com"
  }
}
```

## Future Enhancements

1. **Email Verification**: Confirm email before fully activating company
2. **Payment Integration**: Connect to payment system for plan selection
3. **API Key Generation**: Auto-generate API keys for company integrations
4. **Customization**: Allow companies to customize branding
5. **Setup Wizard**: Guide admins through initial setup (adding first driver, fleet, etc.)

## Support

For onboarding support:
- Email: support@dadsontruck.com
- Phone: 1-800-DADSON-1
- Help Center: https://help.dadsontruck.com/onboarding
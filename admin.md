# Prompt: Develop Pokhara Wheels Admin Dashboard

Develop a clean, modern, and responsive Admin Dashboard for my **Pokhara Wheels Bike Rental System** using the existing React.js frontend and Django REST Framework backend.

## 1. Dashboard Overview
Display summary cards for:
- Total Bikes
- Available Bikes
- Total Bookings
- Registered Customers
- Total Revenue

Also display recent bookings and basic business statistics.

## 2. Bike Management
Allow admins to:
- Add new bikes.
- Edit existing bike details.
- Delete bikes.
- Upload and manage bike images.
- Update rental prices.
- Manage bike availability.

## 3. Booking Management
Allow admins to:
- View all customer bookings.
- View booking details.
- Approve or reject pending bookings.
- Cancel bookings when necessary.
- Update booking status.
- Filter bookings by date and status.
- Check vehicle availability and prevent overlapping bookings.

## 4. Customer Management
Allow admins to:
- View registered customers.
- Search customers by name or email.
- View customer details.
- View individual customer booking history.

## 5. Payment Management
Allow admins to:
- View all payment records.
- Track payment statuses (Paid, Pending, Failed).
- View transaction details.
- Monitor rental revenue.

## 6. Reports and Analytics
Display:
- Daily and monthly revenue.
- Booking statistics.
- Most rented bikes.
- Customer statistics.

## 7. Admin Sidebar Navigation
Create the following navigation:
1. Dashboard
2. Manage Bikes
3. Manage Bookings
4. Manage Customers
5. Payments
6. Reports & Analytics
7. Logout

## 8. Design Requirements
- Use a modern and professional dashboard design.
- Maintain existing Pokhara Wheels branding and color scheme.
- Use Tailwind CSS for styling.
- Use Lucide React icons.
- Ensure responsive layouts for desktop, tablet and mobile.
- Use reusable React components.
- Include loading indicators, error messages and empty states.
- Maintain consistency across all dashboard pages.

## 9. Backend Integration
- Integrate with the existing Django REST Framework APIs.
- Use Axios for API requests.
- Reuse the existing authentication system.
- Restrict dashboard access to authorized administrators.
- Implement proper backend permissions and validation.
- Retrieve real data from the backend instead of using hardcoded sample data.
- Ensure customers cannot access administrative functionality.

## 10. Development Instructions
- First inspect the existing project structure and understand the current implementation.
- Reuse existing components, API endpoints, models and authentication logic wherever possible.
- Do not recreate existing functionality unnecessarily.
- Do not modify unrelated customer-facing pages.
- Keep frontend and backend code properly separated.
- Follow the existing project coding conventions.
- Do not introduce unnecessary dependencies or database changes.
- Ensure all implemented features work correctly with the existing application.

**Important:** Build a functional admin dashboard, not just a static UI. All management operations should communicate with the Django backend.  
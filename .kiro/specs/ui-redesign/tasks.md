# Implementation Plan: SwasthyaSetu-Care

## Overview

This implementation plan provides a step-by-step approach to rebuild the SwasthyaSetu-Care platform from scratch. The plan follows a logical sequence: project setup, backend infrastructure, core business logic, frontend components, and integration. Each task builds upon previous tasks to ensure a working system at every checkpoint.

## Tasks

- [ ] 1. Project Setup and Infrastructure
  - Initialize project structure with frontend and backend directories
  - Set up package.json files with all required dependencies
  - Configure TypeScript, Vite, and build tools
  - Create environment configuration files (.env templates)
  - Set up development scripts for concurrent frontend/backend development
  - _Requirements: 15.1, 15.2_

- [ ] 2. Database Schema and Models
  - [ ] 2.1 Set up Prisma ORM with SQLite database
    - Install and configure Prisma with SQLite provider
    - Create initial Prisma schema file
    - _Requirements: 15.4_

  - [ ] 2.2 Define core database models
    - Create User model with role-based fields (PATIENT, DOCTOR, ADMIN)
    - Create PatientConsent model for data sharing permissions
    - Create DoctorConsent model for burnout data sharing
    - Create FhirResource model for health records storage
    - _Requirements: 1.1, 3.1, 9.1_

  - [ ] 2.3 Define activity and burnout models
    - Create DoctorActivity model for daily workload metrics
    - Create DoctorCheckin model for text-based sentiment data
    - Create BurnoutScore model for computed risk scores
    - Create AuditLog model for compliance tracking
    - _Requirements: 4.1, 5.1, 10.1_

  - [ ] 2.4 Generate Prisma client and run migrations
    - Generate Prisma client for type-safe database access
    - Create and run database migrations
    - Seed database with demo users and sample data
    - _Requirements: 15.4_

- [ ] 3. Backend API Foundation
  - [ ] 3.1 Set up Express server with middleware
    - Create Express application with CORS and JSON parsing
    - Implement global error handling middleware
    - Set up health check endpoint
    - Configure server to run on port 4000
    - _Requirements: 14.1, 14.2_

  - [ ] 3.2 Implement JWT authentication system
    - Create JWT utility functions for token generation and verification
    - Implement password hashing with bcrypt
    - Create authentication middleware for protected routes
    - Implement role-based access control middleware
    - _Requirements: 1.2, 1.3, 13.3_

  - [ ] 3.3 Create authentication routes
    - POST /auth/register - User registration with role assignment
    - POST /auth/login - User authentication with JWT token generation
    - GET /auth/me - Get current user profile
    - POST /auth/refresh - Refresh access tokens
    - _Requirements: 1.1, 1.2, 1.4_

- [ ] 4. Consent Management System
  - [ ] 4.1 Implement patient consent routes
    - GET /consents/patient/:patientId - List patient consents with status filtering
    - POST /consents/patient - Create new consent requests
    - POST /consents/patient/:id/approve - Approve consent with resource selection
    - POST /consents/patient/:id/deny - Deny consent requests
    - POST /consents/patient/:id/revoke - Revoke active consents
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [ ] 4.2 Implement doctor consent routes
    - GET /consents/doctor/:doctorId - Get doctor's burnout sharing preferences
    - POST /consents/doctor - Create/update doctor consent settings
    - PUT /consents/doctor/:id - Toggle consent enable/disable
    - _Requirements: 9.1, 9.2, 9.3, 9.4_

  - [ ] 4.3 Add consent validation middleware
    - Create middleware to verify active patient consents before data access
    - Implement consent expiration checking
    - Add audit logging for all consent operations
    - _Requirements: 3.6, 10.2, 10.3_

- [ ] 5. Burnout Engine Implementation
  - [ ] 5.1 Create burnout calculation service
    - Implement baseline computation using 14-day rolling averages
    - Create overwork score calculation (work hours, consecutive days, night shifts)
    - Create load score calculation (patient encounters, documentation)
    - Create emotion score calculation from sentiment polarity
    - Implement final score aggregation and risk band classification
    - _Requirements: 4.1, 4.2, 4.3, 4.5, 4.6_

  - [ ] 5.2 Implement activity logging routes
    - POST /activity/doctor - Log daily doctor activity metrics
    - POST /activity/doctor/checkins - Submit text check-ins for sentiment analysis
    - Add automatic burnout score computation on activity updates
    - _Requirements: 4.1, 5.1_

  - [ ] 5.3 Create burnout score retrieval routes
    - GET /burnout/score/:doctorId - Get current score with history and drivers
    - GET /burnout/department/:deptId - Get anonymized department aggregates
    - GET /burnout/history/:doctorId - Get historical score trends
    - Implement consent-aware data filtering for admin views
    - _Requirements: 4.4, 6.1, 6.2, 6.3, 6.4_

- [ ] 6. Sentiment Analysis Service
  - [ ] 6.1 Implement Gemini API integration
    - Create Gemini API client with proper error handling
    - Implement structured prompt for healthcare burnout analysis
    - Parse JSON responses for polarity, sentiment, keywords, and emotion tags
    - _Requirements: 5.2, 5.3_

  - [ ] 6.2 Create fallback lexicon-based analysis
    - Implement word-based sentiment scoring using predefined lexicons
    - Create emotion tag detection for stress, frustration, fatigue, etc.
    - Ensure graceful fallback when Gemini API is unavailable
    - _Requirements: 5.2, 5.3, 14.3_

  - [ ] 6.3 Add mood adjustment logic
    - Implement polarity adjustment based on user-selected mood indicators
    - Ensure sentiment scores remain within valid ranges (-1 to 1)
    - _Requirements: 5.4, 5.5_

- [ ] 7. FHIR and Data Transfer System
  - [ ] 7.1 Implement FHIR resource management
    - GET /fhir/Patient/:id - Retrieve patient demographic data
    - GET /fhir/DiagnosticReport - Get diagnostic reports with patient filtering
    - GET /fhir/MedicationRequest - Get medication requests with patient filtering
    - Store FHIR resources in standardized R4 format
    - _Requirements: 2.1, 2.3, 8.1_

  - [ ] 7.2 Create data transfer logging
    - POST /fhir/transfer - Log FHIR data transfers with metadata
    - GET /fhir/transfers - Get recent transfers for admin monitoring
    - Implement consent verification before data access
    - _Requirements: 8.2, 8.3, 8.4_

- [ ] 8. Zero-Knowledge Proof System
  - [ ] 8.1 Implement ZKP service routes
    - POST /zkp/prove - Generate proofs for age and license verification
    - POST /zkp/verify - Verify submitted proofs
    - GET /zkp/statements - List available ZKP statement types
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [ ] 8.2 Create mock ZKP implementation
    - Implement demo ZKP circuits for age>18 and doctor license verification
    - Generate cryptographic-looking proof strings for demonstration
    - Ensure proofs can be verified independently
    - _Requirements: 7.5_

- [ ] 9. Checkpoint - Backend API Complete
  - Ensure all API endpoints are functional and return proper responses
  - Verify authentication and authorization work correctly
  - Test database operations and data persistence
  - Confirm error handling provides appropriate feedback
  - Ask the user if questions arise about backend implementation

- [ ] 10. Frontend Project Structure
  - [ ] 10.1 Set up React application with TypeScript
    - Initialize React app with Vite and TypeScript configuration
    - Install required dependencies (React 19, Lucide icons, Recharts)
    - Configure Tailwind CSS via CDN for styling
    - Set up development server on port 3000
    - _Requirements: 12.1, 12.3_

  - [ ] 10.2 Create core TypeScript type definitions
    - Define ViewState, UserRole, and navigation types
    - Create burnout-related types (BurnoutScore, DoctorActivity, SentimentResult)
    - Define patient types (PatientRecord, ConsentRequest, PatientConsent)
    - Create admin types (DepartmentData, FHIRTransfer)
    - _Requirements: All requirements - type safety_

  - [ ] 10.3 Implement API service layer
    - Create centralized API client with base URL configuration
    - Implement token management with localStorage persistence
    - Add automatic token refresh logic
    - Create typed API functions for all backend endpoints
    - _Requirements: 13.6, 14.3_

- [ ] 11. Authentication and Navigation
  - [ ] 11.1 Create Navigation component
    - Implement responsive navigation bar with logo and role-based menu items
    - Add mobile hamburger menu for smaller screens
    - Show appropriate navigation options based on user authentication state
    - Include logout functionality
    - _Requirements: 12.1, 12.2_

  - [ ] 11.2 Implement LoginPage component
    - Create role selection interface with Patient, Doctor, Admin options
    - Implement login form with email/password fields
    - Add demo account credentials for easy testing
    - Include role-specific branding and descriptions
    - Handle authentication errors with user-friendly messages
    - _Requirements: 1.2, 14.2_

  - [ ] 11.3 Create App component with routing
    - Implement client-side routing using React state
    - Add page transition animations
    - Handle role-based access control for dashboard routes
    - Implement logout functionality that clears tokens and redirects
    - _Requirements: 1.3, 12.3_

- [ ] 12. Landing Page and Marketing
  - [ ] 12.1 Create LandingPage component
    - Implement hero section with platform overview and value proposition
    - Add features section highlighting privacy, burnout detection, and FHIR compliance
    - Create architecture diagram section showing system components
    - Include statistics section with animated counters
    - Add call-to-action buttons for each user role
    - _Requirements: 12.1, 12.4_

  - [ ] 12.2 Implement ZKPDemo component
    - Create interactive Zero-Knowledge Proof demonstration
    - Support age verification and license verification scenarios
    - Show step-by-step proof generation and verification process
    - Include visual indicators for proof states and verification results
    - _Requirements: 7.1, 7.2, 7.3_

  - [ ] 12.3 Create DataSharingDemo component
    - Demonstrate ABDM-compliant data sharing workflow
    - Show consent request, approval, and data transfer process
    - Include FHIR resource visualization
    - _Requirements: 8.1, 8.2_

- [ ] 13. Doctor Dashboard Implementation
  - [ ] 13.1 Create DoctorDashboard main component
    - Implement dashboard layout with burnout overview, trends, and controls
    - Add responsive grid layout for different screen sizes
    - Include navigation between different dashboard sections
    - _Requirements: 4.4, 12.1_

  - [ ] 13.2 Implement burnout risk gauge
    - Create circular progress gauge showing risk score 0-100
    - Use color coding: green (Low), amber (Medium), red (High)
    - Add smooth animations for score changes
    - Display current risk band prominently
    - _Requirements: 4.3, 4.4_

  - [ ] 13.3 Create sentiment check-in interface
    - Implement text input for daily check-ins
    - Add mood selector with emoji buttons (good, neutral, bad)
    - Show sentiment analysis results with keywords and emotion tags
    - Display confidence scores and analysis explanations
    - _Requirements: 5.1, 5.2, 5.4_

  - [ ] 13.4 Implement burnout trend visualization
    - Create line chart showing 7-day and 30-day score history
    - Add toggle between different time periods
    - Include workload overlay to show correlation
    - Mark significant events or changes
    - _Requirements: 4.4, 12.4_

  - [ ] 13.5 Create consent management interface
    - Add toggle switches for burnout data sharing with administrators
    - Show current consent status and expiration dates
    - Allow doctors to modify sharing preferences
    - Display clear explanations of what data is shared
    - _Requirements: 9.1, 9.2, 9.3_

- [ ] 14. Admin Dashboard Implementation
  - [ ] 14.1 Create AdminDashboard main component
    - Implement dashboard layout with department overview and monitoring tools
    - Add responsive design for different screen sizes
    - Include filtering and view mode options
    - _Requirements: 6.1, 12.1_

  - [ ] 14.2 Implement department burnout heatmap
    - Create grid view showing all departments with color-coded risk levels
    - Add hover tooltips showing detailed staff breakdown (Low/Medium/High counts)
    - Include department names, total staff, and risk percentages
    - Implement toggle between grid and chart views
    - _Requirements: 6.1, 6.2, 6.6_

  - [ ] 14.3 Create FHIR transfer monitoring
    - Display recent data transfers with HIU names, resource types, and status
    - Show transfer success/failure rates
    - Include patient ID masking for privacy (P***234 format)
    - Add filtering by date range and status
    - _Requirements: 8.4, 8.5_

  - [ ] 14.4 Implement AI recommendations system
    - Generate actionable recommendations based on department risk levels
    - Show specific suggestions like "Rotate 2 physicians from General Medicine to Emergency"
    - Include estimated risk reduction percentages
    - Update recommendations dynamically as data changes
    - _Requirements: 6.5_

- [ ] 15. Patient Dashboard Implementation
  - [ ] 15.1 Create PatientDashboard main component
    - Implement dashboard layout with health records and consent management
    - Add responsive design for mobile and desktop
    - Include search and filtering capabilities
    - _Requirements: 2.1, 12.1_

  - [ ] 15.2 Implement health records display
    - Show patient's health records with type icons and descriptions
    - Group records by type (DiagnosticReport, MedicationRequest, etc.)
    - Include provider information and dates
    - Add search and filter functionality
    - _Requirements: 2.1, 2.2_

  - [ ] 15.3 Create consent request management
    - Display pending consent requests with requester details
    - Show requested resources, duration, and purpose
    - Implement approve/deny actions with resource selection
    - Include consent approval modal with detailed resource review
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [ ] 15.4 Implement active consent monitoring
    - Show all active consents with expiration dates
    - Allow patients to revoke consents at any time
    - Display consent status (active, expired, revoked)
    - Include consent history and audit trail
    - _Requirements: 3.5, 3.6_

  - [ ] 15.5 Create access audit log
    - Display who accessed patient data and when
    - Show resource types accessed and duration of access
    - Include HIU names and access types (view, download)
    - Implement filtering by date range and accessor
    - _Requirements: 2.5, 10.1, 10.4_

- [ ] 16. Interactive Demo Components
  - [ ] 16.1 Create DemoControls component
    - Implement floating control panel for scenario simulation
    - Add buttons for workload increase, night shift trigger, and high acuity events
    - Show current burnout score in real-time
    - Include reset functionality to return to baseline
    - Add visual feedback for triggered scenarios
    - _Requirements: 4.1, 4.6_

  - [ ] 16.2 Implement scenario simulation logic
    - Create functions to modify doctor activity data for demo purposes
    - Trigger burnout score recalculation after scenario changes
    - Show immediate impact on risk gauge and trend charts
    - Include realistic data changes that demonstrate algorithm behavior
    - _Requirements: 4.1, 4.2_

- [ ] 17. Shared UI Components
  - [ ] 17.1 Create Toast notification system
    - Implement ToastProvider context for global notifications
    - Create Toast component with success, error, and info variants
    - Add automatic dismissal after 5 seconds
    - Include manual dismiss functionality
    - _Requirements: 14.2, 14.4_

  - [ ] 17.2 Implement Skeleton loading components
    - Create skeleton placeholders for dashboard loading states
    - Add skeleton variants for different content types (text, charts, cards)
    - Implement smooth loading animations
    - _Requirements: 15.2_

  - [ ] 17.3 Create reusable UI components
    - Implement Card component for consistent styling
    - Create Button variants with different styles and states
    - Add Modal component for consent approval and other dialogs
    - Include form input components with validation styling
    - _Requirements: 12.1, 14.2_

- [ ] 18. Data Integration and API Connections
  - [ ] 18.1 Connect doctor dashboard to backend APIs
    - Integrate burnout score fetching with real-time updates
    - Connect sentiment analysis to Gemini API with fallback
    - Implement activity logging when demo scenarios are triggered
    - Add error handling for API failures
    - _Requirements: 4.4, 5.1, 14.3_

  - [ ] 18.2 Connect admin dashboard to backend APIs
    - Integrate department burnout data fetching
    - Connect FHIR transfer monitoring to backend logs
    - Implement consent-aware data filtering
    - Add real-time updates for department changes
    - _Requirements: 6.1, 6.4, 8.4_

  - [ ] 18.3 Connect patient dashboard to backend APIs
    - Integrate health records fetching from FHIR endpoints
    - Connect consent management to backend consent APIs
    - Implement access log retrieval and display
    - Add real-time consent request notifications
    - _Requirements: 2.1, 3.1, 2.5_

- [ ] 19. Authentication Integration
  - [ ] 19.1 Implement login/logout functionality
    - Connect login form to backend authentication API
    - Handle JWT token storage and management
    - Implement automatic token refresh
    - Add session persistence across browser refreshes
    - _Requirements: 1.2, 1.4, 13.6_

  - [ ] 19.2 Add role-based access control
    - Implement route protection based on user roles
    - Add role-specific feature visibility
    - Handle unauthorized access attempts gracefully
    - Include role verification on sensitive operations
    - _Requirements: 1.3, 13.1_

- [ ] 20. Error Handling and User Experience
  - [ ] 20.1 Implement comprehensive error handling
    - Add try-catch blocks around all API calls
    - Implement user-friendly error messages
    - Add retry mechanisms for failed requests
    - Include offline state detection and handling
    - _Requirements: 14.1, 14.2, 14.3_

  - [ ] 20.2 Add loading states and feedback
    - Implement loading spinners for async operations
    - Add skeleton screens for initial page loads
    - Include progress indicators for multi-step processes
    - Show success confirmations for user actions
    - _Requirements: 14.4, 15.2_

  - [ ] 20.3 Optimize performance and responsiveness
    - Implement lazy loading for dashboard components
    - Add debouncing for search and filter inputs
    - Optimize chart rendering for large datasets
    - Include responsive design testing across devices
    - _Requirements: 15.1, 15.2, 12.1_

- [ ] 21. Final Integration and Testing
  - [ ] 21.1 End-to-end workflow testing
    - Test complete patient consent workflow from request to approval
    - Verify doctor burnout calculation with various scenarios
    - Test admin dashboard with different department configurations
    - Validate ZKP demonstration flows
    - _Requirements: All core workflows_

  - [ ] 21.2 Cross-browser and device testing
    - Test application on Chrome, Firefox, Safari, and Edge
    - Verify mobile responsiveness on different screen sizes
    - Test touch interactions and mobile-specific features
    - Validate performance on slower devices and networks
    - _Requirements: 12.1, 12.2, 15.1_

  - [ ] 21.3 Security and privacy validation
    - Verify JWT token handling and expiration
    - Test role-based access control enforcement
    - Validate data privacy in admin aggregated views
    - Confirm audit logging captures all required events
    - _Requirements: 13.1, 13.6, 10.1, 6.4_

- [ ] 22. Final Checkpoint - Complete System Verification
  - Ensure all three user roles can log in and access appropriate features
  - Verify burnout engine calculates scores correctly with demo scenarios
  - Confirm consent management works for both patients and doctors
  - Test ZKP demonstrations and FHIR data transfer monitoring
  - Validate responsive design works across all screen sizes
  - Confirm error handling provides helpful feedback to users
  - Ask the user if questions arise about the complete implementation

## Notes

- Each task builds upon previous tasks and should be completed in order
- Tasks marked with sub-items (2.1, 2.2, etc.) should have all sub-items completed before moving to the next major task
- The system should be functional and testable after each major checkpoint
- All API endpoints should include proper error handling and validation
- Frontend components should be responsive and accessible
- The demo data and scenarios should realistically demonstrate the platform's capabilities
- Security and privacy requirements should be implemented throughout, not added as an afterthought
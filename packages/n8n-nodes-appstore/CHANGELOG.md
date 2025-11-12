# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2025-11-11

### Added
- **Resend Invitation Operation**: New operation to resend pending user invitations via the User Invitations resource
- **Cross-platform Run Script**: Added `run-n8n.py` Python script that works on Windows, macOS, and Linux, replacing separate `.sh` and `.ps1` scripts
- **Pagination Helper**: Created reusable `fetchAllPages` helper function for consistent API pagination across all list operations

### Fixed
- **Pagination Issues**: All list operations (users, apps, invitations, provisioning resources) now properly fetch ALL pages from the API instead of stopping at the first page (200 items max)
- **Server-side Filtering**: `get_by_email` operations now use API query parameters (`filter[username]`, `filter[email]`) instead of fetching all data and filtering client-side
- **AllAppsVisible Parameter**: Invite user operation now correctly reads and uses the `allAppsVisible` boolean parameter from the UI
- **Missing Operation Fields**: Fixed `invitationId` field to display for "Resend Invitation" operation
- **Symlink Setup**: Fixed custom node symlink to point to correct directory structure (`@topfreegames/n8n-nodes-appstore`)

### Changed
- **Improved Process Management**: Run script now only terminates processes it created, avoiding conflicts with other ngrok tunnels or n8n instances
- **Better Cleanup**: Enhanced graceful shutdown with proper signal handling and cleanup on exit
- **Pagination Page Size**: Increased page size from 50 to 200 items per request for better performance

### Technical Details
- Updated all list operations in `operations/user/`, `operations/user_invitations/`, `operations/apps/`, and `operations/provisioning/` directories
- Created `requests/pagination_helper.ts` for centralized pagination logic
- Updated `fields/user_invitations/invitation_get_by_id_fields.ts` to include resend operation
- Fixed `utils/constants/operations_constants.ts` to include missing properties for UI operations

## [0.1.0] - 2024-09-04

### Added
- Initial release of n8n-nodes-appstore-connect
- Support for Apple App Store Connect API
- User management operations
- User invitation operations
- App management operations
- Provisioning operations (Bundle IDs, Certificates, Profiles, Devices, Merchant IDs, Pass Type IDs)
- Sandbox tester operations
- JWT authentication support


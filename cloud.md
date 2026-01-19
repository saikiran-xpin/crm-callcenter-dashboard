# ICP Call Center Analytics Dashboard – Cloud Reference

## Project Context
This is a high-visibility analytics dashboard for ICP’s AI Call Center.
It will be viewed by senior leadership, ministry officials, and federal authorities.

This is NOT a CRM.
It is a read-only analytics and monitoring dashboard.

## Pages
- Dashboard (analytics)
- Calls List
- Call Details

No other pages.

## Branding
- Organization: ICP
- Product context: AI Call Center
- Footer branding (mandatory):
  "Powered by Xpin" (bottom-right corner on all pages)

## Color Palette
Use the same palette as the ICP Family Tree project.
Extract colors from the Family Tree frontend codebase.

General guidance:
- Primary: Deep professional blue / teal (ICP brand)
- Secondary: Neutral greys
- Accent: Subtle green / amber for status
- Avoid harsh reds unless indicating alerts
- Backgrounds should be light and calm

## Typography
- Clean, modern sans-serif
- Large numbers for KPIs
- Clear labels
- No dense text blocks

## Dashboard Metrics (Mock Data)
- Calls Today
- Calls This Month
- Total Calls
- Concurrent Calls
- Escalated Calls
- Tickets Created

## Charts
- Line chart: Calls over time
- Pie / Donut: Call status distribution
- Bar chart (optional): Daily comparison

## Calls Payload Structure (Mock)
Fields to assume:
- organizationId
- callId
- callerId
- agentId
- targetNumber
- time
- callDuration
- status
- metadata
- chatHistory
- extractedData

## Design Tone
- Executive
- Federal-grade
- Calm
- Trustworthy
- No unnecessary animations
- No CRM visuals

## Navigation
- Simple navigation:
  - Dashboard
  - Calls
- Call Details accessed via route only

## Technical Notes
- Frontend only
- Mock data only
- Backend will be integrated later

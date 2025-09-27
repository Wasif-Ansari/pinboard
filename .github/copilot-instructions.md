# Pinboard App - Custom Instructions

This is a complete Next.js investigative pinboard webapp with the following tech stack:

## Tech Stack
- Next.js 15.5.4 with App Router
- TypeScript 5.6.3
- Tailwind CSS 3.4.13
- Prisma ORM 5.19.1 with PostgreSQL
- React 18.3.1

## Key Features
- Drag and drop cards on an infinite canvas
- Zoom and pan controls
- Sub-board navigation (double-click cards to go deeper)
- File attachments with image previews
- Offline support with localStorage
- JSON export/import functionality
- Responsive design

## Project Structure
- `/app` - Next.js app router pages and API routes
- `/components` - React components for UI
- `/lib` - Utility functions (Prisma, auth, storage)
- `/types` - TypeScript type definitions
- `/prisma` - Database schema and migrations
- `/__tests__` - API testing documentation

## Setup Commands
1. `npm install`
2. `npx prisma migrate dev --name init`
3. `npm run dev`

## Database Models
- User: Authentication (stubbed)
- Board: Pinboard containers
- Card: Individual items with content and position
- Attachment: File attachments for cards
# Pinboard - Investigative Board Webapp

A powerful, interactive pinboard application built with Next.js, TypeScript, and Prisma. Perfect for investigations, research, visual thinking, and collaborative project planning.

## ✨ Features

- **Interactive Pinboard**: Infinite canvas with zoom, pan, and drag-and-drop functionality
- **Card Management**: Create, edit, move, and organize cards with rich content
- **Sub-Board Navigation**: Double-click cards to create nested investigation boards
- **File Attachments**: Upload and preview images, documents, and other files
- **Real-time Persistence**: All changes saved to PostgreSQL database via Prisma
- **Offline Support**: LocalStorage backup with automatic sync when reconnected
- **Import/Export**: JSON export/import for data portability
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **TypeScript**: Fully typed for better development experience

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL database (local or hosted)
- npm or yarn package manager

### Installation

1. **Clone and setup the project:**
   ```bash
   git clone <your-repo-url>
   cd pinboard
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and update the database connection:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/pinboard_db"
   NEXTAUTH_SECRET="your-secret-key-here"
   NEXTAUTH_URL="http://localhost:3000"
   ```

3. **Setup the database:**
   ```bash
   # Generate Prisma client
   npx prisma generate
   
   # Run database migrations
   npx prisma migrate dev --name init
   
   # Seed with sample data
   npm run db:seed
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open the application:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📋 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm test` - Run tests
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed database with sample data

## 🏗️ Project Structure

```
pinboard/
├── app/                    # Next.js app router
│   ├── api/               # API routes
│   │   ├── boards/        # Board CRUD operations
│   │   ├── cards/         # Card CRUD operations
│   │   └── attachments/   # File upload/management
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── BoardView.tsx      # Main board canvas
│   ├── Card.tsx           # Individual card component
│   ├── CardEditor.tsx     # Card editing modal
│   ├── Sidebar.tsx        # Board navigation sidebar
│   ├── Toolbar.tsx        # Top toolbar
│   ├── Breadcrumbs.tsx    # Sub-board navigation
│   └── PinboardApp.tsx    # Main app component
├── lib/                   # Utility libraries
│   ├── prisma.ts          # Prisma client
│   ├── auth.ts            # Authentication stub
│   └── storage.ts         # LocalStorage utilities
├── types/                 # TypeScript type definitions
│   └── index.ts
├── prisma/                # Database schema and migrations
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Sample data
├── public/                # Static assets
│   └── uploads/           # Uploaded files
├── __tests__/             # Test files
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## 🎯 Usage Guide

### Basic Operations

1. **Creating Boards**: Click "New Board" in the sidebar
2. **Switching Boards**: Click on any board in the sidebar
3. **Creating Cards**: Double-click empty space or use the "Add Card" button
4. **Moving Cards**: Click and drag cards around the canvas
5. **Editing Cards**: Double-click a card to open the editor
6. **Attaching Files**: Use the "Add File" button in the card editor

### Advanced Features

#### Sub-Board Navigation
- Double-click a card with no existing sub-board to create one
- Double-click a card with a sub-board (indicated by arrow icon) to open it
- Use breadcrumbs to navigate back to parent boards

#### Zoom and Pan
- **Mouse wheel**: Zoom in/out
- **Drag empty space**: Pan around the board
- **Zoom controls**: Use the +/- buttons in the bottom right
- **Reset view**: Click the reset button to return to default zoom

#### Import/Export
- **Export**: Click "Export" in the toolbar to download board as JSON
- **Import**: Click "Import" and select a JSON file (feature coming soon)

#### Offline Support
- Works offline with localStorage backup
- Automatically syncs changes when connection is restored
- Offline indicator shows connection status

## 🔧 Database Schema

The application uses PostgreSQL with the following main models:

- **User**: User accounts and authentication
- **Board**: Investigation boards with hierarchical structure
- **Card**: Individual cards with position, content, and metadata
- **Attachment**: File attachments linked to cards

See `prisma/schema.prisma` for the complete schema definition.

## 🧪 Testing

Run the test suite:

```bash
npm test
```

Test coverage includes:
- Component rendering and interactions
- API endpoint functionality
- Drag and drop coordinate calculations
- Data persistence and synchronization

## 🚀 Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Variables

For production, ensure these environment variables are set:

```env
DATABASE_URL="your-production-database-url"
NEXTAUTH_SECRET="your-production-secret"
NEXTAUTH_URL="https://your-domain.com"
```

### Database Migration

For production deployment:

```bash
npx prisma migrate deploy
```

## 🔐 Security Considerations

- Authentication is currently stubbed for development
- In production, implement proper authentication with NextAuth.js
- File uploads are stored locally - consider cloud storage for production
- Database queries include user-based filtering for security

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🐛 Troubleshooting

### Common Issues

**Database Connection Issues:**
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env file
- Verify database exists and user has proper permissions

**Build Errors:**
- Run `npm run db:generate` to update Prisma client
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`

**File Upload Issues:**
- Ensure `public/uploads` directory exists and is writable
- Check file size limits in your deployment platform

### Performance Tips

- Use database indexing for large datasets
- Implement pagination for boards with many cards
- Consider Redis caching for frequently accessed data
- Optimize image uploads with compression

## 🚧 Roadmap

- [ ] Real-time collaboration with WebSockets
- [ ] Advanced search and filtering
- [ ] Card templates and themes
- [ ] Integration with external APIs
- [ ] Mobile app with React Native
- [ ] Advanced analytics and insights

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Check the troubleshooting section
- Review the documentation

---

Built with ❤️ using Next.js, TypeScript, Prisma, and Tailwind CSS.
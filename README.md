# Smart Recipe Generator - https://smartrecipegen-paavas.vercel.app

## Brief write-up
My approach for the Smart Recipe Generator was to create a seamless, AI-driven user experience. The core of the application leverages Google's Gemini API for two critical tasks: first, the Vision model processes user-uploaded images to accurately identify available ingredients. This eliminates manual data entry and provides an intuitive starting point for the user.

Second, this structured list of ingredients, combined with any user-selected dietary preferences, is used to construct a detailed prompt for Gemini's text generation model. This generates a complete, context-aware recipe on the go, complete with instructions, nutritional estimates, and smart substitution suggestions.

A modern web application that leverages AI to suggest recipes based on available ingredients, featuring image-based ingredient detection and personalized recipe recommendations.

## Core Features

### Ingredient Management
- Image-based ingredient recognition using Google's Gemini Vision AI
- Text-based ingredient input with autocomplete
- Smart ingredient substitution suggestions
- Comprehensive dietary restrictions handling

### Recipe System
- Intelligent recipe matching algorithm
- Detailed nutritional information tracking
- Dynamic serving size adjustments
- Step-by-step cooking instructions
- Support for multiple cuisine types
- Database of 20+ curated recipes

### User Features
- Recipe rating and review system
- Personal favorites collection
- Dietary preference management
- Recipe filtering by difficulty and time
- Personalized recipe suggestions

### Technical Features
- Mobile-responsive design
- Real-time recipe filtering
- Optimized image processing
- Comprehensive error handling
- Dynamic loading states

## Technology Stack

### Frontend
- Next.js 15.5.5
- React with TypeScript
- Tailwind CSS
- Shadcn UI Components

### Backend & Data
- Next.js API Routes
- Turso (SQLite) Database
- Firebase Authentication
- Google Gemini AI Integration

## Getting Started

### Prerequisites
- Node.js 18.x or higher
- NPM or Yarn
- Firebase account
- Google Cloud account (for Gemini API)
- Turso database instance

### Local Development Setup

1. Clone the repository
```bash
git clone https://github.com/Yeetogami/recipe-finder-app-1.git
cd recipe-finder-app-1
```

2. Install dependencies
```bash
npm install
```

3. Configure environment variables
```bash
cp .env.example .env.local
```
Edit `.env.local` with your:
- Firebase configuration
- Turso database credentials
- Gemini API key

4. Start development server
```bash
npm run dev
```

Access the application at `http://localhost:3000`

## Project Architecture

### Directory Structure
```
src/
├── app/            # Next.js app router pages
├── components/     # React components
├── db/            # Database models
├── lib/           # Utilities and services
└── hooks/         # Custom React hooks
```

### Key Components
- **Image Recognition**: Gemini Vision API integration
- **Recipe Matching**: Sophisticated ingredient matching algorithm
- **Database**: Structured recipe storage with Turso
- **Authentication**: Firebase user management
- **UI Components**: Reusable Shadcn components

## Deployment

### Prerequisites
1. Set up a Firebase project and enable Authentication
2. Create a Turso database instance
3. Configure Google Cloud project for Gemini API
4. Prepare environment variables

### Vercel Deployment
1. Connect GitHub repository to Vercel
2. Configure environment variables in Vercel:
   - Firebase configuration
   - Turso credentials
   - Gemini API key
3. Deploy using Vercel CLI:
```bash
vercel
```

## Implementation Details

### Recipe Matching Algorithm
- Ingredient matching percentage calculation
- Optional vs. required ingredient handling
- Dietary restriction filtering
- Substitution consideration

### Data Security
- Firebase Authentication integration
- API rate limiting
- Input validation
- Error boundary implementation

### Performance Optimization
- Image processing optimization
- Efficient database queries
- React component memoization
- Client-side caching

## Future Enhancements
- Advanced recipe recommendation system
- Ingredient quantity detection from images
- Meal planning functionality
- Shopping list generation
- User recipe contribution system

## License

This project is licensed under the MIT License

# EduReport AI - Mobile App

A modern, premium mobile application for the EduReport AI school intelligence platform. Built with React Native and Expo, providing a beautiful and intuitive interface for managing school operations.

## Features

- **Dashboard** - Overview with statistics, quick actions, subject performance charts, and recent activity feed
- **Students** - Student management with search, grade filters, attendance tracking, and performance metrics
- **Subjects** - Subject catalog with teacher assignments, student counts, and grade levels
- **Exams** - Exam management with status tracking (upcoming, ongoing, completed), scheduling details
- **Results** - Comprehensive results view with grade badges, score breakdowns, rankings, and export capability
- **AI Reports** - AI-powered report generation with key insights, categorized by class/student/subject/overall
- **Analytics** - Rich data visualization with subject performance charts, grade distribution, attendance trends, and top performers
- **Settings** - Profile management, notifications, theme preferences, data export, and support

## Tech Stack

- **React Native** with **Expo** (SDK 54)
- **TypeScript** for type safety
- **React Navigation** (Bottom Tabs + Stack Navigator)
- **Expo Linear Gradient** for premium gradient effects
- **@expo/vector-icons** (MaterialCommunityIcons) for consistent iconography

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Expo CLI (`npx expo`)
- Expo Go app on your mobile device (for testing)

### Installation

```bash
# Install dependencies
npm install

# Start the development server
npx expo start

# Run on web
npx expo start --web

# Run on Android
npx expo start --android

# Run on iOS
npx expo start --ios
```

## Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── Avatar.tsx
│   ├── EmptyState.tsx
│   ├── ProgressBar.tsx
│   ├── SearchBar.tsx
│   ├── SectionHeader.tsx
│   ├── StatsCard.tsx
│   └── StatusBadge.tsx
├── context/          # React Context providers
│   └── AuthContext.tsx
├── navigation/       # Navigation configuration
│   └── AppNavigator.tsx
├── screens/          # App screens
│   ├── AuthScreen.tsx
│   ├── DashboardScreen.tsx
│   ├── StudentsScreen.tsx
│   ├── SubjectsScreen.tsx
│   ├── ExamsScreen.tsx
│   ├── ResultsScreen.tsx
│   ├── AIReportsScreen.tsx
│   ├── AnalyticsScreen.tsx
│   ├── SettingsScreen.tsx
│   └── MoreScreen.tsx
├── theme/            # Design system (colors, typography, spacing)
│   ├── colors.ts
│   ├── typography.ts
│   └── index.ts
├── types/            # TypeScript type definitions
│   └── index.ts
└── utils/            # Mock data and utilities
    └── mockData.ts
```

## Design

The app features a premium school UI with:
- Dark navy blue header with gradient effects
- Clean white card-based layouts
- Consistent color-coded status indicators
- Smooth rounded corners and subtle shadows
- Bottom tab navigation optimized for mobile
- Responsive design for tablets and phones

## Original Web App

This mobile app is a faithful conversion of the [EduReport AI web application](https://edureportai.onhercules.app/), built with Hercules.

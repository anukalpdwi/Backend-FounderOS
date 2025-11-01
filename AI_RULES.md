# AI Rules for FounderOS Application

This document outlines the core technologies and guidelines for using libraries within the FounderOS application. Adhering to these rules ensures consistency, maintainability, and efficient development.

## Tech Stack Overview

The FounderOS application is built using a modern web development stack:

*   **Frontend Framework**: React.js for building interactive user interfaces.
*   **Language**: TypeScript for type safety and improved developer experience.
*   **Styling**: Tailwind CSS for a utility-first approach to styling, enabling rapid UI development.
*   **UI Components**: shadcn/ui for a collection of accessible and customizable UI components built on Radix UI.
*   **State Management**: Zustand for a fast, scalable, and simple state management solution.
*   **Routing**: React Router DOM for declarative client-side routing.
*   **Backend & Database**: Supabase for a PostgreSQL database, real-time subscriptions, and API services.
*   **Authentication**: Clerk for robust and easy-to-integrate user authentication.
*   **Charting**: Recharts for flexible and powerful data visualization.
*   **Icons**: Lucide React for a comprehensive set of customizable SVG icons.
*   **Date Handling**: `date-fns` for efficient and immutable date manipulation and formatting.
*   **Toasts**: Sonner for elegant and customizable toast notifications.
*   **Theming**: `next-themes` for seamless dark/light mode switching.
*   **Build Tool**: Vite.js for a fast development server and optimized builds.

## Library Usage Rules

To maintain a consistent and efficient codebase, please follow these guidelines when implementing features:

*   **UI Components**:
    *   **Always prefer `shadcn/ui` components** for common UI elements (buttons, cards, forms, dialogs, selects, etc.).
    *   Do **NOT** modify files within `src/components/ui/` directly. If a `shadcn/ui` component needs significant customization beyond its props, create a new component in `src/components/` and compose or extend the `shadcn/ui` component there.
*   **Styling**:
    *   Use **Tailwind CSS classes exclusively** for all styling. Avoid inline styles or separate CSS files for components. Global styles are managed in `src/globals.css`.
*   **State Management**:
    *   Use **Zustand** (via `src/lib/store.ts`) for all application-wide state.
    *   For local component state, use React's `useState` and `useReducer` hooks.
*   **Routing**:
    *   Use **React Router DOM** for all navigation within the application.
    *   Define main application routes in `src/App.tsx`.
*   **Icons**:
    *   Use **Lucide React** for all icons. Import icons directly from the `lucide-react` package.
*   **Date & Time**:
    *   Use **`date-fns`** for all date and time formatting, parsing, and manipulation tasks.
*   **Toasts/Notifications**:
    *   Use **Sonner** for displaying transient messages to the user. Utility functions (`showSuccess`, `showError`, `showLoading`, `dismissToast`) are provided in `src/utils/toast.ts`.
*   **Data Fetching/Backend Interaction**:
    *   All interactions with the Supabase backend should use the `supabase` client imported from `src/lib/supabase.ts`.
    *   Encapsulate complex API calls and data mutations within functions in `src/lib/api.ts`.
*   **Authentication**:
    *   Use **Clerk components and hooks** for all user authentication, sign-in, sign-up, and user management functionalities.
*   **Charting**:
    *   Use **Recharts** for all data visualization and charting needs.
*   **Theming**:
    *   Use the `ThemeProvider` component (from `src/components/common/ThemeProvider.tsx`) and the `useTheme` hook from `next-themes` for dark/light mode toggling.
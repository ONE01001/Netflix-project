# StreamVault - Premium Entertainment 🎬

StreamVault is a modern, dynamic, and fully-responsive streaming dashboard interface built with **React** and **Vite**. It features a stunning, premium aesthetic inspired by top-tier streaming platforms, complete with fluid animations, dynamic content fetching, and a comprehensive user experience.

![StreamVault Dashboard Mockup](https://via.placeholder.com/1200x600.png?text=StreamVault+Dashboard)

## ✨ Features

- **Infinite Scrolling Content Grid:** Efficiently loads thousands of titles using a custom `IntersectionObserver` avoiding performance bottlenecks.
- **Smart Debounced Search:** Instantly search across a massive library of movies, series, and games by title, year, or IMDb ID.
- **Lazy Loaded Images:** High-performance thumbnail rendering that only downloads images when they enter the viewport.
- **Complete User Profiles:** Save titles to a personalized Watchlist or track completed shows in a Watch History (persisted via `localStorage`).
- **Rich Preview Modals:** Click any title to open an interactive modal displaying ratings, runtimes, genres, and synopsis.
- **Network Resilience:** Gracefully falls back from primary APIs to TVMaze and ultimately to locally generated mock data if APIs are offline.

## 🛠️ Technology Stack

- **Framework:** React 18
- **Build Tool:** Vite
- **Styling:** Vanilla CSS (Modular components)
- **Data Fetching:** Fetch API with global memory caching

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/streamvault.git
   cd streamvault
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`.

## 📁 Project Structure

The project uses a highly modular architecture, completely avoiding monolithic files for maximum readability and ease of maintenance:

```text
src/
├── api.js                   # Handles all API data fetching, caching, and mocks
├── App.jsx                  # Main entry point and Authentication layer
├── main.jsx                 # React root bootstrapper
├── index.css                # Global CSS resets and custom CSS properties
└── components/
    ├── ContentGrid.jsx      # Infinite scrolling grid engine
    ├── HeroSection.jsx      # Featured top pick section
    ├── LazyImage.jsx        # Smart performant image loader
    ├── MainApp.jsx          # Primary layout and state orchestrator
    ├── MovieCard.jsx        # Individual title cards
    ├── MovieModal.jsx       # Popover details viewer
    ├── OnlineBanner.jsx     # Network connection status monitor
    ├── ProfileScreen.jsx    # Watchlist and History viewer
    ├── SearchOverlay.jsx    # Real-time search engine interface
    ├── SignInScreen.jsx     # Authentication gateway
    └── SkeletonCard.jsx     # Loading placeholders
```

## 🧠 Design Philosophy

- **Zero Comments:** The codebase follows clean-code principles, using self-documenting semantic variables and strict abstraction to make the code readable without relying on heavily cluttered comment blocks.
- **Vanilla CSS:** Proves that complex, beautiful, responsive, and animated user interfaces can be built effectively without heavy CSS frameworks like Tailwind or Bootstrap.
- **No Reliance on Exernal State Libraries:** Effectively manages complex global-like state (watchlists, auth, active menus) entirely through standard React hooks (`useState`, `useCallback`, `useMemo`) using strategic Prop Drilling.

## 📜 License

This project is licensed under the MIT License.

<div align="center">
  <h1>🚀 AI Ops Dashboard</h1>
  <p><strong>A modular, AI-adaptive workspace operating system designed for startup teams.</strong></p>
</div>

<br />

## 🌟 Overview

The **AI Ops Dashboard** is a modern, single-page application (SPA) that unifies task management, calendar events, meeting insights, and AI-driven productivity tools into a single, cohesive interface. It tackles tool fatigue by providing a dynamic, drag-and-drop dashboard that adapts its layout and widgets based on the user's role (e.g., Engineering, Executive, Design).

Built with an emphasis on a premium **glassmorphism aesthetic**, resilience, and intelligent automation, this dashboard acts as the command center for any fast-moving team.

---

## ✨ Key Features

- **🧩 Modular Grid System:** Fully customizable, drag-and-drop widget layouts powered by `react-grid-layout`. Users can resize, move, and pin widgets according to their preferences.
- **🤖 AI Adaptive UI:** The interface dynamically adjusts its prioritized widgets based on the logged-in user's profession (e.g., founders see analytics, engineers see Kanbans).
- **🧠 Resilient AI Intelligence Layer:** Built-in integration with multiple Large Language Models (NVIDIA NIM, Anthropic). Features a custom router with **exponential backoff**, **request caching**, and **multi-provider failover** to ensure high availability.
- **🏢 Multi-Workspace State Isolation:** Seamlessly switch between different team workspaces without page reloads. All data is scoped and isolated per workspace.
- **⚡ Command Palette:** A global, keyboard-driven command palette (`Cmd + K` / `Ctrl + K`) for rapid navigation, task creation, and global search.
- **📊 Meeting & Task Integration:** Contextual widgets that link active meetings, transcripts, priorities, and historical tasks into one unified view.

---

## 🛠️ Tech Stack

- **Framework:** [React 19](https://react.dev/) + [Vite 8](https://vitejs.dev/)
- **State Management:** [Zustand](https://github.com/pmndrs/zustand)
- **Styling:** [TailwindCSS 3.4](https://tailwindcss.com/)
- **Layout Engine:** [React Grid Layout](https://github.com/react-grid-layout/react-grid-layout)
- **AI Integrations:** NVIDIA NIM, Anthropic Claude API
- **Data Persistence:** Web Storage API (Local Storage) for frontend data mocking

---

## 🏗️ Architecture

The architecture relies on a highly modular client-side approach:

1. **State Layer:** `Zustand` stores (`useAppStore`, `useLayoutStore`, `useUIStore`) decouple business logic from the UI. State changes automatically sync with `localStorage` for persistence.
2. **AI Service Router:** `aiService.js` intercepts LLM requests. It checks a local cache, routes to the primary provider, and handles failures via exponential backoff. If all retries fail, it falls back to a secondary provider.
3. **View Layer:** `App.jsx` handles manual state-based routing. The `DashboardView.jsx` acts as a dynamic container, pulling visible widgets from the layout store and rendering them inside the React Grid Layout.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/easy_work.git
   cd easy_work
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory to configure the AI providers:
   ```env
   VITE_NIM_API_KEY=your_nvidia_nim_api_key
   VITE_NIM_BASE_URL=https://integrate.api.nvidia.com/v1
   # Add additional provider keys as needed
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` to view the application in your browser.

---

## 💡 Usage Highlights

- **Login / User Switch:** Click the profile avatar in the bottom-left of the sidebar to mock-authenticate as different roles (Admin, Engineer, Designer) and see how the AI adapts the layout.
- **Edit Dashboard:** Click the "Edit Layout" FAB (Floating Action Button) in the bottom right corner of the dashboard to enter Drag-and-Drop mode.
- **Command Palette:** Press `Cmd + K` (or `Ctrl + K`) anywhere in the app to open the rapid command interface.

---

## ⚠️ Current Limitations (MVP)

- **Mocked Backend:** Currently, all data (tasks, meetings, users) is mocked and stored locally in the browser's `localStorage`. Clearing browser data will reset the app.
- **Routing:** Navigating uses manual state swapping rather than browser history API, meaning the Back/Forward buttons are not fully supported yet.
- **Security:** API keys are utilized client-side for demonstration purposes. In a production environment, AI requests should be proxied through a secure backend.

---

## 📝 License

This project is licensed under the MIT License.

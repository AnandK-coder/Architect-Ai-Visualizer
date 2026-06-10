# 🌌 ArchitectAI X — 3D Software City & Codebase Twin

**ArchitectAI X** is an interactive, next-generation software visualization tool and codebase digital twin. It translates complex software repositories into a stunning **3D Digital City** and **2D System Architecture Diagrams**, complete with real-time analytics, AI chat, security scanners, and simulation engines.

---

## 🚀 Key Features

### 1. 🏙️ 3D Software City Visualizer
* **Procedural Skyscrapers**: Source code files are represented as realistic glass and metallic skyscrapers. The **height** of each building maps directly to its **Lines of Code (LOC)**.
* **Database Towers**: Postgres/MySQL tables are visualized as stacked cybernetic metal towers encased in transmissive glass shells.
* **API Highways**: High-performance curves connecting skyscrapers and database towers representing codebase imports, API endpoints, and dependencies.
* **Color Themes**: Select from 5 aesthetic neon color palettes (*Cyber Neon Cyan*, *Laser Pink*, *Solar Amber*, *Matrix Green*, *Cyber Purple*) to customize the path graphics.

### 2. ⚡ Deep Scene Interactivity
* **Holographic Context Menus**: Click any skyscraper to spawn a floating 3D panel inside the scene allowing you to:
  * Open the **Code Editor** to edit simulated code.
  * **Fix Vulnerabilities** to instantly clear security risks and warning rings.
  * **Refactor** to decouple imports and automatically reduce the building's height.
  * **Inject Chaos** to simulate load failures.
* **Smooth Resizing**: When files are edited or refactored, the skyscrapers **smoothly grow or shrink** using fluid React Three Fiber lerp transitions.
* **Connection Tooltips**: Hover over dependency lines to inspect import paths via floating holographic `[Source] ➔ [Target]` tags.
* **Search & Autocomplete**: Search files, databases, or routes from the Cockpit HUD. Clicking a result pans and flies the camera viewport directly onto the target.

### 3. 🗺️ Interactive System Design Diagrams
* View dynamically routed High-Level Designs (HLD), Component Maps, Sequence Flows, and Database ERDs.
* Nodes dynamically load from codebase schemas with clean, edge-to-edge Bezier curves that route around box shapes.

### 4. 🧠 Codebase Intelligence Suite
* **AI Architect Chat**: Converse directly with a model trained on the codebase structures.
* **Security Auditor**: Lists file vulnerabilities, threat levels, and detailed remediations.
* **Database Diagnostics**: Highlights missing indexes, row counts, and N+1 query bottlenecks.
* **Scalability Simulator**: Trigger chaos engineering tests, causing targeted skyscrapers to render custom heat strain glitch shaders.
* **AI Refactoring Comparator**: Reviews Side-by-Side (Before vs After) code recommendations to decouple tightly bound classes.
* **Automated Docs**: Instantly generates onboarding scripts and Helm deployment charts.

---

## 🛠️ Tech Stack

* **Frontend Framework**: React 18, TypeScript, TailwindCSS
* **3D Graphics Engine**: Three.js, React Three Fiber (R3F), `@react-three/drei`
* **Post-Processing Shader Effects**: `@react-three/postprocessing` (Bloom, Vignette, Chromatic Aberration)
* **Icons**: Lucide React
* **Build System**: Vite

---

## 📦 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/architect-ai-x.git
   cd architect-ai-x
   ```

2. Install dependency packages:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:5173/](http://localhost:5173/) in your web browser.

### Production Build
To build and compile the application for production:
```bash
npm run build
```
The compiled, optimized static assets will be located in the `dist/` directory.

---

## 🌐 Deployment

This is a static single-page application. You can deploy it for free:

### Deploying to Vercel (CLI)
Ensure Vercel CLI is installed, or run via npx:
```bash
npx vercel
```
*Select default settings when prompted. Vercel will auto-detect the Vite build configs and deploy instantly.*

### Deploying to Netlify
1. Run `npm run build` to output the build files.
2. Drag and drop the `dist/` folder onto your [Netlify Dashboard](https://app.netlify.com/).

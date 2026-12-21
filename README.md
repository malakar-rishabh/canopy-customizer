# Canopy Customizer – 3D Product Configurator

A web-based 3D Canopy Customizer built with React, TypeScript, and Three.js. It allows users to customize a 10×10 canopy by adding artwork, editing text, changing panel colors, and viewing the final design in both 2D and 3D.

# Features

- 3D Preview: Interactive 3D visualization of the canopy.
- 2D Editor: View and customize individual canopy panels.
- Logo & Artwork: Upload, position, resize, rotate, and remove artwork.
- Text Customization: Add and edit text on the design.
- Color Customization: Change colors of individual canopy sections.
- Live Pricing: View the updated price based on selected options.
- PDF Export: Download the final configuration with 2D and 3D previews.

# Technologies Used

- React.js
- TypeScript
- Vite
- Three.js
- React Three Fiber
- React Three Drei
- Zustand
- Bootstrap
- Lucide React
- jsPDF
- html2canvas

# Getting Started

Follow these steps to run the project locally.

# 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/canopy-customizer.git
```

# 2. Navigate to the Project Folder

```bash
cd canopy-customizer
```

# 3. Install Dependencies

```bash
npm install
```

# 4. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

# Build for Production

To create a production build, run:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

# Project Structure

```text
src/
├── components/
│   ├── customizer/
│   ├── layout/
│   └── preview/
├── services/
├── store/
├── types/
├── App.tsx
└── main.tsx
```

# Notes

- Node.js and npm are required.
- Run `npm install` before starting the application.
- The project uses Vite for local development.

---

Developed as a Three.js / Product Configurator technical assessment.
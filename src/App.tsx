
import { useState, useCallback } from "react";

import Sidebar from "./components/layout/Sidebar";
import BottomBar from "./components/layout/BottomBar";
import PreviewPanel from "./components/preview/PreviewPanel";
import CustomizationPanel from "./components/customizer/CustomizationPanel";

function App() {
  const [activeStep, setActiveStep] = useState(1);
  const [is3DPreview, setIs3DPreview] = useState(true);

  const handleContinue = () => {
    setActiveStep((previous) => Math.min(previous + 1, 3));
  };

  const handleViewModeChange = useCallback((mode: "3d" | "2d") => {
    setIs3DPreview(mode === "3d");
  }, []);

  // Hide right panel in 3D Preview mode.
  const showRightPanel = !is3DPreview;

  return (
    <main className="app-container">
      <div
        className={`main-layout ${
          showRightPanel ? "with-right-panel" : "without-right-panel"
        }`}
      >
        <div className="left-panel">
          <Sidebar
            activeStep={activeStep}
            onStepChange={setActiveStep}
          />
        </div>

        <div className="center-panel">
          <PreviewPanel
            onViewModeChange={handleViewModeChange}
          />
        </div>

        {showRightPanel && (
          <aside className="right-panel">
            <CustomizationPanel activeStep={activeStep} />
          </aside>
        )}
      </div>

      <BottomBar
        activeStep={activeStep}
        onContinue={handleContinue}
      />
    </main>
  );
}

export default App;

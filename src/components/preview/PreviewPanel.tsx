import { useEffect, useState } from "react";

import { Box, Maximize, RotateCcw } from "lucide-react";

import { useConfiguratorStore } from "../store/configuratorStore";

import Preview3D from "./Preview3D";
import Editor2D from "./Editor2D";
import ViewControls from "./ViewControls";

interface PreviewPanelProps {
  onViewModeChange: (mode: "3d" | "2d") => void;
}

export default function PreviewPanel({
  onViewModeChange,
}: PreviewPanelProps) {
  const [view, setView] = useState<"3D" | "2D">("3D");

  const resetColors = useConfiguratorStore(
    (state) => state.resetColors
  );

  const [camera, setCamera] = useState("Front View");
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [resetKey, setResetKey] = useState(0);

  // Keep App.tsx synchronized with the current preview mode.
  useEffect(() => {
    onViewModeChange(view === "3D" ? "3d" : "2d");
  }, [view, onViewModeChange]);

  const handleViewChange = (nextView: "3D" | "2D") => {
    setView(nextView);
  };

  const resetView = () => {
    resetColors();

    setZoom(100);
    setRotation(0);
    setCamera("Front View");

    setResetKey((previous) => previous + 1);
  };

  return (
    <section className="preview-panel">

      {/* TOP TOOLBAR */}
      <div className="preview-toolbar">

        <div className="view-switcher">

          <button
            type="button"
            className={`view-button ${
              view === "3D" ? "active" : ""
            }`}
            onClick={() => handleViewChange("3D")}
          >
            <Box size={18} />
            3D Preview
          </button>

          <button
            type="button"
            className={`view-button ${
              view === "2D" ? "active" : ""
            }`}
            onClick={() => handleViewChange("2D")}
          >
            <Maximize size={18} />
            2D Editor
          </button>

        </div>

        <button
          type="button"
          className="preview-reset-button"
          onClick={resetView}
        >
          <RotateCcw size={16} />
          Reset View
        </button>

      </div>

      {/* MAIN PREVIEW */}
      <div className="preview-stage">

        {view === "3D" ? (
          <Preview3D
            zoom={zoom}
            rotation={rotation}
            camera={camera}
            resetKey={resetKey}
          />
        ) : (
          <Editor2D />
        )}

      </div>

      {/* VIEW CONTROLS */}
      {view === "3D" && (
        <ViewControls
          zoom={zoom}
          rotation={rotation}
          onZoomChange={setZoom}
          onRotationChange={setRotation}
          onReset={resetView}
        />
      )}

    </section>
  );
}
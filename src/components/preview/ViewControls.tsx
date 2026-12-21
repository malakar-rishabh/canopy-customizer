
import {
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

interface Props {
  zoom: number;
  rotation: number;
  onZoomChange: (value: number) => void;
  onRotationChange: (value: number) => void;
  onReset: () => void;
}

export default function ViewControls({
  zoom,
  rotation,
  onZoomChange,
  onRotationChange,
}: Props) {
  return (
    <div className="preview-controls">

      {/* ROTATION CONTROLS */}
      <div className="control-group">
        <div className="control-buttons">

          <button
            type="button"
            className="view-control-button"
            title="Rotate left"
            aria-label="Rotate left"
            onClick={() => onRotationChange(rotation - 15)}
          >
            <RotateCcw size={19} />
          </button>

          <button
            type="button"
            className="view-control-button"
            title="Rotate right"
            aria-label="Rotate right"
            onClick={() => onRotationChange(rotation + 15)}
          >
            <RotateCw size={19} />
          </button>

        </div>

        <small>Rotate</small>
      </div>

      {/* ZOOM CONTROLS */}
      <div className="control-group">
        <div className="control-buttons">

          <button
            type="button"
            className="view-control-button"
            title="Zoom out"
            aria-label="Zoom out"
            disabled={zoom <= 60}
            onClick={() =>
              onZoomChange(Math.max(60, zoom - 10))
            }
          >
            <ZoomOut size={19} />
          </button>

          <button
            type="button"
            className="view-control-button"
            title="Zoom in"
            aria-label="Zoom in"
            disabled={zoom >= 140}
            onClick={() =>
              onZoomChange(Math.min(140, zoom + 10))
            }
          >
            <ZoomIn size={19} />
          </button>

        </div>

        <small>Zoom</small>
      </div>

      {/* <button
        type="button"
        className="view-control-button reset-view"
        onClick={onReset}
      >
        <RefreshCw size={17} />
        Reset View
      </button> */}

    </div>
  );
}

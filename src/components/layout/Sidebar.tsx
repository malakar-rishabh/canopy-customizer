
import { Check } from "lucide-react";
import { ProgressBar } from "react-bootstrap";

import { customizationSteps } from "../data/customizationSteps";
import DownloadPDFButton from "../customizer/DownloadPDFButton";

interface Props {
  activeStep: number;
  onStepChange: (step: number) => void;
}

export default function Sidebar({
  activeStep,
  onStepChange,
}: Props) {
  const progress = Math.round((activeStep / 3) * 100);

  return (
    <aside className="sidebar">

      {/* BRAND LOGO */}
      <div className="brand-logo">
        <div className="brand-mark">
          <svg viewBox="0 0 64 45" fill="none">
            <path
              d="M3 39L31 4L61 39H45L31 22L17 39H3Z"
              fill="#0ba981"
            />
            <path
              d="M22 39L32 27L43 39H22Z"
              fill="#087f68"
            />
          </svg>
        </div>

        <div className="brand-name">
          <strong>CANOPY</strong>
          <strong>STUDIO</strong>
        </div>
      </div>

      {/* SIDEBAR HEADING */}
      <div className="sidebar-heading">
        <h2>Customize your tent</h2>

        <p>
          Design your own 10×10 custom logo canopy tent
          with your brand, colors and artwork.
        </p>
      </div>

      {/* PROGRESS */}
      <div className="progress-heading">
        <strong>Step {activeStep} of 3</strong>
        <span>{progress}%</span>
      </div>

      <ProgressBar
        now={progress}
        className="step-progress"
      />

      {/* CUSTOMIZATION STEPS */}
      <div className="steps-list">
        {customizationSteps.map((step) => {
          const Icon = step.icon;
          const isActive = activeStep === step.id;
          const isCompleted = step.id < activeStep;

          return (
            <button
              key={step.id}
              type="button"
              className={`step-item ${isActive ? "active" : ""}`}
              onClick={() => onStepChange(step.id)}
            >
              <span
                className={`step-number ${
                  isActive ? "current" : ""
                }`}
              >
                {step.id}
              </span>

              <Icon className="step-icon" size={26} />

              <span className="step-content">
                <strong>{step.title}</strong>
                <small>{step.description}</small>
              </span>

              {isCompleted && (
                <span className="completed-icon">
                  <Check size={13} strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* PDF DOWNLOAD - ONLY ON FINAL REVIEW */}
      {activeStep === 3 && (
        <div className="sidebar-pdf-download">
          <div className="sidebar-pdf-heading">
            <strong>Configuration ready!</strong>
            <p>
              Download your final canopy production document.
            </p>
          </div>

          <DownloadPDFButton enabled={true} />
        </div>
      )}

    </aside>
  );
}


import { useState } from "react";
import { Image, FileCheck } from "lucide-react";

import LogoEditor from "./LogoEditor";
import TextEditor from "./TextEditor";
import PricingSummary from "./PricingSummary";


import { useConfiguratorStore } from "../store/configuratorStore";

interface Props {
  activeStep: number;
}

const titles = [
  "Logo & Artwork",
  "Text Customization",
  "Final Review",
];

export default function CustomizationPanel({ activeStep }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const selectedSection = useConfiguratorStore(
    (state) => state.selectedSection
  );

  const artworks = useConfiguratorStore(
    (state) => state.artworks
  );

  const addArtwork = useConfiguratorStore(
    (state) => state.addArtwork
  );

  const removeArtwork = useConfiguratorStore(
    (state) => state.removeArtwork
  );

  const handleUpload = (selectedFile: File) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") return;

      addArtwork(
        reader.result,
        selectedFile.name,
        selectedSection
      );

      setFile(selectedFile);
      setPreview(reader.result);
    };

    reader.onerror = () => {
      alert("Unable to read this image. Please try again.");
    };

    reader.readAsDataURL(selectedFile);
  };

  const removeLogo = () => {
    if (artworks.length > 0) {
      const latestArtwork = artworks[artworks.length - 1];
      removeArtwork(latestArtwork.id);
    }

    setFile(null);
    setPreview("");
  };

  const showArtwork = activeStep === 1;
  const showText = activeStep === 2;
  const showReview = activeStep === 3;

  if (!showArtwork && !showText && !showReview) {
    return null;
  }

  return (
    <section className="customization-panel">

      <div className="customizer-heading">
        <div className="customizer-icon">
          {showReview ? (
            <FileCheck size={28} />
          ) : (
            <Image size={28} />
          )}
        </div>

        <div>
          <h2>{titles[activeStep - 1]}</h2>

          <p>
            {showArtwork
              ? "Upload your logo and customize its position on the canopy."
              : showText
              ? "Add and customize text on your selected canopy section."
              : "Review your complete canopy configuration and download the production PDF."}
          </p>
        </div>
      </div>

      {showArtwork && (
        <>
          <LogoEditor
            file={file}
            preview={preview}
            onUpload={handleUpload}
            onRemove={removeLogo}
          />

          <div className="artwork-editor-hint">
            <strong>Selected section: {selectedSection}</strong>

            <p>
              Your uploaded artwork will appear on this section
              in the 2D editor. Select the image to drag, resize
              or rotate it.
            </p>
          </div>

          <div className="artwork-editor-tips">
            <div>
              <strong>Move</strong>
              <span>Drag the image</span>
            </div>

            <div>
              <strong>Resize</strong>
              <span>Drag a corner handle</span>
            </div>

            <div>
              <strong>Rotate</strong>
              <span>Drag the top handle</span>
            </div>
          </div>
        </>
      )}

      {showText && <TextEditor />}

      {showReview && (
        <div className="final-review-panel">
          <div className="review-intro">
            <FileCheck size={30} />

            <div>
              <h3>Your design is ready!</h3>
              <p>
                Review your pricing and download the production
                specification.
              </p>
            </div>
          </div>

          <PricingSummary />
        </div>
      )}

      {!showReview && <PricingSummary />}

    </section>
  );
}

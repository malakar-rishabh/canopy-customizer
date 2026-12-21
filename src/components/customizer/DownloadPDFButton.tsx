
import { useState } from "react";
import html2canvas from "html2canvas";

import { useConfiguratorStore } from "../store/configuratorStore";
import { generateConfigurationPDF } from "../services/pdfService";

interface DownloadPDFButtonProps {
    enabled: boolean;
}

export default function DownloadPDFButton({
    enabled,

}: DownloadPDFButtonProps) {
    const sectionColors = useConfiguratorStore(
        (state) => state.sectionColors
    );

    const artworks = useConfiguratorStore(
        (state) => state.artworks
    );

    const textElements = useConfiguratorStore(
        (state) => state.textElements
    );

    const premiumFabric = useConfiguratorStore(
        (state) => state.premiumFabric
    );

    const additionalSidePanels = useConfiguratorStore(
        (state) => state.additionalSidePanels
    );

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleDownload = async () => {
        try {
            setLoading(true);
            setError("");

            const previewElement = document.querySelector(
                ".preview-stage"
            ) as HTMLElement | null;

            let previewImage: string | undefined;

            if (previewElement) {
                const canvas = await html2canvas(previewElement, {
                    backgroundColor: "#ffffff",
                    scale: 1.5,
                    useCORS: true,
                    logging: false,
                });

                previewImage = canvas.toDataURL("image/png");
            }

            await generateConfigurationPDF({
                productName: "Custom 10×10 Canopy Tent",
                sectionColors,
                artworks,
                textElements,
                premiumFabric,
                additionalSidePanels,
                previewImage,
            });
        } catch (err) {
            console.error("PDF generation failed:", err);
            setError("Unable to generate PDF. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="download-pdf-wrapper">
            <button
                type="button"
                className="download-pdf-button"
                disabled={!enabled || loading}
                onClick={handleDownload}
            >
                {loading ? "Generating PDF..." : "Download Configuration PDF"}
            </button>

            {error && <p className="pdf-error">{error}</p>}
        </div>
    );
}

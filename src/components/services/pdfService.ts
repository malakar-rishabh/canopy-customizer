
import jsPDF from "jspdf";

import type {
  CanopySection,
  SectionColors,
  Artwork,
  TextElement,
} from "../types/configurator";

import {
  calculatePricing,
  formatPrice,
} from "./pricingService";

interface PDFConfiguration {
  productName: string;
  sectionColors: SectionColors;
  artworks: Artwork[];
  textElements: TextElement[];
  premiumFabric: boolean;
  additionalSidePanels: number;
  previewImage?: string;
}

const SECTION_NAMES: Record<CanopySection, string> = {
  roof: "Roof",
  front: "Front Panel",
  back: "Back Panel",
  left: "Left Panel",
  right: "Right Panel",
};

const formatDate = () =>
  new Date().toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const createConfigurationId = () =>
  `CAN-${Date.now().toString(36).toUpperCase()}`;

async function addImageSafely(
  pdf: jsPDF,
  src: string,
  x: number,
  y: number,
  width: number,
  height: number
) {
  try {
    const image = new Image();
    image.crossOrigin = "anonymous";

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Image could not load"));
      image.src = src;
    });

    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    const context = canvas.getContext("2d");

    if (!context) return;

    context.drawImage(image, 0, 0);

    const dataUrl = canvas.toDataURL("image/png");

    pdf.addImage(dataUrl, "PNG", x, y, width, height);
  } catch {
    pdf.setDrawColor(210, 210, 210);
    pdf.rect(x, y, width, height);
    pdf.setFontSize(8);
    pdf.setTextColor(130, 130, 130);
    pdf.text("Image unavailable", x + 3, y + height / 2);
  }
}

export async function generateConfigurationPDF(
  config: PDFConfiguration
): Promise<void> {
  const pdf = new jsPDF("p", "mm", "a4");

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;

  const configurationId = createConfigurationId();

  const pricing = await calculatePricing({
    premiumFabric: config.premiumFabric,
    additionalSidePanels: config.additionalSidePanels,
    artworks: config.artworks,
  });

  let y = 18;

  const addHeader = (subtitle: string) => {
    pdf.setFillColor(7, 155, 120);
    pdf.rect(0, 0, pageWidth, 5, "F");

    pdf.setTextColor(7, 155, 120);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(19);
    pdf.text("CANOPY STUDIO", margin, 18);

    pdf.setTextColor(90, 90, 90);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.text(subtitle, margin, 24);

    pdf.setTextColor(30, 30, 30);
  };

  const addFooter = (page: number) => {
    pdf.setDrawColor(225, 225, 225);
    pdf.line(
      margin,
      pageHeight - 13,
      pageWidth - margin,
      pageHeight - 13
    );

    pdf.setFontSize(8);
    pdf.setTextColor(120, 120, 120);
    pdf.text(`Configuration ID: ${configurationId}`, margin, pageHeight - 8);
    pdf.text(`Page ${page}`, pageWidth - margin, pageHeight - 8, {
      align: "right",
    });
  };

  const sectionHeading = (heading: string) => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(30, 40, 40);
    pdf.text(heading, margin, y);
    y += 7;
  };

  // PAGE 1: PRODUCT OVERVIEW
  addHeader("PRODUCT CONFIGURATION & PRODUCTION SHEET");

  y = 38;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(17);
  pdf.text(config.productName, margin, y);

  y += 8;

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(100, 100, 100);
  pdf.text(`Configuration ID: ${configurationId}`, margin, y);
  pdf.text(`Generated: ${formatDate()}`, margin, y + 5);

  y += 13;

  sectionHeading("PRODUCT PREVIEW");

  if (config.previewImage) {
    await addImageSafely(
      pdf,
      config.previewImage,
      margin,
      y,
      contentWidth,
      82
    );
  } else {
    pdf.setDrawColor(210, 210, 210);
    pdf.rect(margin, y, contentWidth, 82);
    pdf.setFontSize(10);
    pdf.text(
      "Open the 2D editor or 3D preview before generating the PDF.",
      pageWidth / 2,
      y + 42,
      { align: "center" }
    );
  }

  y += 92;

  sectionHeading("PRODUCT OPTIONS");

  pdf.setFontSize(10);
  pdf.setFont("helvetica", "normal");

  pdf.text(
    `Fabric: ${config.premiumFabric ? "Premium fabric" : "Standard fabric"}`,
    margin,
    y
  );

  y += 7;

  pdf.text(
    `Additional side panels: ${config.additionalSidePanels}`,
    margin,
    y
  );

  y += 13;

  sectionHeading("PANEL COLOURS");

  const sections: CanopySection[] = [
    "roof",
    "front",
    "back",
    "left",
    "right",
  ];

  const swatchWidth = 34;
  const swatchGap = 5;

  sections.forEach((section, index) => {
    const x = margin + index * (swatchWidth + swatchGap);
    const color = config.sectionColors[section];

    pdf.setFillColor(color);
    pdf.rect(x, y, swatchWidth, 13, "F");

    pdf.setDrawColor(190, 190, 190);
    pdf.rect(x, y, swatchWidth, 13);

    pdf.setFontSize(8);
    pdf.setTextColor(40, 40, 40);
    pdf.text(SECTION_NAMES[section], x, y + 19, {
      maxWidth: swatchWidth,
    });

    pdf.setFontSize(7);
    pdf.text(color.toUpperCase(), x, y + 24);
  });

  addFooter(1);

  // PAGE 2: ARTWORK AND TEXT
  pdf.addPage();
  addHeader("ARTWORK & TEXT SPECIFICATIONS");

  y = 38;

  sectionHeading("UPLOADED LOGOS & ARTWORK");

  if (config.artworks.length === 0) {
    pdf.setFontSize(10);
    pdf.text("No artwork uploaded.", margin, y);
    y += 10;
  }

  for (const artwork of config.artworks) {
    if (y > pageHeight - 55) {
      addFooter(2);
      pdf.addPage();
      addHeader("ARTWORK SPECIFICATIONS — CONTINUED");
      y = 38;
    }

    await addImageSafely(
      pdf,
      artwork.src,
      margin,
      y,
      27,
      22
    );

    const textX = margin + 34;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.setTextColor(30, 30, 30);
    pdf.text(artwork.name, textX, y + 5);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);

    pdf.text(
      `Section: ${SECTION_NAMES[artwork.section]}`,
      textX,
      y + 11
    );

    pdf.text(
      `Position: X ${artwork.x}, Y ${artwork.y} | Size: ${artwork.width} × ${artwork.height} | Rotation: ${artwork.rotation}°`,
      textX,
      y + 17
    );

    y += 30;
  }

  y += 5;

  sectionHeading("TEXT CUSTOMIZATION");

  if (config.textElements.length === 0) {
    pdf.setFontSize(10);
    pdf.text("No custom text added.", margin, y);
    y += 10;
  }

  config.textElements.forEach((item) => {
    if (y > pageHeight - 35) {
      addFooter(2);
      pdf.addPage();
      addHeader("TEXT SPECIFICATIONS — CONTINUED");
      y = 38;
    }

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(30, 30, 30);

    pdf.text(item.text, margin, y, {
      maxWidth: contentWidth,
    });

    y += 7;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);

    pdf.text(
      `Section: ${SECTION_NAMES[item.section]} | Font: ${item.fontFamily} | Size: ${item.fontSize} | Weight: ${item.fontWeight}`,
      margin,
      y
    );

    y += 5;

    pdf.text(
      `Colour: ${item.fill} | Alignment: ${item.alignment} | Position: X ${item.x}, Y ${item.y} | Rotation: ${item.rotation}°`,
      margin,
      y
    );

    y += 12;
  });

  addFooter(2);

  // PAGE 3: FINAL PRICE
  pdf.addPage();
  addHeader("FINAL PRICE & ORDER SUMMARY");

  y = 40;

  sectionHeading("PRICE BREAKDOWN");

  pricing.items.forEach((item) => {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);

    pdf.text(
      `${item.label} × ${item.quantity}`,
      margin,
      y
    );

    pdf.text(
      formatPrice(item.total),
      pageWidth - margin,
      y,
      { align: "right" }
    );

    y += 10;
  });

  pdf.setDrawColor(210, 210, 210);
  pdf.line(margin, y, pageWidth - margin, y);

  y += 12;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(15);
  pdf.setTextColor(7, 155, 120);

  pdf.text(
    `TOTAL: ${formatPrice(pricing.total)}`,
    margin,
    y
  );

  y += 18;

  pdf.setTextColor(80, 80, 80);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);

  pdf.text(
    "This document contains the customer-selected canopy configuration for production reference.",
    margin,
    y,
    { maxWidth: contentWidth }
  );

  y += 12;

  pdf.text(
    "Please verify all artwork, colours, placement and dimensions before production.",
    margin,
    y,
    { maxWidth: contentWidth }
  );

  addFooter(3);

  pdf.save(`${configurationId}-production-sheet.pdf`);

  return;
}

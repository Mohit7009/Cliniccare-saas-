import jsPDF from "jspdf";
import html2canvas from "html2canvas-pro";

export interface PDFGenerateOptions {
  filename: string;
  onStart?: () => void;
  onProgress?: (step: string) => void;
  onSuccess?: () => void;
  onError?: (err: any) => void;
  scale?: number;
}

/**
 * Captures an HTML element and downloads it as a high-quality A4 PDF.
 * Clones the target DOM element into an off-screen sandbox to avoid screen-zoom, scrollbar clipping,
 * and mobile-responsive squeezing.
 */
export async function generatePDFFromElement(elementId: string, options: PDFGenerateOptions) {
  if (options.onStart) options.onStart();
  if (options.onProgress) options.onProgress("Preparing layout sandbox...");

  let retries = 2;
  while (retries >= 0) {
    let sandbox: HTMLDivElement | null = null;
    try {
      const element = document.getElementById(elementId);
      if (!element) {
        throw new Error(`Element with id "${elementId}" not found in the DOM.`);
      }

      // Create an off-screen layout sandbox to ensure viewports/scrolls do not clip content
      sandbox = document.createElement("div");
      sandbox.id = "pdf-render-sandbox";
      sandbox.style.position = "absolute";
      sandbox.style.left = "-9999px";
      sandbox.style.top = "0";
      sandbox.style.width = "800px"; // A4 Standard desktop width
      sandbox.style.backgroundColor = "#ffffff";
      sandbox.style.color = "#0f172a";
      sandbox.style.padding = "30px";
      sandbox.style.boxSizing = "border-box";

      // Clone original element
      const clone = element.cloneNode(true) as HTMLElement;

      // Clean clone - remove elements marked with "no-print"
      clone.querySelectorAll(".no-print").forEach((el) => el.remove());

      // Overcome modal scroll limits or fixed height restrictions in the sandbox
      clone.style.maxHeight = "none";
      clone.style.overflow = "visible";
      clone.style.height = "auto";
      clone.style.display = "block";

      sandbox.appendChild(clone);
      document.body.appendChild(sandbox);

      // Wait for layout fonts to render completely
      await document.fonts.ready;

      if (options.onProgress) options.onProgress("Rendering high-resolution canvas...");

      const canvas = await html2canvas(sandbox, {
        scale: options.scale || 2, // 2x scale for retina/high-res crisp text
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        allowTaint: true
      });

      // Remove layout sandbox
      document.body.removeChild(sandbox);
      sandbox = null;

      if (options.onProgress) options.onProgress("Assembling PDF document...");

      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const pdf = new jsPDF("p", "mm", "a4");
      
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Handle multi-page PDFs
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      if (options.onProgress) options.onProgress("Triggering file download...");
      pdf.save(options.filename);

      if (options.onSuccess) options.onSuccess();
      return; // Success
    } catch (error) {
      // Cleanup sandbox if left over
      if (sandbox && document.body.contains(sandbox)) {
        document.body.removeChild(sandbox);
      }

      if (retries === 0) {
        console.error("PDF generation failed after retries:", error);
        if (options.onError) options.onError(error);
        throw error;
      }
      console.warn(`PDF generation failed, retrying... (${retries} retries left)`, error);
      retries--;
      // Wait 300ms before retrying
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }
}

/**
 * Sandboxes an HTML element inside a hidden iframe and opens the native print dialog.
 * This prevents popup blockers from killing the print flow and inherits Tailwind/global styles.
 */
export function printElement(elementId: string) {
  const element = document.getElementById(elementId);
  if (!element) return;

  // Create hidden iframe to bypass popup blockers
  const iframe = document.createElement("iframe");
  iframe.style.position = "absolute";
  iframe.style.width = "0px";
  iframe.style.height = "0px";
  iframe.style.border = "none";
  iframe.style.left = "-9999px";
  iframe.style.top = "-9999px";
  
  document.body.appendChild(iframe);

  const printDocument = iframe.contentWindow?.document || iframe.contentDocument;
  if (!printDocument) {
    alert("Printer subsystem initialization failed. Please check browser settings.");
    return;
  }

  // Copy all active styles from parent document to ensure print matches visual layouts
  let stylesHTML = "";
  for (let i = 0; i < document.styleSheets.length; i++) {
    try {
      const sheet = document.styleSheets[i];
      const rules = sheet.cssRules || sheet.rules;
      stylesHTML += `<style>`;
      for (let j = 0; j < rules.length; j++) {
        stylesHTML += rules[j].cssText;
      }
      stylesHTML += `</style>`;
    } catch (e) {
      if (document.styleSheets[i].href) {
        stylesHTML += `<link rel="stylesheet" href="${document.styleSheets[i].href}">`;
      }
    }
  }

  // Write content & styles to the iframe
  printDocument.write(`
    <html>
      <head>
        <title>Print Document - Aegis OS</title>
        ${stylesHTML}
        <style>
          body {
            font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            margin: 0;
            padding: 30px !important;
            color: #0f172a !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print { display: none !important; }
          @media print {
            body { padding: 0 !important; }
            @page { size: A4; margin: 15mm; }
          }
          /* Standardize layouts inside print container */
          #print-invoice-area, #print-prescription-area, #print-report-area {
            max-height: none !important;
            overflow: visible !important;
            height: auto !important;
          }
        </style>
      </head>
      <body>
        <div style="width: 100%; max-width: 800px; margin: 0 auto;">
          ${element.innerHTML}
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.focus();
              window.print();
              setTimeout(function() {
                window.parent.document.body.removeChild(window.frameElement);
              }, 500);
            }, 300);
          };
        </script>
      </body>
    </html>
  `);
  printDocument.close();
}

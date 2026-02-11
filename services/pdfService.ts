
// Assuming window.pdfjsLib is available via CDN
declare const pdfjsLib: any;

export const extractTextFromPdf = async (file: File): Promise<{ text: string; chunks: string[]; pageCount: number }> => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pageCount = pdf.numPages;
  let fullText = "";
  const chunks: string[] = [];

  for (let i = 1; i <= pageCount; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: any) => item.str).join(" ");
    fullText += pageText + "\n";
    
    // Simple chunking by page
    chunks.push(`--- Page ${i} ---\n${pageText}`);
  }

  return { text: fullText, chunks, pageCount };
};

export const getPdfPreviewUrl = (file: File): string => {
  return URL.createObjectURL(file);
};

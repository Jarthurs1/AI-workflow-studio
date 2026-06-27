import jsPDF from 'jspdf';
import type { RunSkillResponse } from '../types';
import { shouldRenderAsNumberedList, splitSectionIntoItems } from '../utils/formatOutputContent';

const PAGE_MARGIN = 18;
const CONTENT_WIDTH = 174;
const LINE_HEIGHT = 5.5;
const PAGE_BOTTOM = 265;

export interface SkillOutputPdfOptions {
  department?: string;
  exportedAt?: Date;
}

export function sanitizeFileName(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export function buildSkillOutputFileName(skillName: string, exportedAt = new Date()): string {
  const safeName = sanitizeFileName(skillName) || 'skill-output';
  const dateStamp = exportedAt.toISOString().slice(0, 10);
  return `${safeName}-${dateStamp}.pdf`;
}

export function generateSkillOutputPdf(
  skillName: string,
  response: RunSkillResponse,
  options: SkillOutputPdfOptions = {},
): Blob {
  const exportedAt = options.exportedAt ?? new Date();
  const doc = new jsPDF({ unit: 'mm', format: 'letter' });

  doc.setProperties({
    title: `${skillName} - Skill Output`,
    subject: 'Enterprise Product Operating System',
    author: 'Enterprise Product Operating System',
    creator: 'Enterprise Product Operating System',
  });

  let cursorY = PAGE_MARGIN;
  cursorY = writeHeader(doc, skillName, options.department, exportedAt);
  cursorY = writeBodySection(doc, 'Executive Summary', response.summary, cursorY);

  for (const section of response.sections) {
    cursorY = writeBodySection(doc, section.title, section.content, cursorY);
  }

  addPageNumbers(doc);
  return doc.output('blob');
}

export function downloadSkillOutputPdf(
  skillName: string,
  response: RunSkillResponse,
  options: SkillOutputPdfOptions = {},
): void {
  const blob = generateSkillOutputPdf(skillName, response, options);
  const fileName = buildSkillOutputFileName(skillName, options.exportedAt);
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(downloadUrl);
}

function writeHeader(
  doc: jsPDF,
  skillName: string,
  department: string | undefined,
  exportedAt: Date,
): number {
  doc.setFillColor(18, 24, 32);
  doc.rect(0, 0, 216, 42, 'F');

  doc.setTextColor(201, 162, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('ENTERPRISE PRODUCT OPERATING SYSTEM', PAGE_MARGIN, 14);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text(skillName, PAGE_MARGIN, 24);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(220, 228, 240);
  const meta = [
    department ? `Department: ${department}` : null,
    `Exported: ${exportedAt.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}`,
  ]
    .filter(Boolean)
    .join('  |  ');
  doc.text(meta, PAGE_MARGIN, 33);

  doc.setTextColor(30, 36, 48);
  return 52;
}

function writeBodySection(doc: jsPDF, title: string, content: string, startY: number): number {
  let cursorY = ensureSpace(doc, startY, 20);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(30, 36, 48);
  doc.text(title, PAGE_MARGIN, cursorY);
  cursorY += 7;

  const items = splitSectionIntoItems(content);
  const useNumberedList = items && shouldRenderAsNumberedList(title, content);

  if (useNumberedList && items) {
    return writeNumberedItems(doc, items, cursorY);
  }

  return writeParagraph(doc, content, cursorY);
}

function writeNumberedItems(doc: jsPDF, items: string[], startY: number): number {
  let cursorY = startY;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(55, 65, 81);

  items.forEach((item, index) => {
    cursorY = ensureSpace(doc, cursorY, 12);
    const prefix = `${index + 1}. `;
    const lines = doc.splitTextToSize(item, CONTENT_WIDTH - 8);
    doc.setFont('helvetica', 'bold');
    doc.text(prefix, PAGE_MARGIN, cursorY);
    doc.setFont('helvetica', 'normal');
    doc.text(lines, PAGE_MARGIN + 6, cursorY);
    cursorY += lines.length * LINE_HEIGHT + 4;
  });

  return cursorY + 4;
}

function writeParagraph(doc: jsPDF, content: string, startY: number): number {
  let cursorY = startY;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(55, 65, 81);

  const lines = doc.splitTextToSize(content, CONTENT_WIDTH);
  for (const line of lines) {
    cursorY = ensureSpace(doc, cursorY, LINE_HEIGHT);
    doc.text(line, PAGE_MARGIN, cursorY);
    cursorY += LINE_HEIGHT;
  }

  return cursorY + 6;
}

function ensureSpace(doc: jsPDF, cursorY: number, requiredHeight: number): number {
  if (cursorY + requiredHeight <= PAGE_BOTTOM) {
    return cursorY;
  }

  doc.addPage();
  return PAGE_MARGIN;
}

function addPageNumbers(doc: jsPDF): void {
  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(120, 130, 145);
    doc.text(`Page ${page} of ${pageCount}`, 216 - PAGE_MARGIN, 280, { align: 'right' });
  }
}

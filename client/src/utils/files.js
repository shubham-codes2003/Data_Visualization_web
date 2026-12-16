import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export const MAX_MB = 5;

// Returns { columns, rows, source } or throws an Error with a friendly message.
export async function parseFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['csv', 'xlsx', 'xls'].includes(ext)) throw new Error('Unsupported file type. Upload a .csv, .xlsx or .xls file.');
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(`File is too large. The limit is ${MAX_MB} MB.`);
  if (file.size === 0) throw new Error('This file is empty.');

  let rows;
  if (ext === 'csv') {
    const result = await new Promise((resolve) => Papa.parse(file, { header: true, dynamicTyping: true, skipEmptyLines: true, complete: resolve }));
    if (result.errors.some((e) => e.type === 'Delimiter' || e.type === 'Quotes')) throw new Error('Could not read this CSV. Check that it is a valid, comma-separated file.');
    rows = result.data;
  } else {
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    if (!sheet) throw new Error('This workbook has no sheets.');
    rows = XLSX.utils.sheet_to_json(sheet, { defval: null });
  }
  if (!rows.length) throw new Error('No data rows found. Make sure the first row contains column names.');
  const columns = Object.keys(rows[0]).map((c) => c.trim()).filter(Boolean);
  if (!columns.length) throw new Error('No column headers found in the first row.');
  return { columns, rows, source: ext === 'csv' ? 'csv' : 'excel' };
}

export const isNumeric = (v) => v !== '' && v !== null && v !== undefined && !Number.isNaN(Number(v));
export const numericColumns = (columns, rows) => columns.filter((c) => rows.some((r) => isNumeric(r[c])) && rows.filter((r) => r[c] !== '' && r[c] != null).every((r) => isNumeric(r[c])));

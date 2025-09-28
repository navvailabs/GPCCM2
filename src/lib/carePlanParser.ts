export interface ParsedTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export function parseCarePlanText(text: string): ParsedTable[] {
  try {
    if (!text || typeof text !== 'string') {
      return [];
    }

    // Regex to split the text into sections for each table. Case-insensitive.
    // It looks for "Table " followed by a number and a colon.
    const sections = text.split(/(?=Table \d:)/i);
    const parsedTables: ParsedTable[] = [];

    for (const section of sections) {
      if (section.trim() === '') continue;

      const lines = section.trim().split('\n');
      const titleLine = lines.shift()?.replace('📋', '').trim() || 'Care Plan Section';
      
      // Extract the title, removing the "Table X:" part for a cleaner heading.
      const title = titleLine.replace(/Table \d:\s*/i, '');

      // Find the index of the header separator line (e.g., ---|---)
      const separatorIndex = lines.findIndex(line => line.includes('---') && line.includes('|'));

      if (separatorIndex <= 0) { // Separator must be after the header row (index > 0)
        continue;
      }

      const headerLine = lines[separatorIndex - 1];
      const headers = headerLine.split('|').map(h => h.trim());

      const dataLines = lines.slice(separatorIndex + 1);
      
      const rows = dataLines
        .map(line => {
          // Ignore empty lines
          if (line.trim() === '') return null;
          const cells = line.split('|').map(cell => cell.trim());
          // Only include rows that have the same number of columns as the header
          return cells.length === headers.length ? cells : null;
        })
        .filter((row): row is string[] => row !== null && row.some(cell => cell !== '')); // Filter out nulls and completely empty rows

      if (headers.length > 0 && rows.length > 0) {
        parsedTables.push({
          title,
          headers,
          rows,
        });
      }
    }
    
    return parsedTables;
  } catch (error) {
    console.error("Failed to parse care plan text:", error);
    return []; // Return empty array on any parsing error to prevent crash
  }
}

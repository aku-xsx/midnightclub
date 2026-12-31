export interface ParsedSaleData {
  fullName?: string;
  tcNo?: string;
  fatherName?: string;
  birthDate?: string;
  address?: string;
  locId?: string;
  campaignName?: string;
  sellerName?: string;
  saleDate?: string;
  phone?: string;
}

/**
 * Converts DD.MM.YYYY date string to YYYY-MM-DD ISO format
 */
function convertDate(dateStr: string): string {
  const parts = dateStr.split('.');
  if (parts.length === 3) {
    const [day, month, year] = parts;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  return dateStr;
}

/**
 * Parses a free-form text paragraph and extracts sale-related fields.
 * Supports Turkish field labels commonly used in Turkcell/Superonline EÇM operations.
 */
export function parseSaleText(text: string): ParsedSaleData {
  const result: ParsedSaleData = {};

  // Normalize whitespace
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // TC Kimlik No (11 digits, starts with non-zero)
  const tcMatch = normalized.match(/\b([1-9]\d{10})\b/);
  if (tcMatch) {
    result.tcNo = tcMatch[1];
  }

  // Phone number (05xx format, 10-11 digits)
  const phoneMatch = normalized.match(/\b(0[5][0-9]{9})\b/);
  if (phoneMatch) {
    result.phone = phoneMatch[1];
  }

  // LOC ID (various formats: LOC-XXXXX, LOCID, loc id etc.)
  const locMatch = normalized.match(
    /(?:loc[\s\-_]?id|loc\s*no|lokasyon\s*id)[:\s]*([A-Z0-9\-]{4,20})/i
  );
  if (locMatch) {
    result.locId = locMatch[1].trim();
  } else {
    // Try standalone LOC pattern like "LOC-12345" or "LOC12345"
    const locStandalone = normalized.match(/\bLOC[\-]?([A-Z0-9]{4,15})\b/i);
    if (locStandalone) {
      result.locId = locStandalone[0].trim();
    }
  }

  // Dates (DD.MM.YYYY format)
  const dateMatches = normalized.match(/\b(\d{2}\.\d{2}\.\d{4})\b/g);
  if (dateMatches && dateMatches.length > 0) {
    // Try to find sale date by label
    const saleDateMatch = normalized.match(
      /(?:satış\s*tarihi|satis\s*tarihi|tarih)[:\s]*(\d{2}\.\d{2}\.\d{4})/i
    );
    if (saleDateMatch) {
      result.saleDate = convertDate(saleDateMatch[1]);
    }

    // Birth date by label
    const birthDateMatch = normalized.match(
      /(?:doğum\s*tarihi|dogum\s*tarihi|d\.t\.|dt)[:\s]*(\d{2}\.\d{2}\.\d{4})/i
    );
    if (birthDateMatch) {
      result.birthDate = convertDate(birthDateMatch[1]);
    }

    // If no labeled dates found, use first date as sale date
    if (!result.saleDate && dateMatches.length >= 1) {
      result.saleDate = convertDate(dateMatches[0]);
    }
    // Second date as birth date if not found
    if (!result.birthDate && dateMatches.length >= 2) {
      result.birthDate = convertDate(dateMatches[1]);
    }
  }

  // Full Name (Ad Soyad)
  const nameMatch = normalized.match(
    /(?:ad\s*soyad|adı\s*soyadı|müşteri\s*adı|isim)[:\s]+([A-ZÇĞİÖŞÜa-zçğışöşü\s]{3,50}?)(?:\n|$|,|\|)/i
  );
  if (nameMatch) {
    result.fullName = nameMatch[1].trim();
  }

  // Father Name (Baba Adı)
  const fatherMatch = normalized.match(
    /(?:baba\s*adı|baba\s*adi)[:\s]+([A-ZÇĞİÖŞÜa-zçğışöşü\s]{2,30}?)(?:\n|$|,|\|)/i
  );
  if (fatherMatch) {
    result.fatherName = fatherMatch[1].trim();
  }

  // Campaign Name (Kampanya)
  const campaignMatch = normalized.match(
    /(?:kampanya\s*adı|kampanya\s*adi|kampanya)[:\s]+([^\n,|]{3,80}?)(?:\n|$|,|\|)/i
  );
  if (campaignMatch) {
    result.campaignName = campaignMatch[1].trim();
  }

  // Seller Name (Satıcı)
  const sellerMatch = normalized.match(
    /(?:satıcı|satici|temsilci|bayi)[:\s]+([A-ZÇĞİÖŞÜa-zçğışöşü\s]{3,50}?)(?:\n|$|,|\|)/i
  );
  if (sellerMatch) {
    result.sellerName = sellerMatch[1].trim();
  }

  // Address (Adres)
  const addressMatch = normalized.match(
    /(?:adres|adres bilgisi)[:\s]+([^\n]{5,150}?)(?:\n|$)/i
  );
  if (addressMatch) {
    result.address = addressMatch[1].trim();
  }

  return result;
}

/**
 * Attempts to extract a name from raw text when no label is found.
 * Looks for lines with 2-4 capitalized Turkish words.
 */
export function extractNameFromText(text: string): string | undefined {
  const lines = text.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    // Match 2-4 Turkish capitalized words
    if (/^[A-ZÇĞİÖŞÜ][a-zçğışöşü]+(\s[A-ZÇĞİÖŞÜ][a-zçğışöşü]+){1,3}$/.test(trimmed)) {
      return trimmed;
    }
  }
  return undefined;
}

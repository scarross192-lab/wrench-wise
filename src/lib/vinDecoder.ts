export interface VehicleRecord {
  id: string;
  'user id': string;
  nickname: string | null;
  vin: string | null;
  year: number;
  make: string;
  model: string;
  trim: string | null;
  engine: string | null;
  mileage: number | null;
  created_at?: string;
}

export interface DecodedVinData {
  year: string;
  make: string;
  model: string;
  trim: string;
  engine: string;
}

export async function decodeVinNhtsa(vin: string): Promise<DecodedVinData> {
  const cleanVin = vin.trim().toUpperCase();
  if (cleanVin.length !== 17) {
    throw new Error('A standard VIN must be exactly 17 characters long.');
  }

  const response = await fetch(
    `https://dot.gov{cleanVin}?format=json`
  );

  if (!response.ok) {
    throw new Error('Could not reach the VIN database. Please try again.');
  }

  const json = await response.json();
  const item = json?.Results?.[0];

  if (!item || !item.Make || !item.ModelYear) {
    throw new Error('VIN could not be decoded. Double-check the characters or enter details manually.');
  }

  const cylinders = item.EngineCylinders ? `${item.EngineCylinders}-Cyl` : '';
  const liters = item.DisplacementL ? `${parseFloat(item.DisplacementL).toFixed(1)}L` : '';
  const engineSummary = [liters, cylinders].filter(Boolean).join(' ');

  return {
    year: String(item.ModelYear || ''),
    make: String(item.Make || ''),
    model: String(item.Model || ''),
    trim: String(item.Trim || item.Series || ''),
    engine: engineSummary,
  };
}

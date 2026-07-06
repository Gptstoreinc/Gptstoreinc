// Generated demo dataset: state-by-state availability for the geo landing
// pages. Advance products are state-regulated; this models that honestly
// (a few states marked 'coming soon', 19+ age floors in AL/NE).
export interface StateInfo {
  name: string;
  abbr: string;
  slug: string;
  available: boolean;
  minAge: number;
  maxAmount: number;
}

export const STATES: StateInfo[] = [
  { name: 'Alabama', abbr: 'AL', slug: 'alabama', available: true, minAge: 19, maxAmount: 400 },
  { name: 'Alaska', abbr: 'AK', slug: 'alaska', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Arizona', abbr: 'AZ', slug: 'arizona', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Arkansas', abbr: 'AR', slug: 'arkansas', available: true, minAge: 18, maxAmount: 400 },
  { name: 'California', abbr: 'CA', slug: 'california', available: true, minAge: 18, maxAmount: 400 },
  { name: 'Colorado', abbr: 'CO', slug: 'colorado', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Connecticut', abbr: 'CT', slug: 'connecticut', available: false, minAge: 18, maxAmount: 450 },
  { name: 'Delaware', abbr: 'DE', slug: 'delaware', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Florida', abbr: 'FL', slug: 'florida', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Georgia', abbr: 'GA', slug: 'georgia', available: true, minAge: 18, maxAmount: 450 },
  { name: 'Hawaii', abbr: 'HI', slug: 'hawaii', available: true, minAge: 18, maxAmount: 450 },
  { name: 'Idaho', abbr: 'ID', slug: 'idaho', available: true, minAge: 18, maxAmount: 400 },
  { name: 'Illinois', abbr: 'IL', slug: 'illinois', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Indiana', abbr: 'IN', slug: 'indiana', available: true, minAge: 18, maxAmount: 450 },
  { name: 'Iowa', abbr: 'IA', slug: 'iowa', available: true, minAge: 18, maxAmount: 400 },
  { name: 'Kansas', abbr: 'KS', slug: 'kansas', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Kentucky', abbr: 'KY', slug: 'kentucky', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Louisiana', abbr: 'LA', slug: 'louisiana', available: true, minAge: 18, maxAmount: 400 },
  { name: 'Maine', abbr: 'ME', slug: 'maine', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Maryland', abbr: 'MD', slug: 'maryland', available: true, minAge: 18, maxAmount: 450 },
  { name: 'Massachusetts', abbr: 'MA', slug: 'massachusetts', available: true, minAge: 18, maxAmount: 450 },
  { name: 'Michigan', abbr: 'MI', slug: 'michigan', available: true, minAge: 18, maxAmount: 400 },
  { name: 'Minnesota', abbr: 'MN', slug: 'minnesota', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Mississippi', abbr: 'MS', slug: 'mississippi', available: true, minAge: 18, maxAmount: 450 },
  { name: 'Missouri', abbr: 'MO', slug: 'missouri', available: true, minAge: 18, maxAmount: 400 },
  { name: 'Montana', abbr: 'MT', slug: 'montana', available: false, minAge: 18, maxAmount: 500 },
  { name: 'Nebraska', abbr: 'NE', slug: 'nebraska', available: true, minAge: 19, maxAmount: 400 },
  { name: 'Nevada', abbr: 'NV', slug: 'nevada', available: false, minAge: 18, maxAmount: 500 },
  { name: 'New Hampshire', abbr: 'NH', slug: 'new-hampshire', available: true, minAge: 18, maxAmount: 400 },
  { name: 'New Jersey', abbr: 'NJ', slug: 'new-jersey', available: true, minAge: 18, maxAmount: 500 },
  { name: 'New Mexico', abbr: 'NM', slug: 'new-mexico', available: true, minAge: 18, maxAmount: 500 },
  { name: 'New York', abbr: 'NY', slug: 'new-york', available: false, minAge: 18, maxAmount: 500 },
  { name: 'North Carolina', abbr: 'NC', slug: 'north-carolina', available: true, minAge: 18, maxAmount: 450 },
  { name: 'North Dakota', abbr: 'ND', slug: 'north-dakota', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Ohio', abbr: 'OH', slug: 'ohio', available: true, minAge: 18, maxAmount: 450 },
  { name: 'Oklahoma', abbr: 'OK', slug: 'oklahoma', available: true, minAge: 18, maxAmount: 450 },
  { name: 'Oregon', abbr: 'OR', slug: 'oregon', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Pennsylvania', abbr: 'PA', slug: 'pennsylvania', available: true, minAge: 18, maxAmount: 450 },
  { name: 'Rhode Island', abbr: 'RI', slug: 'rhode-island', available: true, minAge: 18, maxAmount: 500 },
  { name: 'South Carolina', abbr: 'SC', slug: 'south-carolina', available: true, minAge: 18, maxAmount: 400 },
  { name: 'South Dakota', abbr: 'SD', slug: 'south-dakota', available: true, minAge: 18, maxAmount: 450 },
  { name: 'Tennessee', abbr: 'TN', slug: 'tennessee', available: true, minAge: 18, maxAmount: 400 },
  { name: 'Texas', abbr: 'TX', slug: 'texas', available: true, minAge: 18, maxAmount: 450 },
  { name: 'Utah', abbr: 'UT', slug: 'utah', available: true, minAge: 18, maxAmount: 450 },
  { name: 'Vermont', abbr: 'VT', slug: 'vermont', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Virginia', abbr: 'VA', slug: 'virginia', available: true, minAge: 18, maxAmount: 450 },
  { name: 'Washington', abbr: 'WA', slug: 'washington', available: true, minAge: 18, maxAmount: 500 },
  { name: 'West Virginia', abbr: 'WV', slug: 'west-virginia', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Wisconsin', abbr: 'WI', slug: 'wisconsin', available: true, minAge: 18, maxAmount: 450 },
  { name: 'Wyoming', abbr: 'WY', slug: 'wyoming', available: true, minAge: 18, maxAmount: 500 },
  { name: 'Washington, D.C.', abbr: 'DC', slug: 'washington-dc', available: true, minAge: 18, maxAmount: 400 },
];

export function stateBySlug(s: string): StateInfo | undefined {
  return STATES.find((st) => st.slug === s);
}

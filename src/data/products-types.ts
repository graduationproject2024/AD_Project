export type MaterialCategory = 'cement' | 'volcanic';
export type BlockStructureType = 'hollow' | 'solid' | 'insulated' | 'sandwich' | 'plumbing';

export interface ProductVariant {
  sku: string;
  sizeLabel: string;
  widthCm: number;
  heightCm: number;
  lengthCm: number;
  faceSizeMm: string;
  dryDensityKgM3: string | null;
  compressiveStrengthMpa: string | null;
  fireResistanceHours: string | null;
  weightKg: string | null;
  absorptionPct: string | null;
  thermalUValue: string | null;
  soundInsulationDb?: string | null;
  piecesPerSqM?: string | null;
  glbModel: string;
  pdfPage: number | null;
  verificationStatus: 'VERIFIED_PDF' | 'VERIFIED_WITH_NOTES' | 'CLIENT_CONFIRMATION_REQUIRED';
  noteAr?: string;
  noteEn?: string;
}

export interface ProductFamily {
  id: string;
  slug: string;
  category: MaterialCategory;
  structureType: BlockStructureType;
  insulationCore: 'none' | 'eps-white' | 'xps-blue';
  insulationRatingBar?: number;
  nameAr: string;
  nameEn: string;
  shortTagAr: string;
  shortTagEn: string;
  descriptionAr: string;
  descriptionEn: string;
  featuresAr: string[];
  featuresEn: string[];
  applicationsAr: string[];
  applicationsEn: string[];
  mainPhoto: string;
  galleryPhotos: string[];
  concreteMaterial: 'cement' | 'volcanic' | 'volcanic-ash';
  hasExplodedCore: boolean;
  isNewRelease?: boolean;
  variants: ProductVariant[];
}

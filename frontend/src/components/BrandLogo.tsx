import { BRAND_NAME } from '../lib/brand.js';

/** The hand-painted logo. Source artwork and alternatives are in brand/logo. */
export default function BrandLogo() {
  return <img className="brand-logo" src="/violella-logo.webp" alt={BRAND_NAME} width={800} height={242} />;
}

export interface DeveloperContactConfig {
  name: string;
  roleEn: string;
  roleNe: string;
  /** Replace with full Facebook profile URL (e.g. https://facebook.com/yourprofile) */
  facebookUrl: string;
  /** Replace with digits only including country code (e.g. 9779800000000) */
  whatsappNumber: string;
  /** Replace with full Instagram profile URL (e.g. https://instagram.com/yourusername) */
  instagramUrl: string;
  /** Replace with email address (e.g. hello@example.com) */
  email: string;
}

export const DEVELOPER_CONTACT: DeveloperContactConfig = {
  name: 'Sushil Giri',
  roleEn: 'Website Developer',
  roleNe: 'वेबसाइट निर्माता',
  facebookUrl: '',
  whatsappNumber: '',
  instagramUrl: '',
  email: '',
};

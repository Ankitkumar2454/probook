export const contacts = {

}

export type ImageObject = {
  key: string;               // backend storage key
  originalName: string;      // original filename
  mimetype: string;          // MIME type
  size: number;              // file size in bytes
  category: string;          // e.g., "images"
  folder: string;            // e.g., "profile"
  uploadedAt: string;        // ISO timestamp
  url: string;               // publicly accessible URL
};
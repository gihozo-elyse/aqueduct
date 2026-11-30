import { v2 as cloudinary } from "cloudinary";

export const config = { api: { bodyParser: { sizeLimit: "10mb" } } };

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ALLOWED = [".jpg", ".jpeg", ".png", ".webp"];

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { adminKey, base64, filename } = req.body;

    if (adminKey !== process.env.ADMIN_KEY) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!filename || typeof filename !== "string") {
      return res.status(400).json({ error: "Invalid filename" });
    }

    const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
    if (!ALLOWED.includes(ext)) {
      return res.status(400).json({ error: "Invalid file type. Allowed: jpg, jpeg, png, webp" });
    }

    if (!base64 || typeof base64 !== "string") {
      return res.status(400).json({ error: "Missing image data" });
    }

    // Ensure the base64 string has the data URI prefix Cloudinary expects.
    // If the frontend already includes it (e.g. "data:image/jpeg;base64,...") pass it through.
    // If it is raw base64 without a prefix, add one.
    const dataUri = base64.startsWith("data:")
      ? base64
      : `data:image/${ext.replace(".", "")};base64,${base64}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: "properties",
      resource_type: "image",
    });

    return res.status(200).json({ url: result.secure_url });

  } catch (err) {
    console.error("Cloudinary upload error:", err?.message || err);
    return res.status(500).json({ error: "Image upload failed. Please try again." });
  }
}

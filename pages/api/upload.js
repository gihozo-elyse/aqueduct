import { v2 as cloudinary } from "cloudinary";

export const config = { api: { bodyParser: { sizeLimit: "10mb" } } };

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ALLOWED = [".jpg", ".jpeg", ".png", ".webp"];

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { adminKey, base64, filename } = req.body;
  if (adminKey !== process.env.ADMIN_KEY) return res.status(401).json({ error: "Unauthorized" });

  const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  if (!ALLOWED.includes(ext)) return res.status(400).json({ error: "Invalid file type" });

  const result = await cloudinary.uploader.upload(base64, { folder: "properties" });

  return res.status(200).json({ url: result.secure_url });
}

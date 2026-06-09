import ImageKit from "imagekit";

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY || "",
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY || "",
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT || "",
});

export async function uploadImageToImageKit(base64Data: string, fileName: string): Promise<string> {
  // Check if private key is still placeholder or empty
  const isKeyConfigured = 
    process.env.IMAGEKIT_PRIVATE_KEY && 
    process.env.IMAGEKIT_PRIVATE_KEY !== "your_imagekit_private_key" &&
    process.env.IMAGEKIT_PRIVATE_KEY.trim() !== "";

  if (!isKeyConfigured) {
    console.log("ImageKit private key not configured. Storing image locally/in-DB as Base64.");
    return base64Data;
  }

  try {
    // ImageKit expects base64 without prefix data:image/...;base64,
    const base64Clean = base64Data.replace(/^data:image\/\w+;base64,/, "");

    const result = await imagekit.upload({
      file: base64Clean,
      fileName: fileName,
      folder: "/fanwars",
    });

    console.log("Successfully uploaded to ImageKit:", result.url);
    return result.url;
  } catch (error) {
    console.error("ImageKit upload error, falling back to local Base64 string:", error);
    return base64Data;
  }
}

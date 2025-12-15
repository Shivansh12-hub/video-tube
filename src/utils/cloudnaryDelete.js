import { v2 as cloudinary } from "cloudinary"
    // Configuration
    cloudinary.config({ 
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
        api_key: process.env.CLOUDINARY_API_KEY, 
        api_secret: process.env.CLOUDINARY_API_SECRET // 
    });

const deleteFileFromCloudinary = async (Public_id) => {
    if (!Public_id) {
        return null
    }
    const deletedDocument = await cloudinary.uploader.destroy(Public_id)
    return deletedDocument;
}


export {
    deleteFileFromCloudinary
}
import { v2 as cloudinary } from "cloudinary"

import fs from "fs"

    // Configuration
    cloudinary.config({ 
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
        api_key: process.env.CLOUDINARY_API_KEY, 
        api_secret: process.env.CLOUDINARY_API_SECRET // 
    });
    
    // //Upload an image

const uploadOnCloudinary = async (localFilePath)=>{
    try {
        // checking if file is available locally or not
        if (!localFilePath) return null;
        //uploading on cloudinary
        const responce = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto" 
        })
        // file is uploaded

        // console.log("file is uploaded on the cloudinary", responce.url);
        fs.unlinkSync(localFilePath);
        return responce;
    } catch (error) {
        fs.unlinkSync(localFilePath)   // remove the locally saved file as the upload operation got failed  
        return null
        }
    }  

    export {uploadOnCloudinary}
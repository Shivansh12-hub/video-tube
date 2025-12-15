import { ApiResponce } from "../utils/ApiRes.js";
import { asyncHandler } from "../utils/asyncHandler.js";


const healthCheck = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(new ApiResponce(200, {},"everyhing looks fine  -->> 'OK' "))
})

export {
    healthCheck
}
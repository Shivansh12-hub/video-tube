import mongoose, { Schema } from "mongoose"

const subscriptionSchema = new Schema({
    subscriber: {
        type: Schema.Types.ObjectId,   // one who is subscribing the channel
        ref:"User"
    },

    channel: {
        type: Schema.Types.ObjectId,
        ref:"User"   // one to whom the user/subscriber is subscribing 
    }
}, { timestamps: true });


export const Subcription = mongoose.model("Subcription", subscriptionSchema);
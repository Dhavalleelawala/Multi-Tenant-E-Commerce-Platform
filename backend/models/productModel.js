import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
{
    vendor:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },

    store:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Store",
        required:true
    },

    category:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Category"
    },

    name:{
        type:String,
        required:true
    },

    slug:{
        type:String,
        unique:true
    },

    description:{
        type:String,
        required:true
    },

    shortDescription:String,

    price:{
        type:Number,
        required:true
    },

    discountPrice:Number,

    stock:{
        type:Number,
        default:0
    },

    sku:{
        type:String,
        unique:true
    },

    brand:String,

    images:[
        {
            public_id:String,
            url:String
        }
    ],

    variants:[
        {
            color:String,
            size:String,
            stock:Number
        }
    ],

    tags:[String],

    averageRating:{
        type:Number,
        default:0
    },

    totalReviews:{
        type:Number,
        default:0
    },

    isFeatured:{
        type:Boolean,
        default:false
    },

    status:{
        type:String,
        enum:["active","inactive"],
        default:"active"
    }
},
{
    timestamps:true
}
);

productSchema.index({ store: 1, status: 1 });
productSchema.index({ vendor: 1 });
productSchema.index({ category: 1 });
productSchema.index({ name: "text", description: "text", brand: "text" });

export default mongoose.model("Product",productSchema);
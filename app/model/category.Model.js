const mongoose = require('mongoose')
const schema = mongoose.Schema

const categorySchema = new schema({
    name:{
       type:String,
       required:true,
    },
    description:{
        type:String,
        required:true
    }
    
},{timestamps:true})

const catModel = mongoose.model("blogcategory",categorySchema)
module.exports = catModel
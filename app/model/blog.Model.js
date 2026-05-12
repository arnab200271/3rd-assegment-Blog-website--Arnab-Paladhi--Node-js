const mongoose = require("mongoose");
const schema = mongoose.Schema;

const blogschema = new schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "authuser",
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "blogcategory",
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    image: {
      type: String,
    },
    status: {
      type: String,
      enum: ["pending", "published"],
      default: "published",
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const blogModel = mongoose.model("writerBlog", blogschema);
module.exports = blogModel;

const mongoose = require('mongoose');
const slugify = require('slugify'); // Assuming you want slugs for posts

const PostSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    unique: true,
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  slug: String, // URL friendly version of the title
  content: {
    type: String,
    required: [true, 'Please add content']
  },
  excerpt: { // Short summary of the content
    type: String,
    maxlength: [500, 'Excerpt cannot be more than 500 characters']
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  featuredImage: {
    type: String,
    default: 'post_default.jpg' // Cambiado de 'no-photo.jpg' a 'post_default.jpg'
  },
  author: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  categories: [{
    type: mongoose.Schema.ObjectId,
    ref: 'Category'
  }],
  tags: [{
    type: mongoose.Schema.ObjectId,
    ref: 'Tag'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true // Adds createdAt and updatedAt automatically
});

// Create post slug from the title
PostSchema.pre('save', function(next) {
  this.slug = slugify(this.title, { lower: true });
  next();
});

// Reverse populate with virtuals (optional, if you want to easily get comments for a post)
// PostSchema.virtual('comments', {
//   ref: 'Comment',
//   localField: '_id',
//   foreignField: 'post',
//   justOne: false
// });


module.exports = mongoose.model('Post', PostSchema);
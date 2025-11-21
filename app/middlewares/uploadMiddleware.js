const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../utils/cloudinary');

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: 'ims/profile',
    public_id: `${Date.now()}-${file.originalname}`.replace(/\s+/g, ''),
    resource_type: 'image',
    allowed_formats: ['jpg','jpeg','png','webp'],
    transformation: [{ width: 600, height: 600, crop: 'limit' }]
  }),
});

module.exports = multer({ storage });

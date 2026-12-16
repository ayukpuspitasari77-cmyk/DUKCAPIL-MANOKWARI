
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,

    params: async (req, file) => {
        return {
            folder: "dukcapil_online",

            resource_type: "raw",

            type: "authenticated",

            public_id:
                Date.now() + "-" +
                Math.round(Math.random() * 1000000) +
                "-" + file.originalname.replace(/\.[^/.]+$/, ""),

            format: file.originalname.split(".").pop().toLowerCase()
        };
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(
            "Format file harus PDF, JPG, JPEG, atau PNG."
        ));
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 10
    }
});

module.exports = upload;

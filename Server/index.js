const express = require("express");
const axios = require("axios");
const mongoose = require("mongoose");
const { HfInference } = require("@huggingface/inference");
const app = express();
const cors = require("cors");
const bodyParser = require("body-parser");
require("dotenv").config();

const port = 5000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());

const multer = require("multer");
const path = require("path");
const fs = require("fs");
const hf = new HfInference(process.env.HF_API_KEY);

const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
app.use("/uploads", express.static(uploadDir));

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

app.listen(port, () => {
  try {
    console.log(`Server is running ${port}`);
    mongoose.connect(process.env.MONGO_URI);
    console.log("db connection established");
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
});
//admin schema
const adminSchema = new mongoose.Schema(
  {
    admin_name: { type: String, required: true },
    admin_email: { type: String, required: true },
    admin_password: { type: String, required: true },
  },
  { timestamps: true },
);

const Admin = mongoose.model("tbl_admin", adminSchema);

//type
const typeSchema = new mongoose.Schema(
  {
    type_name: { type: String, required: true },
  },
  { timestamps: true },
);
const Type = mongoose.model("tbl_type", typeSchema);

//Creator
const creatorSchema = new mongoose.Schema(
  {
    creator_name: { type: String, required: true },
    creator_email: { type: String, required: true },
    creator_password: { type: String, required: true },
    type_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_type",
      required: true,
    },

    status: { type: String, default: "Active" }, // ⭐ ADD THIS

    creator_title: { type: String, default: "" },
    creator_location: { type: String, default: "" },
    creator_tagline: { type: String, default: "" },
    creator_bio: { type: String, default: "" },
    creator_avatar: { type: String, default: "" },
    creator_socials: { type: Array, default: [] },
    creator_categories: { type: Array, default: [] },
    creator_skills: { type: Array, default: [] },
    creator_contact_info: { type: Object, default: {} },
  },
  { timestamps: true },
);
const Creator = mongoose.model("tbl_creator", creatorSchema);

//link
const linkSchema = new mongoose.Schema(
  {
    link_url: { type: String, required: true },
    creator_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_creator",
      required: true,
    },
  },
  { timestamps: true },
);
const Link = mongoose.model("tbl_link", linkSchema);

//collaborater
const collaboraterSchema = new mongoose.Schema(
  {
    collaborater_name: { type: String, required: true },
    collaborater_email: { type: String, required: true },
    collaborater_password: { type: String, required: true },

    status: { type: String, default: "Active" }, // ⭐ ADD THIS

    collaborater_contact: { type: Number },
    collaborater_title: { type: String, default: "" },
    collaborater_location: { type: String, default: "" },
    collaborater_tagline: { type: String, default: "" },
    collaborater_bio: { type: String, default: "" },
    collaborater_avatar: { type: String, default: "" },
    collaborater_socials: { type: Array, default: [] },
    collaborater_categories: { type: Array, default: [] },
    collaborater_skills: { type: Array, default: [] },
    collaborater_contact_info: { type: Object, default: {} },
  },
  { timestamps: true },
);
const Collaborater = mongoose.model("tbl_collaborater", collaboraterSchema);

//collaboration request
const collaborationRequestSchema = new mongoose.Schema(
  {
    request_file: { type: String, required: true },
    request_details: { type: String, required: true },
    request_date: { type: String, required: true },
    request_status: { type: String, required: true },
    request_estimateddate: { type: String, required: true },
    creator_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_creator",
      required: true,
    },
  },
  { timestamps: true },
);
const CollaborationRequest = mongoose.model(
  "tbl_collaboration_request",
  collaborationRequestSchema,
);

// new messahe schema
const workshopMessageSchema = new mongoose.Schema(
  {
    request_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_collabrequest",
      required: true,
    },
    sender_id: String,
    sender_role: String,
    message: String,
    isSubmission: { type: Boolean, default: false }, // ✅ added
    files: [
      {
        name: { type: String },
        url: { type: String },
        type: { type: String },
        size: { type: Number },
      },
    ],
    default: [],
  },
  { timestamps: true },
);

const WorkshopMessage = mongoose.model(
  "tbl_workshop_messages",
  workshopMessageSchema,
);

//chat
const chatSchema = new mongoose.Schema(
  {
    chat_message: { type: String, required: true },
    fromCollaborater_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_collaborater",
      required: true,
    },
    toCollaborater_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_collaborater",
      required: true,
    },
    fromCreator_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_creator",
      required: true,
    },
    toCreator_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_creator",
      required: true,
    },
    chat_datetime: { type: String, required: true },
  },
  { timestamps: true },
);
const Chat = mongoose.model("tbl_chat", chatSchema);

//posts
const postSchema = new mongoose.Schema(
  {
    post_details: { type: String, required: true },
    post_datetime: { type: String, required: true },
    post_totallike: { type: String, required: true },
    post_totalcomment: { type: String, required: true },
  },
  { timestamps: true },
);
const Post = mongoose.model("tbl_post", postSchema);

//post file
const postfileSchema = new mongoose.Schema(
  {
    postfile_file: { type: String, required: true },
    post_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_post",
      required: true,
    },
  },
  { timestamps: true },
);
const postfile = mongoose.model("tbl_postfile", postfileSchema);

//likes
const likeSchema = new mongoose.Schema(
  {
    collaborater_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_collaborater",
      required: false,
    },
    post_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_post",
      required: true,
    },
    creator_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_creator",
      required: false,
    },
  },
  { timestamps: true },
);
const like = mongoose.model("tbl_like", likeSchema);

//complaints
const complaintSchema = new mongoose.Schema(
  {
    complaint_title: { type: String, required: true },
    complaint_content: { type: String, required: true },

    complaint_status: {
      type: String,
      default: "Pending",
    },

    reporter_role: String, // creator or collaborator
    reporter_id: String,

    creator_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_creator",
      required: false,
    },

    collaborater_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_collaborater",
      required: false,
    },

    post_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_post",
      required: false,
    },
  },
  { timestamps: true },
);
const Complaint = mongoose.model("tbl_complaint", complaintSchema);

//comment
const CommentSchema = new mongoose.Schema(
  {
    comment_content: { type: String, required: true },
    post_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_post",
    },
    user_name: { type: String },
    user_avatar: { type: String },
    collaborater_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_collaborater",
      required: false,
    },
    creator_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_creator",
      required: false,
    },
  },
  { timestamps: true },
);
const Comment = mongoose.model("tbl_comment", CommentSchema);

//apis----------------
app.post("/collaborater/register", async (req, res) => {
  try {
    const { collaborater_name, collaborater_email, collaborater_password } =
      req.body;

    const exists = await Collaborater.findOne({ collaborater_email });
    if (exists) {
      return res.status(400).json({ message: "Already exists" });
    }

    const newCollaborater = new Collaborater({
      collaborater_name,
      collaborater_email,
      collaborater_password,
    });

    await newCollaborater.save();

    res.status(201).json({ message: "Registered successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});
app.post("/admin/addCategory", async (req, res) => {
  try {
    const { type_name } = req.body;

    const exists = await Type.findOne({ type_name });
    if (exists) {
      return res.status(400).json({ msg: "Already exists" });
    }

    const newCategory = new Type({ type_name });
    await newCategory.save();

    return res.status(200).json({ msg: "Category added successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server Error" });
  }
});

//category fetch
app.get("/admin/fetchCategory", async (req, res) => {
  try {
    const Categories = await Type.find();
    res.status(200).json({ Categories });
    console.log(Categories);
  } catch (err) {
    res.status(500).json({ msg: "Server Error" });
  }
});

app.delete("/admin/deleteCategory/:id", async (req, res) => {
  try {
    const deleted = await Type.findByIdAndDelete(req.params.id);
    if (deleted) {
      return res.status(200).json({ msg: "deleted Successfully" });
    }
    if (!deleted) {
      return res.status(200).json({ msg: "could not delete" });
    }
  } catch (err) {
    res.status(500).json({ msg: "server Error" });
  }
});

app.put("/admin/editCategory/:editId", async (req, res) => {
  try {
    const { type_name } = req.body;

    const updated = await Type.findByIdAndUpdate(
      req.params.editId,
      { type_name },
      { new: true },
    );

    if (updated) {
      return res.status(200).json({ msg: "Updated successfully" });
    } else {
      return res.status(404).json({ msg: "Category not found" });
    }
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

app.post("/creator/register", async (req, res) => {
  try {
    const { creator_name, creator_email, creator_password, type_id } = req.body;
    const exists = await Creator.findOne({ creator_email });
    if (exists) {
      return res.status(409).json({ message: "Already exists" });
    }

    const newCreator = new Creator({
      creator_name,
      creator_email,
      creator_password,
      type_id,
    });
    await newCreator.save();

    res.status(201).json({ message: "Registered successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

app.post("/Login", async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(req.body);

    if (!email || !password) {
      return res.status(400).json({ msg: "empty" });
    }

    const creator = await Creator.findOne({
      creator_email: email,
      creator_password: password,
    });
    if (creator) {
      return res.send({
        role: "creator",
        id: creator._id,
        name: creator.creator_name,
        avatar: creator.creator_avatar,
        message: "creator Login successful",
      });
    }

    const collaborater = await Collaborater.findOne({
      collaborater_email: email,
      collaborater_password: password,
    });
    if (collaborater) {
      return res.send({
        role: "collaborater",
        id: collaborater._id,
        name: collaborater.collaborater_name,
        avatar: collaborater.collaborater_avatar,
        message: "collaborater Login successful",
      });
    }

    const admin = await Admin.findOne({
      admin_email: email,
      admin_password: password,
    });
    if (admin) {
      return res.send({
        role: "admin",
        id: admin._id,
        message: "admin Login successful",
      });
    }

    return res.status(401).json({ msg: "Invalid credentials" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ msg: "Server Error" });
  }
});

// Profile Endpoints
app.get("/creator/profile/:id", async (req, res) => {
  try {
    const creator = await Creator.findById(req.params.id);
    if (!creator) return res.status(404).json({ msg: "Creator not found" });
    res.status(200).json(creator);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

app.put("/creator/profile/:id", upload.single("avatar"), async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.creator_socials)
      updateData.creator_socials = JSON.parse(updateData.creator_socials);
    if (updateData.creator_categories)
      updateData.creator_categories = JSON.parse(updateData.creator_categories);
    if (updateData.creator_skills)
      updateData.creator_skills = JSON.parse(updateData.creator_skills);
    if (updateData.creator_contact_info)
      updateData.creator_contact_info = JSON.parse(
        updateData.creator_contact_info,
      );

    if (req.file) {
      updateData.creator_avatar = `/uploads/${req.file.filename}`;
    }

    const updated = await Creator.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });
    res.status(200).json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

app.get("/collaborater/profile/:id", async (req, res) => {
  try {
    const collab = await Collaborater.findById(req.params.id);
    if (!collab) return res.status(404).json({ msg: "Collaborator not found" });
    res.status(200).json(collab);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

app.put(
  "/collaborater/profile/:id",
  upload.single("avatar"),
  async (req, res) => {
    try {
      const updateData = { ...req.body };
      if (updateData.collaborater_socials)
        updateData.collaborater_socials = JSON.parse(
          updateData.collaborater_socials,
        );
      if (updateData.collaborater_categories)
        updateData.collaborater_categories = JSON.parse(
          updateData.collaborater_categories,
        );
      if (updateData.collaborater_skills)
        updateData.collaborater_skills = JSON.parse(
          updateData.collaborater_skills,
        );
      if (updateData.collaborater_contact_info)
        updateData.collaborater_contact_info = JSON.parse(
          updateData.collaborater_contact_info,
        );

      if (req.file) {
        updateData.collaborater_avatar = `/uploads/${req.file.filename}`;
      }

      const updated = await Collaborater.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true },
      );
      res.status(200).json(updated);
    } catch (err) {
      console.error(err);
      res.status(500).json({ msg: "Server error" });
    }
  },
);

// Artwork / Portfolio Post Endpoints for Creator Home
app.post("/creator/artwork", upload.single("image"), async (req, res) => {
  try {
    const { title, description, category, medium, creator_id } = req.body;
    let imageUrl = "";
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const newPost = new Post({
      post_details: JSON.stringify({
        title,
        description,
        category,
        medium,
        imageUrl,
        creator_id,
      }),
      post_datetime: new Date().toISOString(),
      post_totallike: "0",
      post_totalcomment: "0",
    });
    await newPost.save();

    res
      .status(201)
      .json({ msg: "Artwork uploaded successfully", post: newPost });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

app.get("/creator/artworks/:creator_id", async (req, res) => {
  try {
    const artworks = await Post.find({});
    // Filter artworks that contain the specific creator_id in post_details JSON string
    const creatorArtworks = artworks.filter((a) => {
      try {
        const details = JSON.parse(a.post_details);
        return details.creator_id === req.params.creator_id;
      } catch (e) {
        return false;
      }
    });
    // Parse the details for the response
    const formattedArtworks = creatorArtworks.map((a) => {
      const details = JSON.parse(a.post_details);
      return {
        id: a._id,
        title: details.title,
        description: details.description,
        category: details.category,
        medium: details.medium,
        image: details.imageUrl,
        date: a.post_datetime,
      };
    });
    res.status(200).json(formattedArtworks);
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
});

// --- NEW EXHIBITION GALLERY ENDPOINTS ---

// 1. Get all artworks (posts) sorted by latest
app.get("/api/artworks/all", async (req, res) => {
  try {
    const artworks = await Post.find({}).sort({ post_datetime: -1 });

    // Parse details and fetch creator info for each artwork
    const populatedArtworks = await Promise.all(
      artworks.map(async (a) => {
        try {
          const details = JSON.parse(a.post_details);
          const creator = await Creator.findById(details.creator_id);

          return {
            id: a._id,
            title: details.title,
            description: details.description,
            category: details.category,
            medium: details.medium,
            image: details.imageUrl,
            date: a.post_datetime,
            likes: parseInt(a.post_totallike) || 0,
            commentCount: parseInt(a.post_totalcomment) || 0,
            creator: creator
              ? {
                  id: creator._id,
                  name: creator.creator_name,
                  avatar: creator.creator_avatar,
                  title: creator.creator_title,
                  location: creator.creator_location,
                }
              : null,
          };
        } catch (e) {
          return null;
        }
      }),
    );

    // Filter out any potential parsing failures
    const validArtworks = populatedArtworks.filter((a) => a !== null);
    res.status(200).json(validArtworks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error fetching artworks" });
  }
});

// 2. Get a single artwork by ID
app.get("/api/artworks/:id", async (req, res) => {
  try {
    const artwork = await Post.findById(req.params.id);
    if (!artwork) return res.status(404).json({ msg: "Artwork not found" });

    const details = JSON.parse(artwork.post_details);
    const creator = await Creator.findById(details.creator_id);

    res.status(200).json({
      id: artwork._id,
      title: details.title,
      description: details.description,
      category: details.category,
      medium: details.medium,
      image: details.imageUrl,
      date: artwork.post_datetime,
      likes: parseInt(artwork.post_totallike) || 0,
      commentCount: parseInt(artwork.post_totalcomment) || 0,
      creator: creator
        ? {
            id: creator._id,
            name: creator.creator_name,
            avatar: creator.creator_avatar,
            title: creator.creator_title,
            location: creator.creator_location,
            bio: creator.creator_bio,
            skills: creator.creator_skills,
          }
        : null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error fetching artwork" });
  }
});

// 3. Toggle Like on an artwork
app.post("/api/artworks/:id/like", async (req, res) => {
  try {
    const { user_id, user_role } = req.body;
    const postId = req.params.id;

    // Build query based on role
    const query = { post_id: postId };
    if (user_role === "creator") query.creator_id = user_id;
    else if (user_role === "collaborater") query.collaborater_id = user_id;
    else return res.status(400).json({ msg: "Invalid user role" });

    // Check if like exists
    const existingLike = await like.findOne(query);
    const post = await Post.findById(postId);

    let currentLikes = parseInt(post.post_totallike) || 0;

    if (existingLike) {
      // Unlike
      await like.findByIdAndDelete(existingLike._id);
      currentLikes = Math.max(0, currentLikes - 1);
    } else {
      // Like
      const newLike = new like(query);
      await newLike.save();
      currentLikes += 1;
    }

    // Update post like count
    post.post_totallike = currentLikes.toString();
    await post.save();

    res.status(200).json({ liked: !existingLike, totalLikes: currentLikes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error toggling like" });
  }
});

// 4. Get like status for a user
app.post("/api/artworks/:id/likestatus", async (req, res) => {
  try {
    const { user_id, user_role } = req.body;
    const postId = req.params.id;

    const query = { post_id: postId };
    if (user_role === "creator") query.creator_id = user_id;
    else if (user_role === "collaborator") query.collaborater_id = user_id;
    else return res.status(200).json({ liked: false });

    const existingLike = await like.findOne(query);
    res.status(200).json({ liked: !!existingLike });
  } catch (error) {
    res.status(500).json({ msg: "Server error checking like status" });
  }
});

// 5. Get comments for an artwork
app.get("/api/artworks/:id/comments", async (req, res) => {
  try {
    console.log("COMMENT BODY:", req.body);
    const comments = await Comment.find({ post_id: req.params.id }).sort({
      createdAt: -1,
    });

    const formattedComments = comments.map((c) => ({
      id: c._id,
      user: c.user_name || "Unknown User",
      avatar: c.user_avatar || "https://i.pravatar.cc/40?img=70",
      time: c.createdAt,
      text: c.comment_content,
    }));

    res.status(200).json(formattedComments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error fetching comments" });
  }
});

// 6. Post a comment on an artwork
app.post("/api/artworks/:id/comment", async (req, res) => {
  try {
    const { user_id, user_role, user_name, user_avatar, text } = req.body;
    const postId = req.params.id;

    if (!text || text.trim() === "")
      return res.status(400).json({ msg: "Comment text cannot be empty" });

    const newCommentData = {
      comment_content: text,
      post_id: postId,
      user_name,
      user_avatar,
    };

    if (user_role === "creator") newCommentData.creator_id = user_id;
    else if (user_role === "collaborater")
      newCommentData.collaborater_id = user_id;

    const newComment = new Comment(newCommentData);
    await newComment.save();

    // Increment post total comment count
    const post = await Post.findById(postId);
    if (post) {
      const currentComments = parseInt(post.post_totalcomment) || 0;
      post.post_totalcomment = (currentComments + 1).toString();
      await post.save();
    }

    res.status(201).json({
      id: newComment._id,
      user: newComment.user_name,
      avatar: newComment.user_avatar,
      time: newComment.createdAt,
      text: newComment.comment_content,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error posting comment" });
  }
});

// Collaborator Requirement Endpoints
const RequirementSchema = new mongoose.Schema({
  title: String,
  description: String,
  budget: String,
  deadline: String,
  category: String,
  status: { type: String, default: "Open" },
  collaborater_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "tbl_collaborater",
    required: true,
  },
  created_at: { type: Date, default: Date.now },
});
const Requirement =
  mongoose.models.tbl_requirement ||
  mongoose.model("tbl_requirement", RequirementSchema);

const RequirmentApplicantsSchema = new mongoose.Schema(
  {
    requirement_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_requirment",
      required: true,
    },
    creator_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tbl_requirment",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);
const RequirmentAppicants =
  mongoose.model.tbl_requirmentapplicants ||
  mongoose.model("tbl_requirmentapplicants", RequirmentApplicantsSchema);

app.post("/collaborater/requirement", async (req, res) => {
  try {
    const { title, description, budget, deadline, category, collaborater_id } =
      req.body;
    const newReq = new Requirement({
      title,
      description,
      budget,
      deadline,
      category,
      collaborater_id,
    });
    await newReq.save();
    res.status(201).json({ msg: "Requirement posted", requirement: newReq });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

app.get("/collaborater/requirements/:collaborater_id", async (req, res) => {
  try {
    const requirements = await Requirement.find({
      collaborater_id: req.params.collaborater_id,
    }).sort({ created_at: -1 });
    res.status(200).json(requirements);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// ------------- NEW COLLABORATIONS ENDPOINTS -------------

// Collab Request schema
const CollabRequestSchema = new mongoose.Schema({
  type: { type: String, required: true }, // "Application" or "DirectRequest"
  requirement_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "tbl_requirement",
    required: false,
  },
  creator_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "tbl_creator",
    required: true,
  },
  collaborater_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "tbl_collaborater",
    required: true,
  },
  message: { type: String, required: true },
  status: { type: String, default: "Pending" }, // "Pending", "Accepted", "Rejected"
  created_at: { type: Date, default: Date.now },
});
const CollabRequest = mongoose.model("tbl_collabrequest", CollabRequestSchema);

// 1. Fetch available requirements (Creator view)
app.get("/collabs/available", async (req, res) => {
  try {
    const collabs = await Requirement.find({ status: "Open" })
      .populate("collaborater_id", "collaborater_name collaborater_title")
      .sort({ createdAt: -1 });
    res.status(200).json(collabs);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// 2. Creator applying to a requirement
app.post("/collabs/apply", async (req, res) => {
  try {
    const { type, requirement_id, creator_id, collaborater_id, message } =
      req.body;

    // check if already applied
    const exists = await CollabRequest.findOne({ requirement_id, creator_id });
    if (exists) return res.status(400).json({ msg: "Already applied!" });

    const newReq = new CollabRequest({
      type,
      requirement_id,
      creator_id,
      collaborater_id,
      message,
    });
    await newReq.save();

    res.status(201).json({ msg: "Application sent successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// 3. Get incoming requests for Creator
app.get("/collabs/creator/requests/:crid", async (req, res) => {
  try {
    const requests = await CollabRequest.find({
      creator_id: req.params.crid,
      type: "DirectRequest",
      status: "Pending",
    }).populate("collaborater_id", "collaborater_name collaborater_title");
    res.status(200).json(requests);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// 4. Accept/Reject a CollabRequest (either side can trigger based on status)
app.put("/api/collabs/respond/:request_id", async (req, res) => {
  try {
    const { status } = req.body; // <-- THIS WAS MISSING

    let newStatus = status;

    if (status === "Accepted") {
      newStatus = "Ongoing";
    }

    const request = await CollabRequest.findByIdAndUpdate(
      req.params.request_id,
      { status: newStatus },
      { new: true },
    );

    res.status(200).json({ msg: `Request ${newStatus}`, request });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// If accepted and it was an application to a requirement, mark requirement appropriately if desired
// (Here we keep the requirement open unless manually closed by collaborator, but this is customizable)

// 5. Fetch requirements posted by a collaborator
app.get("/api/collabs/collaborator/posts/:clid", async (req, res) => {
  try {
    const posts = await Requirement.find({
      collaborater_id: req.params.clid,
    }).sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// 6. Fetch applicants tracking to a collaborator
app.get("/collabs/collaborator/applicants/:clid", async (req, res) => {
  try {
    const applicants = await CollabRequest.find({
      collaborater_id: req.params.clid,
      status: "Pending",
      type: "Application",
    })
      .populate("creator_id", "creator_name creator_title")
      .populate("requirement_id", "title");
    res.status(200).json(applicants);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// 7. Fetch ongoing accepted collaborations for collaborator
app.get("/api/collabs/collaborator/ongoing/:clid", async (req, res) => {
  try {
    const acceptedRequests = await CollabRequest.find({
      collaborater_id: req.params.clid,
      status: "Ongoing",
      type: "Application",
    })
      .populate("creator_id", "creator_name")
      .populate("requirement_id", "title");

    res.status(200).json(acceptedRequests);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

app.get("/collaborater/creators/", async (req, res) => {
  try {
    const creators = await Creator.find()
      .select("creator_avatar creator_name type_id creator_tagline")
      .populate("type_id", "type_name")
      .lean();
    res.status(200).json({ creators });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

app.delete("/collaborater/requirment/:reqId", async (req, res) => {
  try {
    const delete_requirment = await Requirement.findByIdAndDelete(
      req.params.reqId,
    );
    res.status(200).json({ msg: "requirment deleted succesfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});
app.post("/collabs/direct-request", async (req, res) => {
  try {
    const { creator_id, collaborater_id, message } = req.body;

    // prevent duplicate request
    const exists = await CollabRequest.findOne({
      creator_id,
      collaborater_id,
      type: "DirectRequest",
      status: "Pending",
    });

    if (exists) {
      return res.status(400).json({ msg: "Request already sent" });
    }

    const newRequest = new CollabRequest({
      type: "DirectRequest",
      creator_id,
      collaborater_id,
      message,
    });

    await newRequest.save();

    res.status(201).json({ msg: "Request sent successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

app.get("/api/collabs/collaborator/completed/:clid", async (req, res) => {
  try {
    const completedRequests = await CollabRequest.find({
      collaborater_id: req.params.clid,
      status: "Completed",
    })
      .populate("creator_id", "creator_name")
      .populate("requirement_id", "title");

    res.status(200).json(completedRequests);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

app.get("/api/collabs/creator/completed/:crid", async (req, res) => {
  try {
    const completedRequests = await CollabRequest.find({
      creator_id: req.params.crid,
      status: "Completed",
    })
      .populate("collaborater_id", "collaborater_name")
      .populate("requirement_id", "title");

    res.status(200).json(completedRequests);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

app.get("/api/collabs/creator/ongoing/:crid", async (req, res) => {
  try {
    const ongoing = await CollabRequest.find({
      creator_id: req.params.crid,
      status: "Ongoing",
    })
      .populate("collaborater_id", "collaborater_name")
      .populate("requirement_id", "title");

    res.status(200).json(ongoing);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

//for  workshopppp
// to load msg
app.get("/api/workshop/messages/:requestId", async (req, res) => {
  try {
    const messages = await WorkshopMessage.find({
      request_id: new mongoose.Types.ObjectId(req.params.requestId),
    }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

app.get("/api/workshop/:requestId", async (req, res) => {
  try {
    const request = await CollabRequest.findById(req.params.requestId)
      .populate("creator_id", "creator_name")
      .populate("collaborater_id", "collaborater_name")
      .populate("requirement_id");

    if (!request) {
      return res.status(404).json({ msg: "Collaboration not found" });
    }

    const project = {
      id: request._id,
      title: request.requirement_id?.title,
      description: request.requirement_id?.description,
      deadline: request.requirement_id?.deadline,
      budget: request.requirement_id?.budget,
      category: request.requirement_id?.category,
      creator: request.creator_id?.creator_name,
      collaborator: request.collaborater_id?.collaborater_name,
      status: request.status,
    };

    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// to send msg
app.post("/api/workshop/send", upload.array("files"), async (req, res) => {
  try {
    console.log("req.body:", req.body);
    console.log("req.files:", req.files);

    const { request_id, sender_id, sender_role, message, isSubmission } =
      req.body;

    // ✅ ONLY use req.files — ignore req.body.files entirely
    const files = (req.files || []).map((file) => ({
      name: file.originalname,
      url: `/uploads/${file.filename}`,
      type: file.mimetype,
      size: file.size,
    }));

    console.log("files to save:", files);

    const newMessage = new WorkshopMessage({
      request_id,
      sender_id,
      sender_role,
      message,
      isSubmission: isSubmission === "true",
      files,
    });

    await newMessage.save();
    res.json({ msg: "Message sent" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

app.get("/api/artworks/creator/:creatorId", async (req, res) => {
  try {
    const posts = await Post.find({}).sort({ post_datetime: -1 });

    const creatorWorks = posts
      .map((p) => {
        try {
          const details = JSON.parse(p.post_details);

          if (details.creator_id === req.params.creatorId) {
            return {
              _id: p._id,
              title: details.title,
              image: details.imageUrl,
              date: p.post_datetime,
            };
          }

          return null;
        } catch {
          return null;
        }
      })
      .filter(Boolean)
      .slice(0, 6);

    res.json(creatorWorks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Failed to fetch creator artworks" });
  }
});
//dropdown
app.get("/collabs/categories", async (req, res) => {
  try {
    const requirements = await Requirement.find({}, "category");

    const categories = [
      ...new Set(requirements.map((r) => r.category).filter(Boolean)),
    ];

    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Failed to fetch categories" });
  }
});

//dashboard admin
app.get("/admin/dashboard", async (req, res) => {
  try {
    const creators = await Creator.countDocuments();
    const collaborators = await Collaborater.countDocuments();
    const collaborations = await Requirement.countDocuments();
    const categories = await Type.countDocuments();
    const reports = await Complaint.countDocuments();
    const artworks = await Post.countDocuments();

    res.json({
      creators,
      collaborators,
      collaborations,
      categories,
      reports,
      artworks,
    });
  } catch (err) {
    res.status(500).json({ msg: "Failed to load dashboard data" });
  }
});

app.get("/admin/recent-artworks", async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).limit(5);

    const artworks = posts.map((p) => {
      const details = JSON.parse(p.post_details);

      return {
        id: p._id,
        title: details.title,
        creator_id: details.creator_id,
        image: details.imageUrl,
        date: p.post_datetime,
      };
    });

    res.json(artworks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Failed to fetch recent artworks" });
  }
});

app.get("/admin/creators", async (req, res) => {
  try {
    const creators = await Creator.find()
      .populate("type_id", "type_name")
      .select("creator_name creator_email status type_id");

    res.json(creators);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch creators" });
  }
});

app.put("/admin/creator/ban/:id", async (req, res) => {
  try {
    await Creator.findByIdAndUpdate(req.params.id, {
      status: "Banned",
    });

    res.json({ msg: "Creator banned" });
  } catch (err) {
    res.status(500).json({ msg: "Ban failed" });
  }
});

app.put("/admin/creator/unban/:id", async (req, res) => {
  try {
    await Creator.findByIdAndUpdate(req.params.id, {
      status: "Active",
    });

    res.json({ msg: "Creator unbanned" });
  } catch (err) {
    res.status(500).json({ msg: "Unban failed" });
  }
});

app.delete("/admin/creator/:id", async (req, res) => {
  try {
    await Creator.findByIdAndDelete(req.params.id);

    res.json({ msg: "Creator deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Delete failed" });
  }
});
app.get("/admin/collaborators", async (req, res) => {
  try {
    const collabs = await Collaborater.find().select(
      "collaborater_name collaborater_email status",
    );

    res.json(collabs);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch collaborators" });
  }
});
app.put("/admin/collaborator/ban/:id", async (req, res) => {
  try {
    await Collaborater.findByIdAndUpdate(req.params.id, {
      status: "Banned",
    });

    res.json({ msg: "Collaborator banned" });
  } catch (err) {
    res.status(500).json({ msg: "Ban failed" });
  }
});
app.put("/admin/collaborator/unban/:id", async (req, res) => {
  try {
    await Collaborater.findByIdAndUpdate(req.params.id, {
      status: "Active",
    });

    res.json({ msg: "Collaborator unbanned" });
  } catch (err) {
    res.status(500).json({ msg: "Unban failed" });
  }
});
app.delete("/admin/collaborator/:id", async (req, res) => {
  try {
    await Collaborater.findByIdAndDelete(req.params.id);

    res.json({ msg: "Collaborator deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Delete failed" });
  }
});

app.get("/admin/collabs", async (req, res) => {
  try {
    const collabs = await CollabRequest.find()
      .populate("creator_id", "creator_name")
      .populate("collaborater_id", "collaborater_name")
      .populate("requirement_id", "title")
      .sort({ created_at: -1 });

    res.json(collabs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Failed to fetch collaborations" });
  }
});

app.put("/admin/collabs/terminate/:id", async (req, res) => {
  try {
    const updated = await CollabRequest.findByIdAndUpdate(
      req.params.id,
      { status: "Rejected" },
      { new: true },
    );

    res.json({
      msg: "Collaboration terminated",
      collab: updated,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Failed to terminate collaboration" });
  }
});

app.get("/admin/reports", async (req, res) => {
  try {
    const reports = await Complaint.find()
      .populate("creator_id", "creator_name")
      .populate("collaborater_id", "collaborater_name")
      .populate("post_id", "title image")
      .sort({ createdAt: -1 });

    const formattedReports = await Promise.all(
      reports.map(async (r) => {
        let reporterName = "Unknown";

        if (r.reporter_role === "creator") {
          const creator = await Creator.findById(r.reporter_id);
          reporterName = creator?.creator_name || "Creator";
        }

        if (r.reporter_role === "collaborater") {
          const collab = await Collaborater.findById(r.reporter_id);
          reporterName = collab?.collaborater_name || "Collaborator";
        }

        return {
          ...r.toObject(),
          reporter_name: reporterName,
        };
      }),
    );

    res.json(formattedReports);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Failed to fetch reports" });
  }
});

app.put("/admin/report/resolve/:id", async (req, res) => {
  try {
    await Complaint.findByIdAndUpdate(req.params.id, {
      complaint_status: "Resolved",
    });

    res.json({ msg: "Report resolved" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

app.put("/admin/report/dismiss/:id", async (req, res) => {
  try {
    await Complaint.findByIdAndUpdate(req.params.id, {
      complaint_status: "Dismissed",
    });

    res.json({ msg: "Report dismissed" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// submit report
app.post("/report", async (req, res) => {
  try {
    const {
      complaint_title,
      complaint_content,
      creator_id,
      collaborater_id,
      post_id,
      reporter_role,
      reporter_id,
    } = req.body;

    const newReport = new Complaint({
      complaint_title,
      complaint_content,
      creator_id,
      collaborater_id,
      post_id,
      reporter_role,
      reporter_id,
      complaint_status: "Pending",
    });

    await newReport.save();

    res.json({ msg: "Report submitted successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

app.put("/settings/update/:role/:id", async (req, res) => {
  try {
    const { role, id } = req.params;
    const { name } = req.body;

    if (role === "creator") {
      await Creator.findByIdAndUpdate(id, {
        creator_name: name,
      });
    }

    if (role === "collaborater") {
      await Collaborater.findByIdAndUpdate(id, {
        collaborater_name: name,
      });
    }

    res.json({ msg: "Profile updated" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

app.put("/settings/password/:role/:id", async (req, res) => {
  try {
    const { role, id } = req.params;
    const { password } = req.body;

    if (role === "creator") {
      await Creator.findByIdAndUpdate(id, {
        creator_password: password,
      });
    }

    if (role === "collaborater") {
      await Collaborater.findByIdAndUpdate(id, {
        collaborater_password: password,
      });
    }

    res.json({ msg: "Password updated" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

app.get("/gallery", async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).limit(3);

    const gallery = posts.map((p) => {
      const details = JSON.parse(p.post_details);

      return {
        id: p._id,
        title: details.title,
        description: details.description,
        category: details.category,
        medium: details.medium,
        image: details.imageUrl,
        creator_id: details.creator_id,
      };
    });

    res.json(gallery);
  } catch (err) {
    console.error("Gallery API error:", err);
    res.status(500).json({ msg: "Failed to load gallery" });
  }
});

// ai
async function generateText(prompt) {
  try {
    const response = await fetch(
      "https://router.huggingface.co/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "meta-llama/Llama-3.1-8B-Instruct:cerebras",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 200,
          temperature: 0.7,
        }),
      },
    );

    const raw = await response.text();
    console.log("HF raw response:", raw);

    const data = JSON.parse(raw);
    return (
      data.choices[0]?.message?.content?.trim() || "No response generated."
    );
  } catch (err) {
    console.error("HF fetch error:", err.message);
    return "AI generation failed.";
  }
}
app.post("/api/ai/generate-description", async (req, res) => {
  try {
    const { title, category, medium } = req.body;

    const prompt = `
Write a short artistic description for an artwork.

Title: ${title}
Category: ${category}
Medium: ${medium}
`;

    const result = await generateText(prompt);

    res.json({ text: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "AI generation failed" });
  }
});

app.post("/api/ai/rewrite-requirement", async (req, res) => {
  try {
    const { text } = req.body;

    const prompt = `
Rewrite this collaboration requirement professionally:

${text}
`;

    const result = await generateText(prompt);

    res.json({ text: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "AI rewrite failed" });
  }
});

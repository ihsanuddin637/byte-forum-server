require("dotenv").config();
const express = require("express");
const app = express();
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const stripe = require("stripe")(process.env.STRIPE_SK_KEY);
const port = process.env.PORT || 3000;

const admin = require("firebase-admin");
const decoded = Buffer.from(process.env.FB_SERVICE_KEY, "base64").toString(
  "utf8"
);
const serviceAccount = JSON.parse(decoded);

app.use(cors());
app.use(express.json());

// MongoDB Connection
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.mm63pmb.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const verifyFirebaseToken = async (req, res, next) => {
  const authHeaders = req.headers?.authorization;

  if (!authHeaders || !authHeaders.startsWith("Bearer ")) {
    return res.status(401).send({ message: "Unauthorized Access" });
  }
  const token = authHeaders.split(" ")[1];
  try {
    const decode = await admin.auth().verifyIdToken(token);
    req.decode = decode;
    next();
  } catch (error) {
    return res.status(401).send({ message: "Unauthorized Access" });
  }
};

const verifyTokenEmail = async (req, res, next) => {
  if (req.params.email !== req.decode.email) {
    return res.status(403).send({ message: "Forbidden Access" });
  }
  next();
};

async function run() {
  try {
    // Database Collections
    const postCollection = client.db("byteForumDB").collection("post");
    const userCollection = client.db("byteForumDB").collection("user");
    const tagCollection = client.db("byteForumDB").collection("tag");
    const announcementCollection = client
      .db("byteForumDB")
      .collection("announcement");
    const commentCollection = client.db("byteForumDB").collection("comment");
    const reportedCommentCollection = client
      .db("byteForumDB")
      .collection("reportedComment");

    // ===========================
    // GET Requests
    // ===========================

    app.get("/post-data-count", async (req, res) => {
      const count = await postCollection.estimatedDocumentCount();
      res.send({ count });
    });

    app.get("/post-data", verifyFirebaseToken, async (req, res) => {
      const postData = req.body;
      const result = await postCollection.find(postData).toArray();
      res.send(result);
    });

    app.get("/post-data/order", async (req, res) => {
      const result = await postCollection.find({}).sort({ time: -1 }).toArray();
      res.send(result);
    });

    app.get("/post-data/popularity", async (req, res) => {
      try {
        const result = await postCollection
          .aggregate([
            {
              $addFields: {
                voteDifference: { $subtract: ["$upVote", "$downVote"] },
              },
            },
            {
              $sort: { voteDifference: -1, time: -1 }, // Popular + most recent
            },
          ])
          .toArray();

        res.send(result);
      } catch (error) {
        console.error("Error in popularity route:", error);
        res.status(500).send({ error: "Failed to fetch popular posts." });
      }
    });

    app.get("/post-data/:id", async (req, res) => {
      const id = req.params.id;
      const result = await postCollection.findOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    app.get("/user-data", async (req, res) => {
      const user = req.body;
      const result = await userCollection.find(user).toArray();
      res.send(result);
    });

    app.get("/user-data-count/", async (req, res) => {
      const count = await postCollection.estimatedDocumentCount();
      res.send({ count });
    });

    app.get(
      "/user/:email",
      verifyFirebaseToken,
      verifyTokenEmail,
      async (req, res) => {
        const result = await postCollection
          .find({ email: req.params.email })
          .toArray();
        res.send(result);
      }
    );

    app.get("/user-post-count/:email", async (req, res) => {
      const email = req.params.email;
      const count = await postCollection.countDocuments({ email });
      res.send({ count });
    });

    app.get(
      "/my-post/user/:email",
      verifyFirebaseToken,
      verifyTokenEmail,
      async (req, res) => {
        const result = await postCollection
          .find({ email: req.params.email })
          .sort({ time: -1 })
          .limit(3)
          .toArray();
        res.send(result);
      }
    );

    app.get(
      "/users/:email",
      verifyFirebaseToken,
      verifyTokenEmail,
      async (req, res) => {
        const result = await userCollection.findOne({
          email: req.params.email,
        });
        res.send(result);
      }
    );

    app.get("/users/role/:email", async (req, res) => {
      const result = await userCollection.findOne({ email: req.params.email });
      res.send({ role: result?.role });
    });

    app.get("/tag-data", async (req, res) => {
      const tag = req.body;
      const result = await tagCollection.find(tag).toArray();
      res.send(result);
    });

    app.get("/announcement-data", async (req, res) => {
      const announcement = req.body;
      const result = await announcementCollection.find(announcement).toArray();
      res.send(result);
    });

    app.get("/comment-data", verifyFirebaseToken, async (req, res) => {
      const comment = req.body;
      const result = await commentCollection.find(comment).toArray();
      res.send(result);
    });

    // POST /individual-comment-counts
    app.post("/individual-comment-counts", async (req, res) => {
      const { postIds } = req.body;

      try {
        const counts = await Promise.all(
          postIds.map(async (postId) => {
            const count = await commentCollection.countDocuments({ postId });
            return { postId, commentCount: count };
          })
        );

        res.send(counts);
      } catch (err) {
        res.status(500).send({ error: "Failed to fetch comment counts" });
      }
    });

    app.get("/reported-comment", verifyFirebaseToken, async (req, res) => {
      const reportedComment = req.body;
      const result = await reportedCommentCollection
        .find(reportedComment)
        .toArray();
      res.send(result);
    });

    app.get("/reported-comment-count", async (req, res) => {
      const count = await reportedCommentCollection.estimatedDocumentCount();
      res.send({ count });
    });

    app.get("/post-comment-data/:id", verifyFirebaseToken, async (req, res) => {
      const id = req.params.id;
      const query = { postId: id };
      const result = await commentCollection.find(query).toArray();
      res.send(result);
    });

    app.get("/post-comment-count/:id", async (req, res) => {
      const id = req.params.id;
      const query = { postId: id };
      const count = await commentCollection.countDocuments(query);
      res.send({ count });
    });

    app.get("/my-comment/:email", async (req, res) => {
      const result = await commentCollection
        .find({ post_owner_email: req.params.email })
        .toArray();
      res.send(result);
    });

    app.get("/search-by-tag", async (req, res) => {
      const search = req.query.search;
      if (!search)
        return res.status(400).json({ message: "Search term is required." });

      try {
        const result = await postCollection
          .find({ category: { $regex: new RegExp(search, "i") } })
          .toArray();
        res.status(200).json(result);
      } catch (error) {
        console.error("Error searching by tag:", error);
        res.status(500).json({ message: "Internal server error" });
      }
    });

    app.get("/pagination", async (req, res) => {
      const page = parseInt(req.query.page) || 0;
      const limit = parseInt(req.query.limit) || 5;
      const skip = page * limit;

      const result = await postCollection
        .find({})
        .sort({ time: -1 })
        .skip(skip)
        .limit(limit)
        .toArray();

      res.send(result);
    });

    app.get("/my-post-pagination/:email", async (req, res) => {
      const email = req.params.email;
      const page = parseInt(req.query.page) || 0;
      const limit = parseInt(req.query.limit) || 10;
      const skip = page * limit;

      const result = await postCollection
        .find({ email })
        .sort({ time: -1 })
        .skip(skip)
        .limit(limit)
        .toArray();

      res.send(result);
    });

    app.get("/comment-pagination/:id", async (req, res) => {
      const id = req.params.id;
      const query = { postId: id };
      const page = parseInt(req.query.page) || 0;
      const limit = parseInt(req.query.limit) || 10;
      const skip = page * limit;

      const result = await commentCollection
        .find(query)
        .sort({ time: -1 })
        .skip(skip)
        .limit(limit)
        .toArray();

      res.send(result);
    });

    app.get("/user-data-pagination", async (req, res) => {
      const page = parseInt(req.query.page) || 0;
      const limit = parseInt(req.query.limit) || 10;
      const skip = page * limit;

      const result = await userCollection
        .find({})
        .sort({ time: -1 })
        .skip(skip)
        .limit(limit)
        .toArray();

      res.send(result);
    });

    app.get("/reported-comment-pagination", async (req, res) => {
      const page = parseInt(req.query.page) || 0;
      const limit = parseInt(req.query.limit) || 10;
      const skip = page * limit;

      const result = await reportedCommentCollection
        .find({})
        .sort({ time: -1 })
        .skip(skip)
        .limit(limit)
        .toArray();

      res.send(result);
    });

    // ===========================
    // POST Requests
    // ===========================

    app.post("/post-data", verifyFirebaseToken, async (req, res) => {
      const postData = req.body;
      postData.time = new Date().toISOString();
      const result = await postCollection.insertOne(postData);
      res.send(result);
    });

    app.post("/user-data", async (req, res) => {
      const userData = req.body;
      userData.membership = "Bronze";
      userData.role = "Client";

      const alreadyExist = await userCollection.findOne({
        email: userData?.email,
      });
      if (alreadyExist) return;
      const result = await userCollection.insertOne(userData);
      res.send(result);
    });

    app.post("/tag-data", verifyFirebaseToken, async (req, res) => {
      const tag = req.body;
      const result = await tagCollection.insertOne(tag);
      res.send(result);
    });

    app.post("/announcement-data", verifyFirebaseToken, async (req, res) => {
      const announcement = req.body;
      const result = await announcementCollection.insertOne(announcement);
      res.send(result);
    });

    app.post("/comment-data", async (req, res) => {
      const comment = req.body;
      const result = await commentCollection.insertOne(comment);
      res.send(result);
    });

    app.post("/reported-comment", async (req, res) => {
      const reportedComment = req.body;
      const result = await reportedCommentCollection.insertOne(reportedComment);
      res.send(result);
    });

    app.post("/create-payment", async (req, res) => {
      const { price } = req.body;
      const amount = Math.round(price * 100);
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: "usd",
        payment_method_types: ["card"],
      });
      res.send({ clientSecret: paymentIntent.client_secret });
    });

    // ===========================
    // PATCH Requests
    // ===========================

    app.patch("/post-data/upVote/:id", async (req, res) => {
      try {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) {
          return res.status(400).send({ error: "Invalid ID format" });
        }
        const query = { _id: new ObjectId(id) };
        const updateDoc = { $inc: { upVote: 1 } };
        const options = { upsert: false };
        const result = await postCollection.updateOne(
          query,
          updateDoc,
          options
        );
        res.send(result);
      } catch (error) {
        console.error("Error in upvote route:", error);
        res.status(500).send({ error: "Internal server error" });
      }
    });

    app.patch("/post-data/downVote/:id", async (req, res) => {
      try {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) {
          return res.status(400).send({ error: "Invalid ID format" });
        }
        const query = { _id: new ObjectId(id) };
        const updateDoc = { $inc: { downVote: 1 } };
        const options = { upsert: false };
        const result = await postCollection.updateOne(
          query,
          updateDoc,
          options
        );
        res.send(result);
      } catch (error) {
        console.error("Error in upvote route:", error);
        res.status(500).send({ error: "Internal server error" });
      }
    });

    app.patch("/user/role/:email", async (req, res) => {
      const email = req.params.email;
      const { role } = req.body;

      const filter = { email: email };
      const updateDoc = {
        $set: { role: role }, // Correct way to update the 'role' field
      };

      const result = await userCollection.updateOne(filter, updateDoc);
      res.send(result);
    });

    app.patch("/update/membership/:email", async (req, res) => {
      const email = req.params.email;
      const { membership } = req.body;

      const filter = { email: email };
      const updateDoc = {
        $set: { membership: membership },
      };
      const result = await userCollection.updateOne(filter, updateDoc);
      res.send(result);
    });

    // ===========================
    // DELETE Requests
    // ===========================

    app.delete("/post-delete/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await postCollection.deleteOne(query);
      res.send(result);
    });

    app.delete("/user-delete/:email", async (req, res) => {
      const email = req.params.email;
      const query = { email: email };
      const result = await userCollection.deleteOne(query);
      res.send(result);
    });

    app.delete("/reported-comment-delete/:email", async (req, res) => {
      const email = req.params.email;
      const query = { commenter_email: email };
      const result = await reportedCommentCollection.deleteOne(query);
      res.send(result);
    });

    // ===========================
    // Connect to DB
    // ===========================

    // await client.connect();
    // await client.db("admin").command({ ping: 1 });
    console.log("✅ Successfully connected to MongoDB!");
  } finally {
    // Optionally close later
  }
}

run().catch(console.dir);

// Default Route
app.get("/", (req, res) => {
  res.send("Hello From Byte Forum Server!");
});

// Start Server
app.listen(port, () => {
  console.log(`🚀 Byte Forum Server running on port ${port}`);
});

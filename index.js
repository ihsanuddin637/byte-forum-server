require("dotenv").config();
const express = require("express");
const app = express();
var cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.mm63pmb.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)

    const postCollection = client.db("byteForumDB").collection("post");
    const userCollection = client.db("byteForumDB").collection("user");
    const tagCollection = client.db("byteForumDB").collection("tag");
    const announcementCollection = client
      .db("byteForumDB")
      .collection("announcement");
    const commentCollection = client
      .db("byteForumDB")
      .collection("comment");

    // All Post Get request
    app.get("/post-data", async (req, res) => {
      const postData = req.body;
      const result = await postCollection.find(postData).toArray();
      res.send(result);
    });

    app.get("/post-data/order", async (req, res) => {
      const cursor = postCollection.find({}).sort({ time: -1 });
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get("/post-data/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await postCollection.findOne(query);
      res.send(result);
    });

    // app.get("/users", async (req, res) => {
    //   const { search } = req.query;

    //   try {
    //     let query = {};
    //     if (search) {
    //       query = { name: { $regex: search, $options: "i" } }; // case-insensitive search
    //     }
    //     const users = await User.find(query);
    //     res.json(users);
    //   } catch (err) {
    //     res.status(500).json({ message: "Server Error", error: err.message });
    //   }
    // });

    // Get Request by All User Data
    app.get("/user-data", async (req, res) => {
      const user = req.body;
      const result = await userCollection.find(user).toArray();
      res.send(result);
    });

    // Post Get request by email
    app.get("/user/:email", async (req, res) => {
      const email = req.params.email;
      const query = { email: email };
      const result = await postCollection.find(query).toArray();
      res.send(result);
    });

    // Post Get request by email with limited data
    app.get("/my-post/user/:email", async (req, res) => {
      const email = req.params.email;
      const query = { email: email };
      const result = await postCollection.find(query).limit(3).toArray();
      res.send(result);
    });

    // User Get request by email
    app.get("/users/:email", async (req, res) => {
      const email = req.params.email;
      const query = { email: email };
      const result = await userCollection.findOne(query);
      res.send(result);
    });

    // User Get request by email for role
    app.get("/users/role/:email", async (req, res) => {
      const email = req.params.email;
      const query = { email: email };
      const result = await userCollection.findOne(query);
      res.send({ role: result?.role });
    });

    // Tag Get request
    app.get("/tag-data", async (req, res) => {
      const tag = req.body;
      const result = await tagCollection.find(tag).toArray();
      res.send(result);
    });

    // Announcement Get request
    app.get("/announcement-data", async (req, res) => {
      const announcement = req.body;
      const result = await announcementCollection.find(announcement).toArray();
      res.send(result);
    });

      app.get("/search-by-tag", async (req, res) => {
    const search = req.query.search;

    if (!search) {
      return res.status(400).json({ message: "Search term is required." });
    }

    try {
      const result = await postCollection
        .find({
          category: { $regex: new RegExp(search, "i") }, // case-insensitive match
        })
        .toArray();

      res.status(200).json(result);
    } catch (error) {
      console.error("Error searching by tag:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

    // All Post - Post request
    app.post("/post-data", async (req, res) => {
      const postData = req.body;
      postData.time = new Date().toISOString();
      const result = await postCollection.insertOne(postData);
      res.send(result);
    });

    // User Post request
    app.post("/user-data", async (req, res) => {
      const userData = req.body;
      userData.membership = "Bronze";
      userData.role = "client";
      const alreadyExist = await userCollection.findOne({
        email: userData?.email,
      });
      if (alreadyExist) {
        return;
      }
      const result = await userCollection.insertOne(userData);
      res.send(result);
    });

    // Tag Post request
    app.post("/tag-data", async (req, res) => {
      const tag = req.body;
      const result = await tagCollection.insertOne(tag);
      res.send(result);
    });

    // Announcement  Post request
    app.post("/announcement-data", async (req, res) => {
      const announcement = req.body;
      const result = await announcementCollection.insertOne(announcement);
      res.send(result);
    });

    // Comment  Post request
    app.post("/comment-data", async (req, res) => {
      const comment = req.body;
      const result = await commentCollection.insertOne(comment);
      res.send(result);
    });

    // Comment  Post request
    // app.post("/create-payment", async (req, res) => {
    //   const {price} = req.body;
    //   // const result = await commentCollection.insertOne(comment);
    //   console.log(price)
    //   res.send({price});
    // });

    await client.connect();
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello From Byte Forum Server!");
});

app.listen(port, () => {
  console.log(`Byte Forum Server Running on port ${port}`);
});

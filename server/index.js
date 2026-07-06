import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { MongoClient, ObjectId } from "mongodb";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5050;
const client = new MongoClient(process.env.MONGO_URI);

let usersCollection;

async function connectDB() {
    try {
        await client.connect();

        const database = client.db("client-server");
        usersCollection = database.collection("users");

        console.log("MongoDB connected successfully");
    } catch (error) {
        console.log("MongoDB connection failed:", error);
    }
}

connectDB();

app.get("/", (req, res) => {
    res.json({
        message: "Server is running",
    });
});

app.post("/users", async (req, res) => {
    try {
        const newUser = req.body;

        const result = await usersCollection.insertOne(newUser);

        res.status(201).json({
            message: "User created successfully",
            data: result,
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to create user",
            error: error.message,
        });
    }
});

app.get("/users", async (req, res) => {
    try {
        const users = await usersCollection.find().toArray();

        res.status(200).json({
            message: "Users fetched successfully",
            data: users,
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch users",
            error: error.message,
        });
    }
});

app.get("/users/:id", async (req, res) => {
    try {
        const id = req.params.id;

        const user = await usersCollection.findOne({
            _id: new ObjectId(id),
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        res.status(200).json({
            message: "User fetched successfully",
            data: user,
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch user",
            error: error.message,
        });
    }
});

app.put("/users/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const updatedUser = req.body;

        const result = await usersCollection.updateOne(
            { _id: new ObjectId(id) },
            {
                $set: updatedUser,
            }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        res.status(200).json({
            message: "User updated successfully",
            data: result,
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to update user",
            error: error.message,
        });
    }
});

app.delete("/users/:id", async (req, res) => {
    try {
        const id = req.params.id;

        const result = await usersCollection.deleteOne({
            _id: new ObjectId(id),
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        res.status(200).json({
            message: "User deleted successfully",
            data: result,
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete user",
            error: error.message,
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
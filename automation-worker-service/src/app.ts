import express, { Request, Response } from "express";
import Airtable from "airtable";
import dotenv from "dotenv";
import { createClient } from "redis";
import { Collection, MongoClient } from "mongodb";

dotenv.config();

const app = express();
const port = process.env.LEADS_PORT || 3002;

const airtable = new Airtable({ apiKey: process.env.AIRTABLE_PAT });
const base = airtable.base(process.env.AIRTABLE_BASE_ID || "");

app.use(express.json());

const redisClient = createClient();
redisClient.on("error", (err) => console.log("Redis Client Error", err));
redisClient
  .connect()
  .then(() => {
    console.log("Redis client connected successfully from API server.");
  })
  .catch((err) => {
    console.error("Failed to connect Redis client from API server.", err);
  });

app.get("/leads", async (req: Request, res: Response) => {
  try {
    const records = await base("Leads").select().all();
    const leads = records.map((record) => ({
      id: record.id,
      ...record.fields,
    }));
    res.status(200).json(leads);
  } catch (error) {
    console.error("Leads download error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/leads/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const record = await base("Leads").find(id);
    if (!record) {
      return res.status(404).json({ message: "Lead not found" });
    }
    res.status(200).json({ id: record.id, ...record.fields });
  } catch (error) {
    console.error("Lead download error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/leads", async (req: Request, res: Response) => {
  try {
    const newLeadData = req.body;
    const createdRecords = await base("Leads").create([{ fields: newLeadData }]);
    const newLead = createdRecords.map((record) => ({ id: record.id, ...record.fields }));

    await redisClient.publish("new-lead-events", JSON.stringify({ leadId: newLead[0].id }));
    console.log(`A message about a new lead has been published: ${newLead[0].id}`);

    res.status(201).json(newLead[0]);
  } catch (error) {
    console.error("Lead creation error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/leads/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;
    const updatedRecords = await base("Leads").update([{ id, fields: updatedData }]);
    const updatedLead = updatedRecords.map((record) => ({ id: record.id, ...record.fields }));
    res.status(200).json(updatedLead[0]);
  } catch (error) {
    console.error("Lead update error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/leads/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await base("Leads").destroy([id]);
    res.status(204).send();
  } catch (error) {
    console.error("Lead deletion error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/aggregated-leads", async (req: Request, res: Response) => {
  let client: MongoClient | null = null;
  try {
    client = await MongoClient.connect(process.env.MONGO_URI || "mongodb://localhost:27017");
    const db = client.db("marketing-platform");
    const collection: Collection = db.collection("aggregatedLeads");
    const data = await collection.find({}).toArray();
    res.status(200).json(data);
  } catch (error) {
    console.error("Error fetching aggregated data:", error);
    res.status(500).json({ message: "Server error" });
  } finally {
    if (client) {
      await client.close();
    }
  }
});

app.listen(port, () => {
  console.log(`Leads API running on port ${port}`);
});

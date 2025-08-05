import { MongoClient, Collection } from "mongodb";
import Airtable from "airtable";
import dotenv from "dotenv";
import { createClient } from "redis";

dotenv.config();

const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017";
const client = new MongoClient(mongoUri);

const airtable = new Airtable({ apiKey: process.env.AIRTABLE_PAT });
const base = airtable.base(process.env.AIRTABLE_BASE_ID || "");

async function aggregateAndSaveLeads() {
  console.log("--- Starting aggregation process ---");
  try {
    await client.connect();
    console.log("1. Successfully connected to MongoDB database.");

    const db = client.db("marketing-platform");
    const aggregatedLeads: Collection = db.collection("aggregatedLeads");

    console.log("2. Connected to the `aggregatedLeads` collection.");

    const records = await base("Leads").select().all();
    console.log(`3. Fetched ${records.length} records from Airtable.`);

    const leads = records.map((record) => ({
      campaignId: record.get("Source Campaign") as string[],
      status: record.get("Status") as string,
      leadScore: (record.get("Lead Score") as number) || 0,
    }));

    const aggregationResult: { [key: string]: { totalLeads: number; qualifiedLeads: number } } = {};

    leads.forEach((lead) => {
      // VERIFICATION: Check if the lead has an assigned campaign
      if (!lead.campaignId || lead.campaignId.length === 0) {
        console.warn(`Warning: Lead record without an assigned campaign, skipping.`);
        return;
      }
      const campaignId = lead.campaignId[0];
      if (!aggregationResult[campaignId]) {
        aggregationResult[campaignId] = { totalLeads: 0, qualifiedLeads: 0 };
      }
      aggregationResult[campaignId].totalLeads++;
      if (lead.status === "Qualified") {
        aggregationResult[campaignId].qualifiedLeads++;
      }
    });

    console.log("4. Data aggregation finished. Aggregation result:", aggregationResult);

    // VERIFICATION: Check if the aggregation result is not empty
    if (Object.keys(aggregationResult).length === 0) {
      console.warn("Aggregation result is empty. No data to save to MongoDB.");
      return;
    }

    for (const campaignId in aggregationResult) {
      const updateDoc = {
        $set: {
          campaignId,
          ...aggregationResult[campaignId],
          lastUpdated: new Date(),
        },
      };
      await aggregatedLeads.updateOne({ campaignId }, updateDoc, { upsert: true });
    }
    console.log("5. Data successfully saved to MongoDB.");
  } catch (error) {
    console.error("An error occurred during aggregation:", error);
  } finally {
    await client.close();
    console.log("--- End of aggregation process. MongoDB connection closed. ---");
  }
}

async function startWorker() {
  const subscriber = createClient();
  subscriber.on("error", (err) => console.log("Redis Subscriber Error", err));

  await subscriber.connect();
  console.log("Worker subscriber client connected successfully.");

  console.log("Worker is listening on the new-lead-events channel...");

  subscriber.subscribe("new-lead-events", async (message) => {
    const payload = JSON.parse(message);
    console.log(`Received a new lead message: ${payload.leadId}. Starting aggregation process.`);

    await aggregateAndSaveLeads();
  });
}

startWorker();

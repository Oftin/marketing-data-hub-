import express, { Request, Response } from "express";
import Airtable from "airtable";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

const airtable = new Airtable({ apiKey: process.env.AIRTABLE_PAT });
const base = airtable.base(process.env.AIRTABLE_BASE_ID || "");

app.use(express.json());

app.get("/campaigns", async (req: Request, res: Response) => {
  try {
    const records = await base("Campaigns").select().all();
    const campaigns = records.map((records) => ({
      id: records.id,
      ...records.fields,
    }));
    res.status(200).json(campaigns);
  } catch (error) {
    console.error("Campaign download error: ", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/campaigns/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const record = await base("Campaigns").find(id);
    if (!record) {
      return res.status(404).json({ message: "Campaign not found" });
    }
    res.status(200).json({ id: record.id, ...record.fields });
  } catch (error) {
    console.error("Campaign download error: ", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/campaigns", async (req: Request, res: Response) => {
  try {
    const newCampaignData = req.body;
    const createdRecords = await base("Campaigns").create([{ fields: newCampaignData }]);
    const newCampaign = createdRecords.map((record) => ({ id: record.id, ...record.fields }));
    res.status(201).json(newCampaign[0]);
  } catch (error) {
    console.error("Campaign creation error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/campaigns/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;
    const updatedRecords = await base("Campaigns").update([{ id, fields: updatedData }]);
    const updatedCampaign = updatedRecords.map((record) => ({ id: record.id, ...record.fields }));
    res.status(200).json(updatedCampaign[0]);
  } catch (error) {
    console.error("Campaign update error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/campaigns/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await base("Campaigns").destroy([id]);
    res.status(204).send();
  } catch (error) {
    console.error("Campaign deletion error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.listen(port, () => {
  console.log(`Airtable Platform API running on port ${port}`);
});

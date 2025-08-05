import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());

const campaignsProxy = createProxyMiddleware({
  logger: console,
  target: "http://localhost:3001/campaigns",
  changeOrigin: true,
  pathRewrite: { "^/api/campaigns": "" },
});

const leadsProxy = createProxyMiddleware({
  logger: console,
  target: "http://localhost:3002/leads",
  changeOrigin: true,
  pathRewrite: { "^/api/leads": "" },
});

const aggregatedLeadsProxy = createProxyMiddleware({
  logger: console,
  target: "http://localhost:3002/aggregated-leads",
  changeOrigin: true,
  pathRewrite: { "^/api/aggregated-leads": "" },
});

app.use("/api/campaigns", campaignsProxy);
app.use("/api/leads", leadsProxy);
app.use("/api/aggregated-leads", aggregatedLeadsProxy);

app.listen(port, () => {
  console.log(`API Gateway running on port ${port}`);
});

import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import 'dotenv/config';

const app = express();
app.use(cors());
app.use(express.json());

app.use(express.static('public'));

const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.send("✅ Backend running successfully");
});

app.get("/api/convert", async (req, res) => {
  const { from, to, amount } = req.query;

  if (!from || !to || !amount) {
    return res.status(400).json({
      error: "Missing parameters: from, to, amount",
    });
  }

  const amountNum = parseFloat(amount);
  if (isNaN(amountNum)) {
    return res.status(400).json({
      error: "Amount must be a number",
    });
  }

  try {
    const response = await fetch(
      `https://api.exchangerate-api.com/v4/latest/${from}`
    );

    const data = await response.json();

    if (!data.rates || !data.rates[to]) {
      return res.status(400).json({
        error: "Invalid currency code",
      });
    }

    const rate = data.rates[to];
    const convertedAmount = (amountNum * rate).toFixed(2);

    res.json({
      from,
      to,
      amount: amountNum,
      rate,
      result: convertedAmount,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Currency conversion failed",
    });
  }
});

app.get("/api/metal", async (req, res) => {
  const { symbol, currency } = req.query;

  if (!symbol || !currency) {
    return res.status(400).json({
      error: "Missing parameters: symbol, currency",
    });
  }

  try {
    const response = await fetch(`https://www.goldapi.io/api/${symbol}/${currency}`, {
      method: "GET",
      headers: {
        "x-access-token": process.env.GOLD_API_KEY,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({
        error: "Error from Gold API",
      });
    }

    const data = await response.json();

    res.json({
      metal: data.metal,
      currency: data.currency,
      price: data.price,
      timestamp: data.timestamp,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Metal price fetch failed",
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
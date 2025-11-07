import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import bodyParser from "body-parser";

dotenv.config();

const app = express();
app.use(bodyParser.json());

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;

app.get("/health", (req, res) => {
  res.send("Paystack Payment Integration Backend is running.");
});

//1. Initialize Payment (frontend would call this)
app.post("/api/v1/paystack/initiate", async (req, res) => {
  try {
    const { email, amount } = req.body; // amount in Naira

    const response = await axios.post(
      "https://api.paystack.co/transaction/initialize",
      { email, amount: amount * 100 , currrency: currrency || "GHS"}, // Paystack expects amount in kobo
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET}`,
          "Content-Type": "application/json",
        },
      }
    );

    res.status(200).json({
      success: true,
      message: "Payment initialized",
      currrency: "GHS",
      data: response.data.data, // contains authorization_url
    });

  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: "Error initializing payment",
      error: error.response?.data,
    });
  }
});

//2. Verify Payment (Paystack redirects frontend to callback_url, then frontend sends reference to backend)
app.get("/api/v1/paystack/verify/:reference", async (req, res) => {
  try {
    const { reference } = req.params;

    const response = await axios.get(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET}`,
        },
      }
    );

    res.status(200).json({
      success: true,
      message: "Payment verified",
      data: response.data.data,
    });
    
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: "Error verifying payment",
      error: error.response?.data,
    });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});

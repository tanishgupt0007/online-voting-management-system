// seed.js
require("dotenv").config();
const mongoose = require("mongoose");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/online_voting";

const userSchema = new mongoose.Schema({ email: String, username: String, password: String });
const electionSchema = new mongoose.Schema({ id: String, name: String });
const candidateSchema = new mongoose.Schema({
  electionId: String,
  id: String,
  name: String,
  party: String,
  description: String,
  image: String,
  logo: String
});

const User = mongoose.model("User", userSchema);
const Election = mongoose.model("Election", electionSchema);
const Candidate = mongoose.model("Candidate", candidateSchema);

async function run() {
  console.log("Connecting to MongoDB:", MONGO_URI);
  await mongoose.connect(MONGO_URI);           // no useNewUrlParser/useUnifiedTopology here
  console.log("Connected");

  // Optional: remove previous test data (safe for dev only)
  await User.deleteMany({});
  await Election.deleteMany({});
  await Candidate.deleteMany({});

  console.log("Inserting seed data...");

  const election = await Election.create({
    id: "1",
    name: "Andhra Pradesh Assembly Elections"
  });

  await Candidate.create([
    {
      electionId: election.id,
      id: "1",
      name: "Veerubabu",
      party: "Janasena",
      description: "Committed to providing quality education and infrastructure development",
      image: "janasena.png",
      logo: "janasena.png"
    },
    {
      electionId: election.id,
      id: "2",
      name: "Ram Kumar",
      party: "TDP",
      description: "Focus on education, transportation, and rural development",
      image: "tdp.png",
      logo: "tdp.png"
    },
    {
      electionId: election.id,
      id: "3",
      name: "Anji Reddy",
      party: "YSRCP",
      description: "Dedicated to free education, public transport, and welfare schemes",
      image: "ycp.jpg",
      logo: "ycp.jpg"
    }
  ]);

  await User.create([
    { email: "satish@example.com", username: "satish", password: "12" },
    { email: "vamsi@example.com", username: "vamsi", password: "12" },
    { email: "dhanu@example.com", username: "dhanu", password: "11" }
  ]);

  console.log("Seed finished — disconnecting.");
  await mongoose.disconnect();
  console.log("Done.");
}

run().catch(err => {
  console.error("Seed error:", err);
  process.exit(1);
});



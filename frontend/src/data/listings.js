import parisImg from "@/assets/destinations/paris.jpg";
import tokyoImg from "@/assets/destinations/tokyo.jpg";
import santoriniImg from "@/assets/destinations/santorini.jpg";
import baliImg from "@/assets/destinations/bali.jpg";
import newyorkImg from "@/assets/destinations/newyork.jpg";
import dubaiImg from "@/assets/destinations/dubai.jpg";
import hotAirBalloonImg from "@/assets/activities/hot-air-balloon.jpg";
import scubaDivingImg from "@/assets/activities/scuba-diving.jpg";
import hikingImg from "@/assets/activities/hiking.jpg";
import safariImg from "@/assets/activities/safari.jpg";
import skiingImg from "@/assets/activities/skiing.jpg";
import surfingImg from "@/assets/activities/surfing.jpg";

const allListings = [
    { id: 5, title: "New York, USA", description: "The city that never sleeps with iconic skyline and culture", type: "Destinations", tags: ["destination", "north america"], redditScore: 890, mentionCount: 1400, sentiment: "Positive", image: newyorkImg },
    { id: 6, title: "Dubai, UAE", description: "Modern oasis with luxury shopping and stunning architecture", type: "Destinations", tags: ["destination", "middle east"], redditScore: 750, mentionCount: 1200, sentiment: "Neutral", image: dubaiImg },
  { id: 1, title: "Paris, France", description: "City of lights with iconic Eiffel Tower and world-class museums", type: "Destinations", tags: ["destination", "europe"], redditScore: 850, mentionCount: 2500, sentiment: "Positive", image: parisImg },
  { id: 2, title: "Tokyo, Japan", description: "Vibrant metropolis blending tradition with cutting-edge technology", type: "Destinations", tags: ["destination", "asia"], redditScore: 920, mentionCount: 2100, sentiment: "Positive", image: tokyoImg },
  { id: 3, title: "Santorini, Greece", description: "Stunning white-washed buildings overlooking the Aegean Sea", type: "Destinations", tags: ["destination", "europe"], redditScore: 780, mentionCount: 1800, sentiment: "Positive", image: santoriniImg },
  { id: 4, title: "Bali, Indonesia", description: "Tropical paradise with beaches, temples, and rice terraces", type: "Destinations", tags: ["destination", "asia"], redditScore: 810, mentionCount: 1600, sentiment: "Positive", image: baliImg },
  { id: 7, title: "Hot Air Balloon Rides", description: "Experience breathtaking aerial views of stunning landscapes", type: "Activities", tags: ["activity", "adventure"], redditScore: 680, mentionCount: 950, sentiment: "Positive", image: hotAirBalloonImg },
  { id: 8, title: "Scuba Diving", description: "Explore vibrant underwater worlds and coral reefs", type: "Activities", tags: ["activity", "water sports"], redditScore: 720, mentionCount: 1150, sentiment: "Positive", image: scubaDivingImg },
  { id: 9, title: "Mountain Hiking", description: "Conquer scenic trails and reach new heights", type: "Activities", tags: ["activity", "nature"], redditScore: 790, mentionCount: 1300, sentiment: "Positive", image: hikingImg },
  { id: 10, title: "Safari Adventures", description: "Witness majestic wildlife in their natural habitat", type: "Activities", tags: ["activity", "wildlife"], redditScore: 820, mentionCount: 980, sentiment: "Positive", image: safariImg },
  { id: 11, title: "Skiing & Snowboarding", description: "Glide down pristine mountain slopes", type: "Activities", tags: ["activity", "winter sports"], redditScore: 710, mentionCount: 870, sentiment: "Positive", image: skiingImg },
  { id: 12, title: "Surfing", description: "Ride the waves in tropical paradise", type: "Activities", tags: ["activity", "water sports"], redditScore: 690, mentionCount: 920, sentiment: "Positive", image: surfingImg },
];

export default allListings;
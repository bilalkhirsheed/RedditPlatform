# Typesense Cloud Setup - Your Credentials

## ✅ Your Typesense Cloud Configuration

Add these lines to your `backend/.env` file:

```env
# Typesense Cloud Configuration
TYPESENSE_HOST=epz9urc7t2g4sivap-1.a1.typesense.net
TYPESENSE_PORT=443
TYPESENSE_PROTOCOL=https
TYPESENSE_API_KEY=kPsfSItkBRvPIhigh7ki94Pr7sFBM9ST
```

**Note:** Use the **Admin API Key** for full access (create collections, index documents, etc.)

---

## 🚀 Setup Steps

### Step 1: Update .env File

1. Open `backend/.env` file
2. Add the Typesense configuration above
3. Save the file

### Step 2: Initialize Search Index

Run this command to create the collection and sync your entities:

```bash
node jobs/syncSearchIndex.js
```

This will:
- ✅ Create the `entities` collection in Typesense
- ✅ Index all your active entities
- ✅ Show progress as it syncs

### Step 3: Test Search

```bash
# Test search endpoint
curl "http://localhost:5000/api/search?q=paris"

# Test autocomplete
curl "http://localhost:5000/api/search/autocomplete?q=par"
```

---

## ✅ You're All Set!

Your Typesense Cloud is now configured and ready to use!

**Features available:**
- ✅ Fast search with fuzzy matching
- ✅ Autocomplete suggestions
- ✅ Tag-based filtering
- ✅ Faceted search

**Cost:** FREE for 30 days, then paid (or switch to local Docker)

---

## 🔒 Security Note

Keep your API keys secure:
- ✅ Never commit `.env` to Git
- ✅ Use Admin API Key for backend operations
- ✅ Use Search Only API Key for frontend (if needed later)




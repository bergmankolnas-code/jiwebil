const express = require('express');
const axios = require('axios');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

// Serve static site (project root)
app.use(express.static(path.join(__dirname, '..')));

app.get('/api/photos', async (req, res) => {
  const pageId = process.env.FB_PAGE_ID;
  const token = process.env.FB_ACCESS_TOKEN;

  // If FB credentials are present, try Graph API; otherwise fall back to local images
  if(pageId && token){
    try{
      const url = `https://graph.facebook.com/v16.0/${pageId}/photos?fields=images,link,created_time&limit=24&access_token=${token}`;
      const resp = await axios.get(url);
      const photos = (resp.data.data || []).map(p=>{
        const img = (p.images && p.images[0]) ? p.images[0].source : null;
        return { src: img, link: p.link, time: p.created_time };
      }).filter(p=>p.src);
      return res.json({photos});
    }catch(err){
      console.error('FB fetch error', err.response && err.response.data ? err.response.data : err.message);
      // continue to fallback to local images
    }
  }

  // Fallback: serve local images from /assets/images
  try{
    const fs = require('fs');
    const imagesDir = path.join(__dirname, '..', 'assets', 'images');
    const files = fs.readdirSync(imagesDir).filter(f=>/\.(png|jpe?g|svg|webp)$/i.test(f));
    const photos = files.map(f => ({ src: `/assets/images/${encodeURIComponent(f)}`, link: null }));
    return res.json({photos});
  }catch(err){
    console.error('Local images error', err.message);
    return res.status(500).json({error:'Inga bilder tillgängliga'});
  }
});

app.listen(PORT, ()=>{
  console.log(`Jiwebil server running on port ${PORT}`);
});

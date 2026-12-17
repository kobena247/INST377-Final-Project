const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv')
const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());

// Initialize Supabase Client
const supabaseUrl = 'https://ejdgdzthtpjrypffziww.supabase.co';
const supabaseKey = 'sb_publishable_8BkPaJGe9a5jJy6R36ud6g_pc51_3GH';
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});
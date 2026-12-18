const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initializing Supabase Client
const supabaseUrl = 'https://ejdgdzthtpjrypffziww.supabase.co';
const supabaseKey = 'sb_publishable_8BkPaJGe9a5jJy6R36ud6g_pc51_3GH';
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'home.html'));
});

app.get('/api/parking-lots', async (req, res) => {
    const { data, error } = await supabase
        .from('parking_lots')
        .select('*')
        .order('name');

    if (error) {
        console.error('Supabase error:', error);
        return res.status(500).json({ error: error.message });
    }

    res.json(data);
});


if (require.main === module) {
    app.listen(port, () => {
        console.log(`App is available on port: ${port}`);
    });
}

module.exports = app;
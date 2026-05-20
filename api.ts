import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');

// Auto-scrape if data is missing
const mainDataFile = path.join(DATA_DIR, 'global_rankings.json');
if (!fs.existsSync(mainDataFile)) {
    console.log('Main data file missing. Starting initial scrape...');
    try {
        execSync('npm run scrape', { stdio: 'inherit' });
    } catch (e) {
        console.error('Initial scrape failed. API may not function correctly.');
    }
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const readJson = (file: string) => {
    const filePath = path.join(DATA_DIR, file);
    if (fs.existsSync(filePath)) {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
    return null;
};

// Helper to parse THE string stats to numbers
const parseNum = (val: any): number => {
    if (!val || val === 'n/a') return -1;
    const str = String(val).replace(/,/g, '').replace('%', '');
    return parseFloat(str);
};

// THE Router
const theRouter = express.Router();

theRouter.get('/countries', (req, res) => {
    const data = readJson('countries.json');
    res.json(data || []);
});

theRouter.get('/years', (req, res) => {
    const data = readJson('years.json');
    res.json(data || []);
});

theRouter.get('/universities', (req, res) => {
    const data = readJson('global_rankings.json');
    if (!data) return res.status(404).json({ error: 'Data not found' });
    
    let result = data;
    const { 
        search, location, year, 
        minStudents, maxStudents,
        minIntl, maxIntl,
        minTeaching, maxTeaching,
        minResearch, maxResearch,
        sortBy, order = 'asc' 
    } = req.query;

    // 1. Filter by location (Country)
    if (location) {
        result = result.filter((u: any) => 
            u.location.toLowerCase() === (location as string).toLowerCase()
        );
    }

    // 2. Filter by Name (Search)
    if (search) {
        const s = (search as string).toLowerCase();
        result = result.filter((u: any) => 
            u.name.toLowerCase().includes(s)
        );
    }

    // 3. Year & Metrics Filtering
    if (year) {
        const targetYear = year as string;
        result = result.filter((u: any) => {
            const yData = u.yearly_data[targetYear];
            if (!yData) return false;

            const m = yData.metrics;
            const students = parseNum(m.stats_number_students);
            const intl = parseNum(m.stats_pc_intl_students);
            const teaching = parseNum(m.scores_teaching);
            const research = parseNum(m.scores_research);

            if (minStudents && students < Number(minStudents)) return false;
            if (maxStudents && students > Number(maxStudents)) return false;
            if (minIntl && intl < Number(minIntl)) return false;
            if (maxIntl && intl > Number(maxIntl)) return false;
            if (minTeaching && teaching < Number(minTeaching)) return false;
            if (maxTeaching && teaching > Number(maxTeaching)) return false;
            if (minResearch && research < Number(minResearch)) return false;
            if (maxResearch && research > Number(maxResearch)) return false;

            return true;
        });
    }

    // 4. Sorting
    if (sortBy && year) {
        const targetYear = year as string;
        const key = sortBy as string;
        result.sort((a: any, b: any) => {
            const valA = parseNum(a.yearly_data[targetYear]?.metrics[key]);
            const valB = parseNum(b.yearly_data[targetYear]?.metrics[key]);
            return order === 'desc' ? valB - valA : valA - valB;
        });
    }

    res.json(result);
});

// Apply THE Router
app.use('/api/the', theRouter);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

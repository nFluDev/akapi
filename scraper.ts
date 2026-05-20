import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36';

const RANKING_SOURCES = [
    // World Rankings (Extended)
    ...['2025', '2024', '2023', '2022', '2021', '2020', '2019'].map(year => ({
        key: 'world', year, type: 'next', url: `https://www.timeshighereducation.com/world-university-rankings/${year}/world-ranking`
    })),

    // Impact Rankings
    { key: 'impact', year: '2025', type: 'json', url: 'https://www.timeshighereducation.com/sites/default/files/the_data_rankings/world_impact_rankings_2025_0_en_a73b71214014dcb86e193f35e512a86c.json' },
    { key: 'impact', year: '2024', type: 'next', url: 'https://www.timeshighereducation.com/rankings/impact/overall/2024' },
    { key: 'impact', year: '2023', type: 'json', url: 'https://www.timeshighereducation.com/sites/default/files/the_data_rankings/world_impact_rankings_2023_0_en_a9364380c7df0f3c145f81db79c61be3.json' },
    { key: 'impact', year: '2022', type: 'json', url: 'https://www.timeshighereducation.com/sites/default/files/the_data_rankings/impact_rankings_2022_0__19476770281691a0b5a1f6a15234909a.json' },

    // Asia Rankings
    { key: 'asia', year: '2024', type: 'next', url: 'https://www.timeshighereducation.com/world-university-rankings/2024/regional-ranking' },
    { key: 'asia', year: '2023', type: 'next', url: 'https://www.timeshighereducation.com/world-university-rankings/2023/regional-ranking' },

    // Young Rankings
    { key: 'young', year: '2024', type: 'json', url: 'https://www.timeshighereducation.com/sites/default/files/the_data_rankings/young_university_rankings_2024_0__11c9347bfedf822ee9a8568c711aaa0c.json' },
    { key: 'young', year: '2023', type: 'json', url: 'https://www.timeshighereducation.com/sites/default/files/the_data_rankings/young_university_rankings_2023_0__e09ec8457f583f7397b91340b6e15144.json' },

    // Subject Rankings (2025 & 2024)
    { key: 'subject_cs', year: '2025', type: 'next', url: 'https://www.timeshighereducation.com/world-university-rankings/2025/subject-ranking/computer-science' },
    { key: 'subject_eng', year: '2025', type: 'next', url: 'https://www.timeshighereducation.com/world-university-rankings/2025/subject-ranking/engineering' },
    { key: 'subject_health', year: '2025', type: 'next', url: 'https://www.timeshighereducation.com/world-university-rankings/2025/subject-ranking/clinical-pre-clinical-health' },
    { key: 'subject_biz', year: '2025', type: 'next', url: 'https://www.timeshighereducation.com/world-university-rankings/2025/subject-ranking/business-and-economics' },
    { key: 'subject_cs', year: '2024', type: 'next', url: 'https://www.timeshighereducation.com/world-university-rankings/2024/subject-ranking/computer-science' },
    { key: 'subject_eng', year: '2024', type: 'next', url: 'https://www.timeshighereducation.com/world-university-rankings/2024/subject-ranking/engineering' },
];

async function fetchFromNext(url: string) {
    try {
        const response = await axios.get(url, { headers: { 'User-Agent': USER_AGENT } });
        const match = response.data.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
        if (!match) return [];
        const data = JSON.parse(match[1]);
        function findRankings(obj: any): any[] | null {
            if (!obj || typeof obj !== 'object') return null;
            if (Array.isArray(obj) && obj.length > 10 && obj[0].name && obj[0].location) return obj;
            for (const key in obj) {
                const res = findRankings(obj[key]);
                if (res) return res;
            }
            return null;
        }
        return findRankings(data) || [];
    } catch { return []; }
}

async function fetchFromJson(url: string) {
    try {
        const response = await axios.get(url, { headers: { 'User-Agent': USER_AGENT } });
        return response.data.data || [];
    } catch { return []; }
}

async function scrape() {
    const globalDatabase: any = {};
    const countries = new Set<string>();
    const years = new Set<string>();

    for (const source of RANKING_SOURCES) {
        console.log(`Scraping ${source.key} (${source.year})...`);
        years.add(source.year);
        
        const data = source.type === 'next' 
            ? await fetchFromNext(source.url)
            : await fetchFromJson(source.url);
        
        console.log(`  Fetched ${data.length} entries.`);

        data.forEach((u: any) => {
            const name = u.name;
            const location = u.location;
            if (location) countries.add(location);

            if (!globalDatabase[name]) {
                globalDatabase[name] = { name, location, yearly_data: {}, global_metadata: {} };
            }

            // Capture persistent metadata (like subjects offered) that rarely changes
            if (u.subjects_offered) {
                globalDatabase[name].global_metadata.subjects = u.subjects_offered;
            }

            if (!globalDatabase[name].yearly_data[source.year]) {
                globalDatabase[name].yearly_data[source.year] = { rankings: {}, metrics: {} };
            }

            const yearData = globalDatabase[name].yearly_data[source.year];
            yearData.rankings[source.key] = u.rank;

            // Normalize metrics
            Object.keys(u).forEach(key => {
                if (['rank', 'name', 'location', 'best_scores', 'url', 'nid', 'iid', 'record_type', 'aliases', 'rank_order', 'subjects_offered'].includes(key)) return;
                const val = u[key];
                if (val !== 'n/a' && val !== null && val !== '0' && val !== undefined && val !== '') {
                    yearData.metrics[key] = val;
                }
            });

            // Extract SDGs (only from impact rankings)
            if (u.best_scores && source.key === 'impact') {
                const sdgMatches = u.best_scores.matchAll(/sdg-score-multi__number--(\d+)">\s*(\d+)\s*<\/div>[\s\S]*?sdg-score-multi__value\">\s*<p>(.*?)<\/p>/g);
                for (const match of sdgMatches) {
                    if (!yearData.metrics.sdgs) yearData.metrics.sdgs = {};
                    yearData.metrics.sdgs[`SDG${match[1]}`] = match[3].trim();
                }
            }
        });
    }

    const output = Object.values(globalDatabase);
    fs.writeFileSync(path.join(DATA_DIR, 'global_rankings.json'), JSON.stringify(output));
    fs.writeFileSync(path.join(DATA_DIR, 'countries.json'), JSON.stringify(Array.from(countries).sort()));
    fs.writeFileSync(path.join(DATA_DIR, 'years.json'), JSON.stringify(Array.from(years).sort().reverse()));
    
    console.log(`Total database size: ${output.length} universities.`);
}

scrape();

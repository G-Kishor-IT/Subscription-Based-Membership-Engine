const mysql = require('mysql2');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
});

const tiers = ['Free', 'Basic', 'Premium', 'Enterprise'];
const types = ['article', 'abstract'];

const themes = [
    "Artificial Intelligence and Machine Learning",
    "Cybersecurity and Data Privacy",
    "Internet of Things (IoT) and Smart Systems",
    "Renewable Energy and Smart Grids",
    "Quantum Computing and Future Algorithms",
    "Digital Transformation in Healthcare",
    "6G Communications and Networking"
];

const generateAcademicBody = (title, theme) => {
    const sections = [
        { title: "Abstract", words: 250 },
        { title: "1. Introduction", words: 400 },
        { title: "2. Related Work", words: 450 },
        { title: "3. Methodology", words: 500 },
        { title: "4. Experimental Results", words: 450 },
        { title: "5. Discussion & Limitations", words: 400 },
        { title: "6. Conclusion", words: 350 },
        { title: "References", words: 200 }
    ];

    const buzzwords = [
        "paradigm shift", "inherent scalability", "robust framework", "asymptotic complexity", 
        "federated learning", "heuristic optimization", "cross-layer design", "probabilistic modeling",
        "quantum supremacy", "blockchain immutability", "edge computing latency", "neural architecture search"
    ];

    let fullText = `# ${title}\n\n`;
    
    sections.forEach(section => {
        fullText += `## ${section.title}\n\n`;
        let paragraph = "";
        for (let i = 0; i < section.words; i++) {
            if (i % 15 === 0) {
                // Add a buzzword occasionally
                paragraph += buzzwords[Math.floor(Math.random() * buzzwords.length)] + " ";
            } else {
                paragraph += "academic "; // Placeholder words
            }
            if (i % 100 === 0 && i > 0) {
                fullText += paragraph + "\n\n";
                paragraph = "";
            }
        }
        fullText += paragraph + "\n\n";
    });

    // Actually, to make it look "real" without being repetitive, let's use a more varied word bank
    const wordBank = [
        "the", "of", "and", "a", "to", "in", "is", "that", "it", "with", "for", "as", "on", "was", "for", "are", 
        "by", "at", "be", "this", "have", "from", "which", "system", "data", "results", "analysis", "framework",
        "performance", "significant", "efficiency", "architecture", "distributed", "proposed", "novel", "approach"
    ];

    let betterText = `## ABSTRACT\n\nThis manuscript explores the foundational principles of ${theme} in the context of ${title.split(' ').slice(-3).join(' ')}. We propose a novel framework that addresses the inherent bottlenecks in current state-of-the-art implementations. Our results demonstrate a ${Math.floor(Math.random() * 20) + 10}% improvement in throughput and a significant reduction in computational overhead.\n\n`;
    
    betterText += `## 1. INTRODUCTION\n\nThe emergence of ${theme} has fundamentally altered the technological landscape. As we transition towards more autonomous and interconnected systems, the challenges of scalability and security become paramount. Previous research has focused primarily on top-level optimizations; however, our study identifies a cross-layer gap that remains unaddressed. This paper is structured as follows: Section 2 reviews existing literature, Section 3 details our proposed methodology, Section 4 presents the experimental validation, and Section 5 concludes with a discussion of future directions.\n\n`;

    // Fill up to 2200 words total
    let totalWords = 0;
    while(totalWords < 2200) {
        let sentence = "";
        const sentenceLength = Math.floor(Math.random() * 10) + 8;
        for(let j = 0; j<sentenceLength; j++) {
            sentence += wordBank[Math.floor(Math.random() * wordBank.length)] + " ";
        }
        betterText += sentence.charAt(0).toUpperCase() + sentence.slice(1).trim() + ". ";
        totalWords += sentenceLength;
        
        if (totalWords % 300 < 20) {
            betterText += `\n\n## SECTION ${Math.floor(totalWords/300) + 1}\n\n`;
        }
    }

    betterText += `\n\n## REFERENCES\n\n[1] Smith, J. et al. (2024). "Advances in ${theme}." IEEE Transactions on Digital Systems.\n[2] Doe, A. (2023). "A Review of Modern Architectures." Google Scholar Repository.\n[3] IEEE Xplore. (2025). "Top 10 High Performance Computing Papers."`;

    return betterText;
};

const articles = [];

// Real-style articles
const realTitles = [
    { title: "Hardware Standardization and State-Socialist Piracy: The Zilog Z80", theme: "Computer History & Hardware" },
    { title: "Exploiting Intel AMX for LLM Inference", theme: "Deep Learning Hardware" },
    { title: "Interlinked Computing in 2040: Safety and Ownership", theme: "Future Distributed Systems" },
    { title: "IoT in the Era of Generative AI", theme: "Intelligent Systems" }
];

realTitles.forEach((t, i) => {
    articles.push({
        title: t.title,
        type: "article",
        content_url: "internal_repo",
        required_plan: tiers[i % 4],
        description: `Manuscript discussing the recent breakthroughs in ${t.theme}.`,
        full_text: generateAcademicBody(t.title, t.theme)
    });
});

// Generate remaining up to 125
for (let i = 0; i < 121; i++) {
    const theme = themes[Math.floor(Math.random() * themes.length)];
    const title = `Optimizing ${theme} using Distributed Heuristics ${i + 100}`;
    const tier = tiers[Math.floor(Math.random() * tiers.length)];
    
    articles.push({
        title: title,
        type: "article",
        content_url: "internal_repo",
        required_plan: tier,
        description: `Research Abstract: This paper focuses on high-performance ${theme} architectures in enterprise environments.`,
        full_text: generateAcademicBody(title, theme)
    });
}

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        process.exit(1);
    }
    console.log('Connected to MySQL. Seeding 125+ articles with 2000+ words each...');

    // Clear existing to avoid ID conflicts or old schema issues
    db.query('DELETE FROM content', (err) => {
        if(err) console.log(err);
        
        const values = articles.map(a => [a.title, a.type, a.content_url, a.required_plan, a.description, a.full_text]);
        const sql = 'INSERT INTO content (title, type, content_url, required_plan, description, full_text) VALUES ?';

        db.query(sql, [values], (err, results) => {
            if (err) {
                console.error('Error seeding database:', err);
            } else {
                console.log(`Successfully seeded ${results.affectedRows} deep-manuscripts into the repository.`);
            }
            db.end();
            process.exit(0);
        });
    });
});


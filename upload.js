const puppeteer = require('puppeteer');

(async () => {
    // This gets the URL sent from your Discord bot
    const tournamentUrl = process.env.TOURNAMENT_URL;
    
    if (!tournamentUrl) {
        console.error("No tournament URL provided!");
        process.exit(1);
    }

    const browser = await puppeteer.launch({ 
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'] 
    });
    const page = await browser.newPage();

    try {
        console.log("Logging into Braacket...");
        await page.goto('https://braacket.com/login', { waitUntil: 'networkidle2' });

        // Fills in your credentials from GitHub Secrets
        await page.type('#_username', process.env.BRAACKET_USERNAME);
        await page.type('#_password', process.env.BRAACKET_PASSWORD);
        
        await Promise.all([
            page.click('button[type="submit"]'),
            page.waitForNavigation({ waitUntil: 'networkidle2' }),
        ]);

        console.log("Navigating to Import page...");
        // !!! REPLACE 'YOUR_LEAGUE_NAME' WITH YOUR ACTUAL LEAGUE SLUG !!!
        await page.goto('https://braacket.com/league/YOUR_LEAGUE_NAME/tournament/import');

        // Wait for the URL input to appear
        await page.waitForSelector('#tournament_import_url', { visible: true });
        
        console.log(`Submitting URL: ${tournamentUrl}`);
        await page.type('#tournament_import_url', tournamentUrl);

        // Click the Import/Submit button
        await page.click('button[type="submit"]');

        // Give it a few seconds to process the request
        await new Promise(r => setTimeout(r, 5000)); 
        console.log("Process finished!");

    } catch (e) {
        console.error("Automation error:", e.message);
        process.exit(1);
    } finally {
        await browser.close();
    }
})();

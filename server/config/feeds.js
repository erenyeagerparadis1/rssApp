const feeds = {
  international: [
    { name: 'AP News', key: 'AP', url: 'https://feedx.net/rss/ap.xml', color: '#ff6600' },
    { name: 'BBC World', key: 'BBC', url: 'https://feeds.bbci.co.uk/news/world/rss.xml', color: '#bb1919' },
    { name: 'Al Jazeera', key: 'AJ', url: 'https://www.aljazeera.com/xml/rss/all.xml', color: '#fa9000' },
    { name: 'NPR World', key: 'NPR', url: 'https://feeds.npr.org/1004/rss.xml', color: '#00a5e5' },
    { name: 'Guardian World', key: 'GRDN', url: 'https://www.theguardian.com/world/rss', color: '#052962' },
  ],
  national: [
    { name: 'NDTV', key: 'NDTV', url: 'https://feeds.feedburner.com/ndtvnews-top-stories', color: '#e53935' },
    { name: 'The Hindu', key: 'HINDU', url: 'https://www.thehindu.com/news/national/feeder/default.rss', color: '#1a237e' },
    { name: 'Times of India', key: 'TOI', url: 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms', color: '#d32f2f' },
    { name: 'Indian Express', key: 'IE', url: 'https://indianexpress.com/feed/', color: '#c62828' },
    { name: 'Hindustan Times', key: 'HT', url: 'https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml', color: '#0070c0' },
  ],
  regional: [
    { name: 'The Hindu TN', key: 'HINDU', url: 'https://www.thehindu.com/news/national/tamil-nadu/feeder/default.rss', color: '#1a237e' },
    { name: 'DTNext', key: 'DTNX', url: 'https://www.dtnext.in/feed', color: '#0d47a1' },
    { name: 'TOI Chennai', key: 'TOIC', url: 'https://timesofindia.indiatimes.com/rssfeeds/7503091.cms', color: '#d32f2f' },
    { name: 'TOI Tamil Nadu', key: 'TOITN', url: 'https://timesofindia.indiatimes.com/rssfeeds/2950623.cms', color: '#e53935' },
    { name: 'News18 TN', key: 'N18', url: 'https://www.news18.com/rss/india.xml', color: '#e60000' },
  ],
  money: [
    { name: 'Moneycontrol', key: 'MC', url: 'https://www.moneycontrol.com/rss/latestnews.xml', color: '#6a1b9a' },
    { name: 'LiveMint', key: 'MINT', url: 'https://www.livemint.com/rss/money', color: '#f57c00' },
    { name: 'ET Wealth', key: 'ETW', url: 'https://economictimes.indiatimes.com/wealth/rssfeeds/837555174.cms', color: '#283593' },
    { name: 'Freefincal', key: 'FFC', url: 'https://freefincal.com/feed/', color: '#2e7d32' },
    { name: 'Value Research', key: 'VR', url: 'https://www.valueresearchonline.com/rss/', color: '#1a5276' },
  ],
  cybersecurity: [
    { name: 'Krebs on Security', key: 'KREBS', url: 'https://krebsonsecurity.com/feed/', color: '#7b1fa2' },
    { name: 'Dark Reading', key: 'DRKR', url: 'https://www.darkreading.com/rss.xml', color: '#880e4f' },
    { name: 'Threatpost', key: 'THRP', url: 'https://threatpost.com/feed/', color: '#b71c1c' },
    { name: 'HackRead', key: 'HKRD', url: 'https://www.hackread.com/feed/', color: '#00695c' },
    { name: 'CyberScoop', key: 'CYSC', url: 'https://cyberscoop.com/feed/', color: '#e65100' },
    { name: 'TechCrunch Security', key: 'TCSC', url: 'https://techcrunch.com/category/security/feed/', color: '#1565c0' },
    { name: 'Rapid7', key: 'RPD7', url: 'https://www.rapid7.com/rss.xml', color: '#e65100' },
    { name: 'Darknet', key: 'DKNT', url: 'https://www.darknet.org.uk/feed/', color: '#263238' },
    { name: 'Schneier on Security', key: 'SCHNR', url: 'https://www.schneier.com/feed/', color: '#4a148c' },
  ],
};

const VALID_CATEGORIES = Object.keys(feeds);

module.exports = { feeds, VALID_CATEGORIES };

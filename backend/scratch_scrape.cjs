const https = require('https');

const fetchImages = (query, count) => {
  return new Promise((resolve) => {
    https.get(`https://unsplash.com/napi/search/photos?query=${query}&per_page=${count}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          const urls = json.results.map(r => r.urls.regular);
          resolve(urls);
        } catch (e) {
          resolve([]);
        }
      });
    }).on('error', () => resolve([]));
  });
};

(async () => {
  const restaurants = await fetchImages('restaurant interior', 60);
  const logos = await fetchImages('restaurant logo', 60);
  const food1 = await fetchImages('food dish', 100);
  const food2 = await fetchImages('delicious food', 100);
  
  const foods = [...food1, ...food2];
  
  console.log(JSON.stringify({ restaurants, logos, foods }));
})();

// Use the app defined in src so routes and controllers stay in one place
const path = require('path');
const app = require(path.join(__dirname, 'src', 'app'));

const port = process.env.PORT || 5001;

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
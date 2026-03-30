const fs = require('fs');
const content = fs.readFileSync('deep-gallery.js', 'utf8');

const regex = /img:\s*['"]([^'"]+)['"]/g;
let match;
const items = [];
while ((match = regex.exec(content)) !== null) {
    items.push(match[1]);
}

const itemTracker = {};
let hasDuplicates = false;
items.forEach(item => {
    itemTracker[item] = (itemTracker[item] || 0) + 1;
    if (itemTracker[item] === 2) {
        console.log('Duplicate in deep-gallery: ' + item);
        hasDuplicates = true;
    }
});

if (!hasDuplicates) console.log('No duplicates in deep-gallery.');

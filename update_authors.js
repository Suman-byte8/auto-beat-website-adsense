const fs = require('fs');
const path = require('path');

const blogsDir = path.join(__dirname, 'src', 'config', 'blogs');

function walk(dir, files = []) {
  const dirFiles = fs.readdirSync(dir);
  for (const file of dirFiles) {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      walk(filePath, files);
    } else if (filePath.endsWith('.js')) {
      files.push(filePath);
    }
  }
  return files;
}

const jsFiles = walk(blogsDir);

for (const file of jsFiles) {
  let content = fs.readFileSync(file, 'utf-8');
  
  if (content.includes('author: {')) {
    // Add import statement at the top if not present
    if (!content.includes('import { DEFAULT_AUTHOR } from')) {
      // Calculate relative path to author.js
      const relativePathToBlogs = path.relative(path.dirname(file), blogsDir);
      // blogsDir is src/config/blogs. author.js is in src/config/author.js
      let relativePathToAuthor = path.join(relativePathToBlogs, '..', 'author').replace(/\\/g, '/');
      if (!relativePathToAuthor.startsWith('.')) {
        relativePathToAuthor = './' + relativePathToAuthor;
      }
      
      content = `import { DEFAULT_AUTHOR } from "${relativePathToAuthor}";\n` + content;
    }
    
    // Replace author objects with DEFAULT_AUTHOR
    content = content.replace(/author:\s*\{[^}]+\},?/g, 'author: DEFAULT_AUTHOR,');
    
    fs.writeFileSync(file, content);
    console.log(`Updated ${file}`);
  }
}

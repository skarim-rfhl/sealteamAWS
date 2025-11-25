const fs = require('fs');

// Read the file
const filePath = 'src/pages/StaffPage.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Pattern to find: onClick={(e) => { e.stopPropagation(); focusCell(index, X)
// Replace with: onClick={(e) => { e.stopPropagation(); focusCell(index, X); }}
//               onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, X, e); }}
//               onMouseEnter={() => handleCellMouseEnter(index, X)}
//               onMouseUp={handleCellMouseUp}

for (let colIndex = 3; colIndex <= 13; colIndex++) {
  const oldPattern = `onClick={(e) => { e.stopPropagation(); focusCell(index, ${colIndex})
                          >`;
  
  const newPattern = `onClick={(e) => { e.stopPropagation(); focusCell(index, ${colIndex}); }}
                            onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, ${colIndex}, e); }}
                            onMouseEnter={() => handleCellMouseEnter(index, ${colIndex})}
                            onMouseUp={handleCellMouseUp}
                          >`;
  
  content = content.replace(oldPattern, newPattern);
}

// Write back
fs.writeFileSync(filePath, content, 'utf8');
console.log('✅ Added mouse handlers to grid cells');









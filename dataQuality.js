// REMOVE_DUPLICATES
function removeDuplicates(range) {
    const [start, end] = range.split(':');
    const [startRow] = decodeRIDCIDFromAddress(start);
    const [endRow] = decodeRIDCIDFromAddress(end);
    
    const seen = new Set();
    for(let i = endRow; i >= startRow; i--) {
        const rowKey = sheetDB[i].map(cell => cell.value).join('|');
        if(seen.has(rowKey)) {
            deleteRow(i);
        } else {
            seen.add(rowKey);
        }
    }
}

// Helper functions
function deleteRow(rowIndex) {
    sheetDB.splice(rowIndex, 1);
    graphComponentMatrix.splice(rowIndex, 1);
    updateGridStructure();
}

function updateCellUI(rid, cid) {
    const cell = document.querySelector(`.cell[rid="${rid}"][cid="${cid}"]`);
    cell.click(); // Triggers UI update
}
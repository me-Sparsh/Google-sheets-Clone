// Reset variables with consistent values
let rows = 100;
let cols = 26;
let rowHeight = 30;
let colWidth = 100;
let headerWidth = 30; // Width for row number column
// Define global variables
let isDragging = false;
let startCell = null;
let lastHighlighted = null;
let selectedCells = new Set(); // Track selected cells

// Get references to all necessary elements
let addressColCont = document.querySelector(".address-col-cont");
let addressRowCont = document.querySelector(".address-row-cont");
let cellsCont = document.querySelector(".cells-cont");
let addressBar = document.querySelector(".address-bar");
let topLeftDummyBox = document.querySelector(".top-left-dummy-box");

// Set consistent dimensions for the top-left box
topLeftDummyBox.style.width = `${headerWidth}px`;
topLeftDummyBox.style.height = `${rowHeight}px`;

// Correct positioning of headers and cells
addressRowCont.style.left = `${headerWidth}px`;
addressColCont.style.top = `${rowHeight}px`;
cellsCont.style.top = `${rowHeight}px`;
cellsCont.style.left = `${headerWidth}px`;

// Simple function to generate A-Z column headers
function getColumnHeader(index) {
    if (index < 0 || index >= 26) {
        console.error("Column index out of A-Z range:", index);
        return "?";
    }
    return String.fromCharCode(65 + index);
}

// Create tables for column headers, row headers, and cells
function initializeGrid() {
    addressColCont.innerHTML = '';
    addressRowCont.innerHTML = '';
    cellsCont.innerHTML = '';
    
    if (typeof sheetDB === 'undefined' || !sheetDB.length) {
        sheetDB = [];
        for (let i = 0; i < rows; i++) {
            let sheetRow = [];
            for (let j = 0; j < cols; j++) {
                let cellProp = {
                    bold: false,
                    italic: false,
                    underline: false,
                    alignment: "left",
                    fontFamily: "monospace",
                    fontSize: "14",
                    fontColor: "#000000",
                    BGColor: "#000000",
                    value: "",
                    formula: "",
                    children: [],
                };
                sheetRow.push(cellProp);
            }
            sheetDB.push(sheetRow);
        }
    }
    
    // Create column headers (A, B, C...)
    const headerRow = document.createElement('div');
    headerRow.className = 'header-row';
    headerRow.style.height = `${rowHeight}px`;
    
    for (let j = 0; j < cols; j++) {
        const colHeader = document.createElement('div');
        colHeader.className = 'address-row';
        colHeader.textContent = getColumnHeader(j);
        colHeader.style.width = `${colWidth}px`;
        colHeader.style.height = `${rowHeight}px`;
        headerRow.appendChild(colHeader);
    }
    
    addressRowCont.appendChild(headerRow);
    
    // Create row headers and cell grid
    for (let i = 0; i < rows; i++) {
        const rowHeader = document.createElement('div');
        rowHeader.className = 'address-col';
        rowHeader.textContent = i + 1; // Row numbers start from 1
        rowHeader.style.width = `${headerWidth}px`;
        rowHeader.style.height = `${rowHeight}px`;
        addressColCont.appendChild(rowHeader);
        
        // Create cell row
        const cellRow = document.createElement('div');
        cellRow.className = 'row-cont';
        cellRow.style.height = `${rowHeight}px`;
        
        for (let j = 0; j < cols; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.contentEditable = true;
            cell.spellcheck = false;
            cell.setAttribute('rid', i); 
            cell.setAttribute('cid', j); 
            
            cell.style.width = `${colWidth}px`;
            cell.style.height = `${rowHeight}px`;
            
            
            cell.addEventListener("mousedown", (e) => {
                if (!e.shiftKey) {
                    clearSelection();
                }
                
                cell.classList.add("selected");
                selectedCells.add(cell);
                
                startCell = cell;
                isDragging = true;

                let rowId = i + 1; 
                let colId = getColumnHeader(j);
                addressBar.value = `${colId}${rowId}`;
            });
            
            cellRow.appendChild(cell);
        }
        
        cellsCont.appendChild(cellRow);
    }

    cell.addEventListener("input", (e) => {
        const rid = parseInt(cell.getAttribute("rid"));
        const cid = parseInt(cell.getAttribute("cid"));
        sheetDB[rid][cid].value = cell.textContent;
    });
    
    cellsCont.addEventListener("mousemove", (e) => {
        if (isDragging && startCell) {
            
            const currentCell = document.elementFromPoint(e.clientX, e.clientY);
            
            if (currentCell && currentCell.classList.contains('cell') && currentCell !== lastHighlighted) {
                
                document.querySelectorAll('.cell.range-selected').forEach(cell => {
                    if (!cell.classList.contains('selected')) {
                        cell.classList.remove('range-selected');
                    }
                });
                
                
                const startRow = parseInt(startCell.getAttribute('rid'));
                const startCol = parseInt(startCell.getAttribute('cid'));
                const currentRow = parseInt(currentCell.getAttribute('rid'));
                const currentCol = parseInt(currentCell.getAttribute('cid'));
                
                // Calculate the range boundaries
                const minRow = Math.min(startRow, currentRow);
                const maxRow = Math.max(startRow, currentRow);
                const minCol = Math.min(startCol, currentCol);
                const maxCol = Math.max(startCol, currentCol);
                
                // Highlight all cells in the range
                for (let i = minRow; i <= maxRow; i++) {
                    for (let j = minCol; j <= maxCol; j++) {
                        const cell = document.querySelector(`.cell[rid="${i}"][cid="${j}"]`);
                        if (cell && !cell.classList.contains('selected')) {
                            cell.classList.add('range-selected');
                            selectedCells.add(cell);
                        }
                    }
                }
                
                // address bar to show range
                const startColId = getColumnHeader(startCol);
                const startRowId = startRow + 1;
                const endColId = getColumnHeader(currentCol);
                const endRowId = currentRow + 1;
                addressBar.value = `${startColId}${startRowId}:${endColId}${endRowId}`;
                
                lastHighlighted = currentCell;
            }
        }
    });
    
    //mouseup handler to end dragging
    document.addEventListener("mouseup", () => {
        if (isDragging) {
            // Convert range-selected cells to selected
            document.querySelectorAll('.cell.range-selected').forEach(cell => {
                cell.classList.remove('range-selected');
                cell.classList.add('selected');
            });
            
            isDragging = false;
            startCell = null;
            lastHighlighted = null;
        }
    });
    
    if (typeof sheetDB !== 'undefined') {
        loadSheetData();
    }
    
    if (typeof addListenterToAttachCellProperties === 'function') {
        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            addListenterToAttachCellProperties(cell);
        });
    }
}

// Function to clear all cell selections
function clearSelection() {
    document.querySelectorAll('.cell.selected, .cell.range-selected').forEach(cell => {
        cell.classList.remove('selected');
        cell.classList.remove('range-selected');
    });
    selectedCells.clear();
}

// Row and column management buttons
document.querySelector('.add-row').addEventListener('click', () => {
    rows++;
    if (typeof sheetDB !== 'undefined') {
        sheetDB.push(Array(cols).fill().map(() => createNewCellProp()));
    }
    updateGridStructure();
});

document.querySelector('.delete-row').addEventListener('click', () => {
    if (rows > 1) {
        rows--;
        if (typeof sheetDB !== 'undefined') {
            sheetDB.pop();
        }
        updateGridStructure();
    }
});

document.querySelector('.add-col').addEventListener('click', () => {
    cols++;
    if (typeof sheetDB !== 'undefined') {
        sheetDB.forEach(row => row.push(createNewCellProp()));
    }
    updateGridStructure();
});

document.querySelector('.delete-col').addEventListener('click', () => {
    if (cols > 1) {
        cols--;
        if (typeof sheetDB !== 'undefined') {
            sheetDB.forEach(row => row.pop());
        }
        updateGridStructure();
    }
});

function createNewCellProp() {
    return {
        bold: false,
        italic: false,
        underline: false,
        alignment: "left",
        fontFamily: "monospace",
        fontSize: "14",
        fontColor: "#000000",
        BGColor: "#000000",
        value: "",
        formula: "",
        children: [],
    };
}

document.querySelector('.row-size').addEventListener('change', (e) => {
    rowHeight = parseInt(e.target.value) || 30;
    topLeftDummyBox.style.height = `${rowHeight}px`;
    updateGridStructure();
});

document.querySelector('.col-size').addEventListener('change', (e) => {
    colWidth = parseInt(e.target.value) || 100;
    updateGridStructure();
});

function updateGridStructure() {
    let oldSheetDB = [];
    if (typeof sheetDB !== 'undefined') {
        oldSheetDB = [...sheetDB];
        
        sheetDB = [];
        for (let i = 0; i < rows; i++) {
            let rowData = oldSheetDB[i] || Array(cols).fill().map(() => createNewCellProp());
            if (rowData.length < cols) {
                for (let j = rowData.length; j < cols; j++) {
                    rowData.push(createNewCellProp());
                }
            } else if (rowData.length > cols) {
                rowData = rowData.slice(0, cols);
            }
            sheetDB.push(rowData);
        }
    }
    
    initializeGrid();
    
    // Apply cell data if sheetDB exists
    if (typeof sheetDB !== 'undefined') {
        loadSheetData();
    }
}

function loadSheetData() {
    const cells = document.querySelectorAll('.cell');
    
    cells.forEach(cell => {
        const rowIdx = parseInt(cell.getAttribute('rid'));
        const colIdx = parseInt(cell.getAttribute('cid'));
        
        if (rowIdx < sheetDB.length && colIdx < sheetDB[rowIdx].length) {
            const cellData = sheetDB[rowIdx][colIdx];
            
            // Set cell value
            cell.innerText = cellData.value;
            
            //styling
            cell.style.fontWeight = cellData.bold ? 'bold' : 'normal';
            cell.style.fontStyle = cellData.italic ? 'italic' : 'normal';
            cell.style.textDecoration = cellData.underline ? 'underline' : 'none';
            cell.style.fontSize = `${cellData.fontSize}px`;
            cell.style.fontFamily = cellData.fontFamily;
            cell.style.color = cellData.fontColor;
            cell.style.backgroundColor = cellData.BGColor === "#000000" ? "transparent" : cellData.BGColor;
            cell.style.textAlign = cellData.alignment;
        }
    });
}

initializeGrid();
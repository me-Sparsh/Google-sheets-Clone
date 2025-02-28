let ctrlKey = false;
let lastSelectedCells = [];
let isSelecting = false;
document.addEventListener("keydown",(e)=>{
    ctrlKey = e.ctrlKey;
});
document.addEventListener("keyup",(e)=>{
    ctrlKey = e.ctrlKey;
});

let copyBtn = document.querySelector(".copy");
let cutBtn = document.querySelector(".cut");
let pasteBtn = document.querySelector(".paste");

function defaultSelectedCellsUI() {
    document.querySelectorAll('.cell').forEach(cell => {
        cell.style.border = "1px solid #dfe4ea";
    });
}

let isMouseDown = false;
let startCell = null;
let isDragging = false;
const DRAG_THRESHOLD = 5; // pixels

function clearAllSelections() {
    document.querySelectorAll('.cell').forEach(cell => {
        cell.classList.remove('selected', 'range-selected');
        cell.style.border = "1px solid #dfe4ea";
    });
    rangeStorage = [];
}

cellsCont.addEventListener("mousedown", (e) => {
    const cell = e.target.closest('.cell');
    if (!cell) return;
    
    isSelecting = true;
    clearAllSelections();
    isMouseDown = true;
    const rect = cellsCont.getBoundingClientRect();
    startCell = {
        rid: parseInt(cell.getAttribute("rid")),
        cid: parseInt(cell.getAttribute("cid")),
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
});

cellsCont.addEventListener("mousemove", (e) => {
    if (!isMouseDown) return;

    document.querySelectorAll('.range-selected').forEach(cell => {
        if (!cell.classList.contains('selected')) {
            cell.style.border = "1px solid #dfe4ea";
        }
    });
    
    const rect = cellsCont.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;
    
    if (!isDragging && 
        Math.abs(currentX - startCell.x) < DRAG_THRESHOLD && 
        Math.abs(currentY - startCell.y) < DRAG_THRESHOLD) {
        return;
    }
    
    isDragging = true;
    const currentCell = document.elementFromPoint(e.clientX, e.clientY).closest('.cell');
    if (!currentCell) return;

    const currentRid = parseInt(currentCell.getAttribute("rid"));
    const currentCid = parseInt(currentCell.getAttribute("cid"));

    // Calculate range
    const minRow = Math.min(startCell.rid, currentRid);
    const maxRow = Math.max(startCell.rid, currentRid);
    const minCol = Math.min(startCell.cid, currentCid);
    const maxCol = Math.max(startCell.cid, currentCid);

    defaultSelectedCellsUI();

    for (let i = minRow; i <= maxRow; i++) {
        for (let j = minCol; j <= maxCol; j++) {
            const cell = document.querySelector(`.cell[rid="${i}"][cid="${j}"]`);
            if (cell) cell.style.border = "2px solid #218c74";
        }
    }
    
    rangeStorage = [[minRow, minCol], [maxRow, maxCol]];
});

document.addEventListener("mouseup", (e) => {
    if (!isSelecting) return;
    isSelecting = false;
    if (isMouseDown) {
        isMouseDown = false;
        isDragging = false;
        
        lastSelectedCells = Array.from(document.querySelectorAll('.cell[style*="border: 2px solid #218c74"]'));
    }
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('.cell')) {
        lastSelectedCells.forEach(cell => {
            cell.style.border = "1px solid #dfe4ea";
        });
        lastSelectedCells = [];
        rangeStorage = [];
    }
});

let copyData = [];

copyBtn.addEventListener("click",(e)=>{
    if(rangeStorage.length < 2) return;
    copyData = [];
    let strow = rangeStorage[0][0];
    let stcol = rangeStorage[0][1];
    let endrow = rangeStorage[1][0];
    let endcol = rangeStorage[1][1];
    for(let i=strow;i<=endrow;i++){
        let copyRow = [];
        for(let j=stcol;j<=endcol;j++){
            let cellProp = JSON.parse(JSON.stringify(sheetDB[i][j]));
            copyRow.push(cellProp);
        }
        copyData.push(copyRow);
    }
    defaultSelectedCellsUI();
});

cutBtn.addEventListener("click",(e)=>{
    if(rangeStorage.length < 2) return;
    copyData = [];
    let strow = rangeStorage[0][0];
    let stcol = rangeStorage[0][1];
    let endrow = rangeStorage[1][0];
    let endcol = rangeStorage[1][1];
    for(let i=strow;i<=endrow;i++){
        let copyRow = [];
        for(let j=stcol;j<=endcol;j++){
            let cellPropCopy = JSON.parse(JSON.stringify(sheetDB[i][j]));
            let cellProp = sheetDB[i][j];

            copyRow.push(cellPropCopy);
            let cell = document.querySelector(`.cell[rid="${i}"][cid="${j}"]`);

            cellProp.value = "";
            cellProp.bold = false;
            cellProp.italic = false;
            cellProp.underline = false;
            cellProp.fontSize = "14";
            cellProp.fontFamily = "monospace";
            cellProp.BGColor = "#000000";
            cellProp.alignment = "left";
            cellProp.fontColor = "#000000";

            cell.click();

        }
        copyData.push(copyRow);
    }
    defaultSelectedCellsUI();
});

pasteBtn.addEventListener("click",(e)=>{
    if(rangeStorage.length < 2) return;

    let rowDiff = Math.abs(rangeStorage[0][0]-rangeStorage[1][0]);
    let colDiff = Math.abs(rangeStorage[0][1]-rangeStorage[1][1]);

    let address = addressBar.value;
    let [stRow,stCol] = decodeRIDCIDFromAddress(address);

    for(let i=stRow,r=0;i<=stRow+rowDiff;i++,r++){
        for(let j=stCol,c=0;j<=stCol+colDiff;j++,c++){
            let cell = document.querySelector(`.cell[rid="${i}"][cid="${j}"]`);
            if(!cell) continue;

            let data = copyData[r][c];
            let cellProp = sheetDB[i][j];

            cellProp.value = data.value;
            cellProp.bold = data.bold;
            cellProp.italic = data.italic;
            cellProp.underline = data.underline;
            cellProp.fontSize = data.fontSize;
            cellProp.fontFamily = data.fontFamily;
            cellProp.BGColor = data.BGColor;
            cellProp.alignment = data.alignment;
            cellProp.fontColor = data.fontColor;

            // UI
            cell.click();
        }
    }
});
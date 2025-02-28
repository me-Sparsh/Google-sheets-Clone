// Storage 
let collectedSheetDB = []; // Contains all Sheet DB
let sheetDB = [];

{
    let addSheetBtn = document.querySelector(".sheet-add-icon");
    addSheetBtn.click();
}

// Selectors for cell properties
let bold = document.querySelector(".bold");
let italic = document.querySelector(".italic");
let underline = document.querySelector(".underline");
let fontSize = document.querySelector(".font-size-prop");
let fontFamily = document.querySelector(".font-family-prop");
let fontColor = document.querySelector(".font-color-prop");
let BGColor = document.querySelector(".BGcolor-prop");
let alignment = document.querySelectorAll(".alignment");
let leftAlign = alignment[0];
let centerAlign = alignment[1];
let rightAlign = alignment[2];

let activeColorProp = "#d1d8e0";
let inactiveColorProp = "#ecf0f1";

// property listeners

bold.addEventListener('click',(e)=>{
    let address = addressBar.value;
    let [cell,cellProp] = getCellAndCellProp(address);

    // Modification
    cellProp.bold = !cellProp.bold;
    cell.style.fontWeight = cellProp.bold ? "bold" : "normal";
    bold.style.backgroundColor = cellProp.bold ? activeColorProp : inactiveColorProp;
});

italic.addEventListener('click',(e)=>{
    let address = addressBar.value;
    let [cell,cellProp] = getCellAndCellProp(address);

    cellProp.italic = !cellProp.italic;
    cell.style.fontStyle = cellProp.italic ? "italic" : "normal";
    italic.style.backgroundColor = cellProp.italic ? activeColorProp : inactiveColorProp;
});

underline.addEventListener('click',(e)=>{
    let address = addressBar.value;
    let [cell,cellProp] = getCellAndCellProp(address);
    cellProp.underline = !cellProp.underline;
    cell.style.textDecoration = cellProp.underline ? "underline" : "none";
    underline.style.backgroundColor = cellProp.underline ? activeColorProp : inactiveColorProp;
});

fontSize.addEventListener("change",(e)=>{
    let address = addressBar.value;
    let [cell,cellProp] = getCellAndCellProp(address);

    cellProp.fontSize = fontSize.value;
    cell.style.fontSize = cellProp.fontSize + "px";
    fontSize.value = cellProp.fontSize;
});

fontFamily.addEventListener("change",(e)=>{
    let address = addressBar.value;
    let [cell,cellProp] = getCellAndCellProp(address);

    cellProp.fontFamily = fontFamily.value;
    cell.style.fontFamily = cellProp.fontFamily;
    fontFamily.value = cellProp.fontFamily;
});

fontColor.addEventListener("change",(e)=>{
    let address = addressBar.value;
    let [cell,cellProp] = getCellAndCellProp(address);

    cellProp.fontColor = fontColor.value;
    cell.style.color = cellProp.fontColor;
    fontColor.value = cellProp.fontColor;
});

BGColor.addEventListener("change",(e)=>{
    let address = addressBar.value;
    let [cell,cellProp] = getCellAndCellProp(address);

    cellProp.BGColor = BGColor.value;
    cell.style.backgroundColor = cellProp.BGColor;
    BGColor.value = cellProp.BGColor;
});

alignment.forEach((alignElem) => {
    alignElem.addEventListener("click",(e)=>{
        let address = addressBar.value;
        let [cell,cellProp] = getCellAndCellProp(address);

        let alignValue = e.target.classList[0];
        cellProp.alignment = alignValue;
        cell.style.textAlign = cellProp.alignment;
        switch (alignValue)  {
            case "left":
                leftAlign.style.backgroundColor = activeColorProp;
                centerAlign.style.backgroundColor = inactiveColorProp;
                rightAlign.style.backgroundColor = inactiveColorProp;
                break;
            case "center":
                leftAlign.style.backgroundColor = inactiveColorProp;
                centerAlign.style.backgroundColor = activeColorProp;
                rightAlign.style.backgroundColor = inactiveColorProp;
                break;
            case "right":
                leftAlign.style.backgroundColor = inactiveColorProp;
                centerAlign.style.backgroundColor = inactiveColorProp;
                rightAlign.style.backgroundColor = activeColorProp;
                break;
        }
    });
});

let allCells = document.querySelectorAll(".cell");

for(let i=0;i<allCells.length;i++){
    addListenterToAttachCellProperties(allCells[i]);
}

function encodeAddress(rid, cid) {
    return String.fromCharCode(65 + cid) + (rid + 1);
}

function addListenterToAttachCellProperties(cell) {
    let clickTimer;
    const CLICK_DELAY = 200;

    cell.addEventListener("mousedown", (e) => {
        clickTimer = setTimeout(() => {
            clearAllSelections();
            cell.classList.add('selected');
        }, CLICK_DELAY);
    });

    cell.addEventListener("mousemove", (e) => {
        clearTimeout(clickTimer);
    });
    
    cell.addEventListener("click",(e) => {
        
        if(!isDragging){
            let address = addressBar.value;
            let [rid,cid] = decodeRIDCIDFromAddress(address);
            let cellProp = sheetDB[rid][cid];
            document.querySelectorAll('.selected').forEach(c => c.classList.remove('selected'));
            cell.classList.add('selected');

            cell.style.fontWeight = cellProp.bold ? "bold" : "normal";
            cell.style.fontStyle = cellProp.italic ? "italic" : "normal";
            cell.style.textDecoration = cellProp.underline ? "underline" : "none";
            cell.style.fontSize = cellProp.fontSize + "px";
            cell.style.fontFamily = cellProp.fontFamily;
            cell.style.color = cellProp.fontColor;
            cell.style.backgroundColor = cellProp.BGColor === "#000000" ? "transparent" : cellProp.BGColor;
            cell.style.textAlign = cellProp.alignment;

            bold.style.backgroundColor = cellProp.bold ? activeColorProp : inactiveColorProp;
            italic.style.backgroundColor = cellProp.italic ? activeColorProp : inactiveColorProp;
            underline.style.backgroundColor = cellProp.underline ? activeColorProp : inactiveColorProp;
            fontSize.value = cellProp.fontSize;
            fontFamily.value = cellProp.fontFamily;
            fontColor.value = cellProp.fontColor;
            BGColor.value = cellProp.BGColor;

            switch (cellProp.alignment)  {
                case "left":
                    leftAlign.style.backgroundColor = activeColorProp;
                    centerAlign.style.backgroundColor = inactiveColorProp;
                    rightAlign.style.backgroundColor = inactiveColorProp;
                    break;
                case "center":
                    leftAlign.style.backgroundColor = inactiveColorProp;
                    centerAlign.style.backgroundColor = activeColorProp;
                    rightAlign.style.backgroundColor = inactiveColorProp;
                    break;
                case "right":
                    leftAlign.style.backgroundColor = inactiveColorProp;
                    centerAlign.style.backgroundColor = inactiveColorProp;
                    rightAlign.style.backgroundColor = activeColorProp;
                    break;
            }

            let formulaBar = document.querySelector(".formula-bar");
            formulaBar.value = cellProp.formula;
            cell.innerText = cellProp.value;
        }
    });
}

function getCellAndCellProp(address){
    let [rid,cid] = decodeRIDCIDFromAddress(address);
    let cell = document.querySelector(`.cell[rid="${rid}"][cid="${cid}"]`);
    let cellProp = sheetDB[rid][cid];
    return [cell,cellProp];
}

function decodeRIDCIDFromAddress(address){
    let rid = Number(address.slice(1)) - 1;
    let cid = Number(address.charCodeAt(0)) - 65;
    return [rid,cid];
}

function setCellUIAndCellProp(evaluatedValue, formula, address) {
    let [cell, cellProp] = getCellAndCellProp(address);

    const sel = window.getSelection();
    const prevOffset = sel.focusOffset;
    const wasFocused = document.activeElement === cell;

    // Update cell content
    cell.textContent = evaluatedValue;
    cellProp.value = evaluatedValue;
    cellProp.formula = formula;

    // Restore cursor and focus
    if (wasFocused) {
        cell.focus();
        setTimeout(() => {
            const range = document.createRange();
            const textNode = cell.firstChild || document.createTextNode("");
            range.setStart(textNode, Math.min(textNode.length, prevOffset));
            range.collapse(true);
            sel.removeAllRanges();
            sel.addRange(range);
        }, 0);
    }
}
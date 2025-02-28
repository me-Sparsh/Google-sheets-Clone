let executionStack = [];

function topologicalSort(address) {
    let [rid, cid] = decodeRIDCIDFromAddress(address);
    if (executionStack.includes(address)) return;
    executionStack.push(address);

    let children = graphComponentMatrix[rid][cid];
    for (let [childRid, childCid] of children) {
        let childAddress = encodeAddress(childRid, childCid);
        topologicalSort(childAddress);
    }

    let [cell, cellProp] = getCellAndCellProp(address);
    let newValue = evaluateFormula(cellProp.formula);
    setCellUIAndCellProp(newValue, cellProp.formula, address);
    executionStack.pop();
}

for(let i=0;i<rows;i++){
    for(let j=0;j<cols;j++){
        let cell = document.querySelector(`.cell[rid="${i}"][cid="${j}"]`);
        cell.addEventListener("blur",(e)=>{
            let address = addressBar.value;
            let [activeCell,cellProp] = getCellAndCellProp(address);
            let enteredData = activeCell.innerText;
            if(enteredData == cellProp.value) return;
            cellProp.value = enteredData;

            removeChildFromParent(cellProp.formula);
            cellProp.formula = "";
            updateChildrenCells(address);
        });
    }
}

let formulaBar = document.querySelector(".formula-bar");

formulaBar.addEventListener("keydown", async (e) => {
    if (e.key === "Enter" && formulaBar.value) {
        let inputFormula = formulaBar.value.trim();
        let address = addressBar.value;
        let [cell, cellProp] = getCellAndCellProp(address);

        removeChildFromParent(cellProp.formula);
        removeChildFromGraphComponent(cellProp.formula, address);

        if (inputFormula) {
            addChildToGraphComponent(inputFormula, address);
            let cycleResponse = isGraphCyclic(graphComponentMatrix);

            if (cycleResponse) {

                return;
            }
        }

        let evaluatedValue = inputFormula ? evaluateFormula(inputFormula) : "";
        cellProp.value = evaluatedValue;
        cellProp.formula = inputFormula;
        cell.textContent = evaluatedValue;
        addChildToParent(inputFormula);
        updateChildrenCells(address);

        formulaBar.focus();
    }
});

function expandRange(range) {
    const [start, end] = range.split(':');
    let [startRid, startCid] = decodeRIDCIDFromAddress(start);
    let [endRid, endCid] = decodeRIDCIDFromAddress(end);
    const cells = [];
    for (let rid = startRid; rid <= endRid; rid++) {
        for (let cid = startCid; cid <= endCid; cid++) {
            cells.push(encodeAddress(rid, cid));
        }
    }
    return cells;
}

function addChildToGraphComponent(formula, childAddress) {
    let [crid, ccid] = decodeRIDCIDFromAddress(childAddress);
    const matches = formula.match(/([A-Z]+\d+(?::[A-Z]+\d+)?)/g) || [];
    for (const match of matches) {
        if (match.includes(':')) {
            const cellsInRange = expandRange(match);
            cellsInRange.forEach(cell => {
                let [prid, pcid] = decodeRIDCIDFromAddress(cell);
                graphComponentMatrix[prid][pcid].push([crid, ccid]);
            });
        } else {
            let [prid, pcid] = decodeRIDCIDFromAddress(match);
            graphComponentMatrix[prid][pcid].push([crid, ccid]);
        }
    }
}

function removeChildFromGraphComponent(formula, childAddress) {
    let [crid, ccid] = decodeRIDCIDFromAddress(childAddress);
    const matches = formula.match(/([A-Z]+\d+(?::[A-Z]+\d+)?)/g) || [];
    for (const match of matches) {
        const cells = match.includes(':') ? expandRange(match) : [match];
        cells.forEach(cell => {
            let [prid, pcid] = decodeRIDCIDFromAddress(cell);
            const index = graphComponentMatrix[prid][pcid].findIndex(
                ([rid, cid]) => rid === crid && cid === ccid
            );
            if (index !== -1) graphComponentMatrix[prid][pcid].splice(index, 1);
        });
    }
}

function updateChildrenCells(parentAddress) {
    let [parentCell, parentCellProp] = getCellAndCellProp(parentAddress);
    let visited = new Set();
    let updateQueue = [...parentCellProp.children];

    while (updateQueue.length > 0) {
        let childAddress = updateQueue.shift();
        if (visited.has(childAddress)) continue;
        visited.add(childAddress);

        let [childCell, childCellProp] = getCellAndCellProp(childAddress);
        let newValue = evaluateFormula(childCellProp.formula);

        setCellUIAndCellProp(newValue, childCellProp.formula, childAddress);

        updateQueue.push(...childCellProp.children);
    }
}

function addChildToParent(formula) {
    let childAddress = addressBar.value;
    const matches = formula.match(/([A-Z]+\d+(?::[A-Z]+\d+)?)/g) || [];
    matches.forEach(match => {
        const cells = match.includes(':') ? expandRange(match) : [match];
        cells.forEach(cell => {
            let [parentCell, parentCellProp] = getCellAndCellProp(cell);
            parentCellProp.children.push(childAddress);
        });
    });
}

function removeChildFromParent(formula) {
    let childAddress = addressBar.value;
    const matches = formula.match(/([A-Z]+\d+(?::[A-Z]+\d+)?)/g) || [];
    matches.forEach(match => {
        const cells = match.includes(':') ? expandRange(match) : [match];
        cells.forEach(cell => {
            let [parentCell, parentCellProp] = getCellAndCellProp(cell);
            const index = parentCellProp.children.indexOf(childAddress);
            if (index !== -1) parentCellProp.children.splice(index, 1);
        });
    });
}

function evaluateFormula(formula) {
    try {
        if (formula.startsWith("COUNT(")) {
            return handleCountFunction(formula);
        }
        if (formula.startsWith("TRIM(")) {
            return handleTrimFunction(formula);
        }
        if (formula.startsWith("UPPER(")) {
            return handleUpperFunction(formula);
        }
        if (formula.startsWith("LOWER(")) {
            return handleLowerFunction(formula);
        }
        if (!formula.startsWith("=")) return formula;

        const expression = formula.slice(1);
        const tokens = expression.match(/([A-Z]+\d+|\d+\.?\d*|\+|\-|\*|\/|max|min|avg|\(|\))/g) || [];

        let mathExpression = [];
        for (const token of tokens) {
            if (/^[A-Z]+\d+$/.test(token)) {
                const [cell, cellProp] = getCellAndCellProp(token);
                mathExpression.push(parseFloat(cellProp.value) || 0);
            } else if (['max', 'min', 'avg'].includes(token.toLowerCase())) {
                return handleSpecialFunctions(token.toLowerCase(), tokens);
            } else {
                mathExpression.push(token);
            }
        }

        return eval(mathExpression.join(' ')) || 0;
    } catch {
        return "#ERROR";
    }
}

function handleSpecialFunctions(func, tokens) {
    const values = [];
    for (const token of tokens) {
        if (/^[A-Z]+\d+$/.test(token)) {
            const [cell, cellProp] = getCellAndCellProp(token);
            values.push(parseFloat(cellProp.value) || 0);
        }
    }

    switch(func) {
        case 'max': return Math.max(...values);
        case 'min': return Math.min(...values);
        case 'avg': return values.reduce((a,b) => a+b, 0)/values.length;
        default: return "#ERROR";
    }
}

function handleCountFunction(formula) {
    const range = formula.match(/\((.*?)\)/)[1];
    const [start, end] = range.split(':');
    const [startRow, startCol] = decodeRIDCIDFromAddress(start);
    const [endRow, endCol] = decodeRIDCIDFromAddress(end);

    let count = 0;
    for(let i = startRow; i <= endRow; i++) {
        for(let j = startCol; j <= endCol; j++) {
            const value = sheetDB[i][j].value;
            if(!isNaN(value) && value !== "") count++;
        }
    }
    return count;
}

function handleTrimFunction(formula) {
    const address = formula.match(/\((.*?)\)/)[1];
    const [cell, cellProp] = getCellAndCellProp(address);
    return cellProp.value.trim();
}

function handleUpperFunction(formula) {
    const address = formula.match(/\((.*?)\)/)[1];
    const [cell, cellProp] = getCellAndCellProp(address);
    return cellProp.value.toUpperCase();
}

function handleLowerFunction(formula) {
    const address = formula.match(/\((.*?)\)/)[1];
    const [cell, cellProp] = getCellAndCellProp(address);
    return cellProp.value.toLowerCase();
}
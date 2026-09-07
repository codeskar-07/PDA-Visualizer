/**
 * Pushdown Automaton (PDA) Visualizer Core Logic
 * Recognizes Context-Free Language: L = {a^n b^n | n >= 0}
 */

let inputStr = "";
let tapeIndex = 0;
let stack = [];
let currentState = "q0";
let isSimulating = false;
let autoPlayInterval = null;

const START_SYMBOL = "Z₀"; 

function initPDA() {
    stopAutoPlay();
    const inputElement = document.getElementById("inputString");
    inputStr = inputElement.value.trim();
    
    tapeIndex = 0;
    stack = [START_SYMBOL];
    currentState = "q0";
    isSimulating = true;

    renderTape();
    renderStack();
    updateStateNode(currentState);
    updateStatus("Initialized. Step forward or click Auto Run.", "info");
}

function loadPreset(val) {
    document.getElementById("inputString").value = val;
    initPDA();
}

function resetPDA() {
    stopAutoPlay();
    inputStr = "";
    tapeIndex = 0;
    stack = [];
    currentState = "q0";
    isSimulating = false;
    document.getElementById("inputString").value = "";
    document.getElementById("tape").innerHTML = "";
    document.getElementById("stack").innerHTML = "";
    updateStateNode("q0");
    updateStatus("Ready", "info");
}

function renderTape() {
    const tapeContainer = document.getElementById("tape");
    tapeContainer.innerHTML = "";

    if (inputStr === "") {
        tapeContainer.innerHTML = `<div class="cell active-cell">ε</div>`;
        return;
    }

    for (let i = 0; i <= inputStr.length; i++) {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        cell.textContent = (i < inputStr.length) ? inputStr[i] : "ε";

        if (i === tapeIndex && isSimulating) {
            cell.classList.add("active-cell");
        }
        tapeContainer.appendChild(cell);
    }
}

function renderStack() {
    const stackContainer = document.getElementById("stack");
    stackContainer.innerHTML = "";

    for (let i = stack.length - 1; i >= 0; i--) {
        const item = document.createElement("div");
        item.classList.add("stack-item");
        item.textContent = stack[i];
        stackContainer.appendChild(item);
    }
}

function updateStateNode(state) {
    document.getElementById("state-node").textContent = state;
}

function updateStatus(message, type) {
    const statusText = document.getElementById("status-message");
    statusText.textContent = message;
    
    if (type === "success") {
        statusText.style.color = "#10b981";
    } else if (type === "error") {
        statusText.style.color = "#f87171";
    } else {
        statusText.style.color = "#38bdf8";
    }
}

function step() {
    if (!isSimulating) {
        updateStatus("Simulation not active. Click Initialize first.", "error");
        stopAutoPlay();
        return;
    }

    const char = (tapeIndex < inputStr.length) ? inputStr[tapeIndex] : "ε";
    const topOfStack = stack[stack.length - 1] || "ε";

    // Transition Logic
    if (currentState === "q0" && char === "a") {
        stack.push("A");
        tapeIndex++;
        updateStatus(`δ(q₀, a, ${topOfStack}) → Push 'A'`, "info");
    } else if (currentState === "q0" && char === "b" && topOfStack === "A") {
        stack.pop();
        currentState = "q1";
        tapeIndex++;
        updateStatus(`δ(q₀, b, A) → Pop 'A', switch to q₁`, "info");
    } else if (currentState === "q0" && char === "ε" && topOfStack === START_SYMBOL) {
        currentState = "q2";
        isSimulating = false;
        stopAutoPlay();
        updateStatus("String Accepted (Empty String)", "success");
    } else if (currentState === "q1" && char === "b" && topOfStack === "A") {
        stack.pop();
        tapeIndex++;
        updateStatus(`δ(q₁, b, A) → Pop 'A'`, "info");
    } else if (currentState === "q1" && char === "ε" && topOfStack === START_SYMBOL) {
        currentState = "q2";
        isSimulating = false;
        stopAutoPlay();
        updateStatus("String Accepted! Fully parsed.", "success");
    } else {
        isSimulating = false;
        stopAutoPlay();
        updateStatus(`Rejected! Invalid transition at '${char}'`, "error");
    }

    renderTape();
    renderStack();
    updateStateNode(currentState);
}

function toggleAutoPlay() {
    if (autoPlayInterval) {
        stopAutoPlay();
    } else {
        if (!isSimulating) initPDA();
        document.getElementById("play-btn").textContent = "Pause";
        autoPlayInterval = setInterval(() => {
            if (!isSimulating) {
                stopAutoPlay();
            } else {
                step();
            }
        }, 700);
    }
}

function stopAutoPlay() {
    clearInterval(autoPlayInterval);
    autoPlayInterval = null;
    const playBtn = document.getElementById("play-btn");
    if (playBtn) playBtn.textContent = "Auto Run";
}
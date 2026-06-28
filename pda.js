/**
 * Pushdown Automaton (PDA) Visualizer Core Logic
 * Recognizes the Context-Free Language: L = {a^n b^n | n >= 0}
 */

let inputStr = "";
let tapeIndex = 0;
let stack = [];
let currentState = "q0";
let isSimulating = false;

// Bottom-of-stack marker symbol
const START_SYMBOL = "Z₀"; 

/**
 * Initializes the PDA parameters and renders the initial visual tracks
 */
function initPDA() {
    const inputElement = document.getElementById("inputString");
    inputStr = inputElement.value.trim();
    
    // Reset state machines
    tapeIndex = 0;
    stack = [START_SYMBOL];
    currentState = "q0";
    isSimulating = true;

    // Render Initial UI Layout
    renderTape();
    renderStack();
    updateStateNode(currentState);
    updateStatus("Initialized. Click 'Step Forward' to begin parsing.", "info");
}

/**
 * Renders the input tape strings into structured linear tracks
 */
function renderTape() {
    const tapeContainer = document.getElementById("tape");
    tapeContainer.innerHTML = ""; // Clear old tracks

    if (inputStr === "") {
        tapeContainer.innerHTML = `<div class="cell placeholder-cell">ε</div>`;
        return;
    }

    // Build cells sequentially including an implicit Empty String (ε) anchor at the end
    for (let i = 0; i <= inputStr.length; i++) {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        
        if (i < inputStr.length) {
            cell.textContent = inputStr[i];
        } else {
            cell.textContent = "ε"; // End of input token
        }

        // Highlight the current computational pointer track
        if (i === tapeIndex && isSimulating) {
            cell.classList.add("active-cell");
        }
        
        tapeContainer.appendChild(cell);
    }
}

/**
 * Synchronizes the stack array memory into the vertical UI container
 */
function renderStack() {
    const stackContainer = document.getElementById("stack");
    stackContainer.innerHTML = ""; // Clear existing blocks

    // Render stack from top to bottom
    for (let i = stack.length - 1; i >= 0; i--) {
        const item = document.createElement("div");
        item.classList.add("stack-item");
        item.textContent = stack[i];
        stackContainer.appendChild(item);
    }
}

/**
 * Modifies the visual state-node content text
 */
function updateStateNode(state) {
    const stateNode = document.getElementById("state-node");
    stateNode.textContent = state;
}

/**
 * Displays status feedback messages with styling indicators
 */
function updateStatus(message, type) {
    const statusText = document.getElementById("status-message");
    statusText.textContent = message;
    
    // Style adjustments based on computation status
    if (type === "success") {
        statusText.style.color = "#10b981"; // Neon Emerald Green
    } else if (type === "error") {
        statusText.style.color = "#f87171"; // Neon Red
    } else {
        statusText.style.color = "#38bdf8"; // Neon Sky Blue
    }
}

/**
 * Core Step Processing Loop (Delta Transition Function Logic)
 */
function step() {
    if (!isSimulating) {
        updateStatus("Simulation not initialized or already finished. Click Initialize.", "error");
        return;
    }

    // Read current char (use 'ε' if index goes past string length)
    const char = (tapeIndex < inputStr.length) ? inputStr[tapeIndex] : "ε";
    const topOfStack = stack[stack.length - 1] || "ε";

    // --- TRANSITION DELTA MATRIX LOGIC ---
    
    // State q0: Read 'a' -> Push 'A' to stack
    if (currentState === "q0" && char === "a") {
        stack.push("A");
        tapeIndex++;
        updateStatus(`δ(q₀, a, ${topOfStack}) -> Push 'A'. Transitioning to q₀`, "info");
    }
    // State q0: Read 'b' and top of stack is 'A' -> Pop 'A', switch to state q1
    else if (currentState === "q0" && char === "b" && topOfStack === "A") {
        stack.pop();
        currentState = "q1";
        tapeIndex++;
        updateStatus(`δ(q₀, b, A) -> Pop 'A'. Transitioning to q₁`, "info");
    }
    // State q0: Empty string check (Accepts empty language constraints instantly)
    else if (currentState === "q0" && char === "ε" && topOfStack === START_SYMBOL) {
        currentState = "q2"; // Target Accept State
        isSimulating = false;
        updateStatus("String accepted! Final state q₂ reached successfully.", "success");
    }
    // State q1: Read 'b' and match stack sequence 'A' -> Pop 'A'
    else if (currentState === "q1" && char === "b" && topOfStack === "A") {
        stack.pop();
        tapeIndex++;
        updateStatus(`δ(q₁, b, A) -> Pop 'A'. Remaining in q₁`, "info");
    }
    // State q1: Reached end of string, check for clean execution base marker
    else if (currentState === "q1" && char === "ε" && topOfStack === START_SYMBOL) {
        currentState = "q2"; // Transition to terminal state
        isSimulating = false;
        updateStatus("String accepted! Stack cleared down to Z₀ marker.", "success");
    }
    // Reject Condition: If no delta transition function applies
    else {
        isSimulating = false;
        updateStatus(`Rejected! Invalid transition state found at token '${char}'.`, "error");
    }

    // Re-render UI layout layers with updated variables
    renderTape();
    renderStack();
    updateStateNode(currentState);
}
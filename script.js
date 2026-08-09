const currentDisplay =
    document.getElementById("current-display");
const previousDisplay =
    document.getElementById("previous-display");
const numberButtons =
    document.querySelectorAll("[data-number]");
const operatorButtons =
    document.querySelectorAll("[data-operator]");
const actionButtons =
    document.querySelectorAll("[data-action]");
/* =========================================
   CALCULATOR STATE
========================================= */
/*
    currentNumber:
    The number currently being entered.
*/
let currentNumber = "0";
/*
    previousNumber:
    The number entered before choosing
    an operator.
*/
let previousNumber = "";
/*
    operator:
    Stores +, -, ×, ÷ or %.
*/
let operator = null;
/*
    Determines whether the next number
    should replace the current display.
*/
let shouldResetDisplay = false;
/* =========================================
   UPDATE DISPLAY
========================================= */
function updateDisplay() {
    /*
        Show the current number.
    */
    currentDisplay.textContent = currentNumber;
    /*
        Show the previous number and
        operator above the current number.
    */
    if (
        operator !== null &&
        previousNumber !== ""
    ) {
        previousDisplay.textContent =
            `${previousNumber} ${operator}`;
    } else {
        previousDisplay.textContent = "";
    }
    /*
        IMPORTANT:
        Automatically move the display
        to the newest digit.
        This allows very long numbers to
        continue horizontally without being
        cut off from the user.
    */
    currentDisplay.scrollLeft =
        currentDisplay.scrollWidth;
}
/* =========================================
   ADD NUMBER
========================================= */
function appendNumber(number) {
    /*
        If the previous operation has just
        been completed, start a new number.
    */
    if (shouldResetDisplay) {
        currentNumber = "";
        shouldResetDisplay = false;
    }
    /*
        Prevent more than one decimal point.
    */
    if (
        number === "." &&
        currentNumber.includes(".")
    ) {
        return;
    }
    /*
        Prevent the number from starting
        with unnecessary zeros.
        Example:
        0005
        becomes:
        5
    */
    if (
        currentNumber === "0" &&
        number !== "."
    ) {
        currentNumber = number;
    } else {
        /*
            IMPORTANT:
            There is NO digit-length limit here.
            The user can continue entering:
            12345678901234567890
            123456789012345678901234567890
            etc.
        */
        currentNumber += number;
    }
    updateDisplay();
}
/* =========================================
   CHOOSE OPERATOR
========================================= */
function chooseOperator(selectedOperator) {
    /*
        Don't allow an operator if there
        isn't a number to work with.
    */
    if (
        currentNumber === "" &&
        previousNumber === ""
    ) {
        return;
    }
    /*
        If the user enters another operator
        while an operation is already waiting,
        calculate the previous operation first.
    */
    if (
        operator !== null &&
        previousNumber !== "" &&
        currentNumber !== ""
    ) {
        calculateResult();
    }
    /*
        Save the current number.
    */
    previousNumber = currentNumber;
    /*
        Save the selected operator.
    */
    operator = selectedOperator;
    /*
        The next number should start fresh.
    */
    shouldResetDisplay = true;
    updateDisplay();
}
/* =========================================
   CALCULATE RESULT
========================================= */
function calculateResult() {
    /*
        Make sure we have everything
        needed for a calculation.
    */
    if (
        operator === null ||
        previousNumber === "" ||
        currentNumber === ""
    ) {
        return;
    }
    /*
        Convert the two values into numbers.
    */
    const firstNumber =
        parseFloat(previousNumber);
    const secondNumber =
        parseFloat(currentNumber);
    /*
        Variable that will contain
        the final answer.
    */
    let result;
    /* =====================================
       PERFORM CALCULATION
    ===================================== */
    switch (operator) {
        /* ADDITION */
        case "+":
            result =
                firstNumber + secondNumber;
            break;
        /* SUBTRACTION */
        case "-":
            result =
                firstNumber - secondNumber;
            break;
        /* MULTIPLICATION */
        case "×":
            result =
                firstNumber * secondNumber;
            break;
        /* DIVISION */
        case "÷":
            /*
                Prevent division by zero.
            */
            if (secondNumber === 0) {
                currentNumber = "Error";
                previousNumber = "";
                operator = null;
                shouldResetDisplay = true;
                updateDisplay();
                return;
            }
            result =
                firstNumber / secondNumber;
            break;
        /* MODULUS */
        case "%":
            result =
                firstNumber % secondNumber;
            break;
        default:
            return;
    }
    /*
        Reduce unnecessary floating-point
        precision problems.
        Example:
        0.30000000000000004
        becomes approximately:
        0.3
    */
    result =
        Number(result.toFixed(10));
    /*
        Show the complete calculation
        above the result.
    */
    previousDisplay.textContent =
        `${previousNumber} ${operator} ${currentNumber} =`;
    /*
        Put the answer into the display.
    */
    currentNumber =
        String(result);
    /*
        Clear the old calculation state.
    */
    previousNumber = "";
    operator = null;
    /*
        The next number entered should
        start a new calculation.
    */
    shouldResetDisplay = true;
    /*
        Update the visible result.
    */
    currentDisplay.textContent =
        currentNumber;
    /*
        Scroll to the end of a long result.
    */
    currentDisplay.scrollLeft =
        currentDisplay.scrollWidth;
}
/* =========================================
   CLEAR CALCULATOR
========================================= */
function clearCalculator() {
    /*
        Reset everything to its
        original state.
    */
    currentNumber = "0";
    previousNumber = "";
    operator = null;
    shouldResetDisplay = false;
    updateDisplay();
}
/* =========================================
   DELETE LAST DIGIT
========================================= */
function deleteNumber() {
    /*
        If the calculator displays Error,
        reset everything.
    */
    if (currentNumber === "Error") {
        clearCalculator();
        return;
    }
    /*
        Don't delete when we're waiting
        for a new number.
    */
    if (shouldResetDisplay) {
        return;
    }
    /*
        Remove the final character.
        Example:
        12345
        becomes:
        1234
    */
    currentNumber =
        currentNumber.slice(0, -1);
    /*
        If nothing remains,
        return to zero.
    */
    if (
        currentNumber === "" ||
        currentNumber === "-"
    ) {
        currentNumber = "0";
    }
    updateDisplay();
}
/* =========================================
   NUMBER BUTTON EVENTS
========================================= */
numberButtons.forEach(button => {
    button.addEventListener("click", () => {
        /*
            Get the number stored inside
            data-number.
            Example:
            data-number="7"
            becomes:
            "7"
        */
        appendNumber(
            button.dataset.number
        );
    });
});
/* =========================================
   OPERATOR BUTTON EVENTS
========================================= */
operatorButtons.forEach(button => {
    button.addEventListener("click", () => {
        /*
            Get the operator stored inside
            data-operator.
            Example:
            data-operator="+"
            becomes:
            "+"
        */
        chooseOperator(
            button.dataset.operator
        );
    });
});
/* =========================================
   ACTION BUTTON EVENTS
========================================= */
actionButtons.forEach(button => {
    button.addEventListener("click", () => {
        const action =
            button.dataset.action;
        /*
            CLEAR
        */
        if (action === "clear") {
            clearCalculator();
        }
        /*
            DELETE
        */
        if (action === "delete") {
            deleteNumber();
        }
        /*
            CALCULATE
        */
        if (action === "calculate") {
            calculateResult();
        }
    });
});
/* =========================================
   KEYBOARD SUPPORT
========================================= */
document.addEventListener("keydown", event => {
    const key = event.key;
    /* =====================================
       NUMBER KEYS
    ===================================== */
    if (
        (key >= "0" && key <= "9") ||
        key === "."
    ) {
        appendNumber(key);
        return;
    }
    /* =====================================
       ADDITION
    ===================================== */
    if (key === "+") {
        chooseOperator("+");
        return;
    }
    /* =====================================
       SUBTRACTION
    ===================================== */
    if (key === "-") {
        chooseOperator("-");
        return;
    }
    /* =====================================
       MULTIPLICATION
    ===================================== */
    if (key === "*") {
        chooseOperator("×");
        return;
    }
    /* =====================================
       DIVISION
    ===================================== */
    if (key === "/") {
        /*
            Prevent the browser from
            treating "/" as another shortcut.
        */
        event.preventDefault();
        chooseOperator("÷");
        return;
    }
    /* =====================================
       MODULUS
    ===================================== */
    if (key === "%") {
        chooseOperator("%");
        return;
    }
    /* =====================================
       EQUAL / ENTER
    ===================================== */
    if (
        key === "Enter" ||
        key === "="
    ) {
        calculateResult();
        return;
    }
    /* =====================================
       BACKSPACE
    ===================================== */
    if (key === "Backspace") {
        deleteNumber();
        return;
    }
    /* =====================================
       ESCAPE / CLEAR
    ===================================== */
    if (key === "Escape") {
        clearCalculator();
        return;
    }
});
/* =========================================
   INITIALIZE CALCULATOR
========================================= */
updateDisplay();
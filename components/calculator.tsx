"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";

type Operation = "+" | "-" | "*" | "/" | null;

export default function Calculator() {
  const [display, setDisplay] = useState("0");
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<Operation>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  // Use refs to access current state in event handlers
  const stateRef = useRef({ display, previousValue, operation, waitingForOperand });
  
  useEffect(() => {
    stateRef.current = { display, previousValue, operation, waitingForOperand };
  }, [display, previousValue, operation, waitingForOperand]);

  const calculate = useCallback((firstValue: number, secondValue: number, op: Operation): number => {
    switch (op) {
      case "+":
        return firstValue + secondValue;
      case "-":
        return firstValue - secondValue;
      case "*":
        return firstValue * secondValue;
      case "/":
        return secondValue !== 0 ? firstValue / secondValue : 0;
      default:
        return secondValue;
    }
  }, []);

  const handleNumberInput = useCallback((num: string) => {
    setDisplay((prevDisplay) => {
      const state = stateRef.current;
      if (state.waitingForOperand) {
        return num;
      }
      return prevDisplay === "0" ? num : prevDisplay + num;
    });
    setWaitingForOperand(false);
  }, []);

  const handleDecimal = useCallback(() => {
    setDisplay((prevDisplay) => {
      const state = stateRef.current;
      if (state.waitingForOperand) {
        return "0.";
      }
      if (prevDisplay.indexOf(".") === -1) {
        return prevDisplay + ".";
      }
      return prevDisplay;
    });
    setWaitingForOperand(false);
  }, []);

  const handleOperation = useCallback((op: Operation) => {
    const state = stateRef.current;
    const inputValue = parseFloat(state.display);

    if (state.previousValue === null) {
      setPreviousValue(inputValue);
    } else if (state.operation) {
      const newValue = calculate(state.previousValue, inputValue, state.operation);
      setDisplay(String(newValue));
      setPreviousValue(newValue);
    }

    setWaitingForOperand(true);
    setOperation(op);
  }, [calculate]);

  const handleEquals = useCallback(() => {
    const state = stateRef.current;
    const inputValue = parseFloat(state.display);

    if (state.previousValue !== null && state.operation) {
      const newValue = calculate(state.previousValue, inputValue, state.operation);
      setDisplay(String(newValue));
      setPreviousValue(null);
      setOperation(null);
      setWaitingForOperand(true);
    }
  }, [calculate]);

  const handleClear = useCallback(() => {
    setDisplay("0");
    setPreviousValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  }, []);

  const handleBackspace = useCallback(() => {
    const state = stateRef.current;
    if (state.waitingForOperand) return;

    setDisplay((prevDisplay) => {
      if (prevDisplay.length > 1) {
        return prevDisplay.slice(0, -1);
      }
      return "0";
    });
  }, []);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Prevent default for keys we handle
      if (
        /[\d+\-*/.=]/.test(e.key) ||
        e.key === "Enter" ||
        e.key === "Backspace" ||
        e.key === "Escape" ||
        e.key.toLowerCase() === "c"
      ) {
        e.preventDefault();
      }

      // Number keys
      if (/[\d]/.test(e.key)) {
        handleNumberInput(e.key);
      }
      // Decimal point
      else if (e.key === ".") {
        handleDecimal();
      }
      // Operators
      else if (e.key === "+") {
        handleOperation("+");
      } else if (e.key === "-") {
        handleOperation("-");
      } else if (e.key === "*") {
        handleOperation("*");
      } else if (e.key === "/") {
        handleOperation("/");
      }
      // Equals
      else if (e.key === "Enter" || e.key === "=") {
        handleEquals();
      }
      // Backspace
      else if (e.key === "Backspace") {
        handleBackspace();
      }
      // Clear
      else if (e.key === "Escape" || e.key.toLowerCase() === "c") {
        handleClear();
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [handleNumberInput, handleDecimal, handleOperation, handleEquals, handleBackspace, handleClear]);


  const formatDisplay = (value: string): string => {
    // Remove trailing zeros and unnecessary decimal point
    const num = parseFloat(value);
    if (isNaN(num)) return "0";
    
    // For whole numbers, don't show decimal point
    if (num % 1 === 0) {
      return num.toString();
    }
    
    // For decimals, limit to reasonable precision and remove trailing zeros
    return num.toFixed(10).replace(/\.?0+$/, "");
  };

  const formatPreviousOperation = (): string => {
    if (previousValue !== null && operation) {
      return `${formatDisplay(previousValue.toString())} ${operation}`;
    }
    return "";
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4 dark:from-gray-900 dark:to-gray-800">
      <div className="w-full max-w-sm space-y-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">
            Calculator
          </h1>
        </div>

        {/* Display */}
        <div className="rounded-lg border bg-card p-6 shadow-lg">
          {/* Previous operation */}
          {previousValue !== null && operation && (
            <div className="mb-2 text-right text-sm text-muted-foreground">
              {formatPreviousOperation()}
            </div>
          )}

          {/* Current display */}
          <div className="min-h-[60px] text-right">
            <div className="break-all text-4xl font-semibold tabular-nums">
              {formatDisplay(display)}
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-4 gap-3">
          {/* Row 1 */}
          <Button
            variant="destructive"
            size="lg"
            onClick={handleClear}
            className="col-span-2 h-16 text-lg font-semibold"
          >
            Clear
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={handleBackspace}
            className="h-16 text-lg font-semibold"
          >
            ⌫
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => handleOperation("/")}
            className="h-16 text-lg font-semibold"
          >
            ÷
          </Button>

          {/* Row 2 */}
          <Button
            variant="outline"
            size="lg"
            onClick={() => handleNumberInput("7")}
            className="h-16 text-lg font-semibold"
          >
            7
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => handleNumberInput("8")}
            className="h-16 text-lg font-semibold"
          >
            8
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => handleNumberInput("9")}
            className="h-16 text-lg font-semibold"
          >
            9
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => handleOperation("*")}
            className="h-16 text-lg font-semibold"
          >
            ×
          </Button>

          {/* Row 3 */}
          <Button
            variant="outline"
            size="lg"
            onClick={() => handleNumberInput("4")}
            className="h-16 text-lg font-semibold"
          >
            4
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => handleNumberInput("5")}
            className="h-16 text-lg font-semibold"
          >
            5
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => handleNumberInput("6")}
            className="h-16 text-lg font-semibold"
          >
            6
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => handleOperation("-")}
            className="h-16 text-lg font-semibold"
          >
            −
          </Button>

          {/* Row 4 */}
          <Button
            variant="outline"
            size="lg"
            onClick={() => handleNumberInput("1")}
            className="h-16 text-lg font-semibold"
          >
            1
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => handleNumberInput("2")}
            className="h-16 text-lg font-semibold"
          >
            2
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => handleNumberInput("3")}
            className="h-16 text-lg font-semibold"
          >
            3
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => handleOperation("+")}
            className="h-16 text-lg font-semibold"
          >
            +
          </Button>

          {/* Row 5 */}
          <Button
            variant="outline"
            size="lg"
            onClick={() => handleNumberInput("0")}
            className="col-span-2 h-16 text-lg font-semibold"
          >
            0
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={handleDecimal}
            className="h-16 text-lg font-semibold"
          >
            .
          </Button>
          <Button
            variant="default"
            size="lg"
            onClick={handleEquals}
            className="h-16 text-lg font-semibold"
          >
            =
          </Button>
        </div>
      </div>
    </div>
  );
}


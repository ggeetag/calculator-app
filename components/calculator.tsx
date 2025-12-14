"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";

type Operation = "+" | "-" | "*" | "/" | null;
type ScientificFunction = "sin" | "cos" | "tan" | "log" | "ln" | "sqrt" | "square" | "power" | "pi" | "e" | "factorial" | "exp";

export default function Calculator() {
  const [display, setDisplay] = useState("0");
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<Operation>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [isScientific, setIsScientific] = useState(true);
  const [angleMode, setAngleMode] = useState<"deg" | "rad">("deg");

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

  const handleScientificFunction = useCallback((func: ScientificFunction) => {
    const state = stateRef.current;
    const value = parseFloat(state.display);
    
    if (isNaN(value)) return;

    let result: number;
    
    switch (func) {
      case "sin":
        result = angleMode === "deg" ? Math.sin((value * Math.PI) / 180) : Math.sin(value);
        break;
      case "cos":
        result = angleMode === "deg" ? Math.cos((value * Math.PI) / 180) : Math.cos(value);
        break;
      case "tan":
        result = angleMode === "deg" ? Math.tan((value * Math.PI) / 180) : Math.tan(value);
        break;
      case "log":
        result = value > 0 ? Math.log10(value) : 0;
        break;
      case "ln":
        result = value > 0 ? Math.log(value) : 0;
        break;
      case "sqrt":
        result = value >= 0 ? Math.sqrt(value) : 0;
        break;
      case "square":
        result = value * value;
        break;
      case "power":
        if (state.previousValue !== null) {
          result = Math.pow(state.previousValue, value);
          setPreviousValue(null);
        } else {
          setPreviousValue(value);
          setWaitingForOperand(true);
          return;
        }
        break;
      case "pi":
        result = Math.PI;
        break;
      case "e":
        result = Math.E;
        break;
      case "factorial":
        if (value >= 0 && value <= 170 && Number.isInteger(value)) {
          result = Array.from({ length: value }, (_, i) => i + 1).reduce((acc, val) => acc * val, 1);
        } else {
          result = value;
        }
        break;
      case "exp":
        result = Math.exp(value);
        break;
      default:
        result = value;
    }

    setDisplay(String(result));
    setWaitingForOperand(true);
  }, [angleMode]);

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
    const num = parseFloat(value);
    if (isNaN(num)) return "0";
    
    if (num % 1 === 0) {
      return num.toString();
    }
    
    return num.toFixed(10).replace(/\.?0+$/, "");
  };

  const formatPreviousOperation = (): string => {
    if (previousValue !== null && operation) {
      return `${formatDisplay(previousValue.toString())} ${operation}`;
    }
    return "";
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 p-4">
      <div className="w-full max-w-2xl space-y-4">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white drop-shadow-lg mb-2">
            Scientific Calculator
          </h1>
          <div className="flex items-center justify-center gap-4">
            <Button
              onClick={() => setIsScientific(!isScientific)}
              className="bg-white/20 hover:bg-white/30 text-white border-white/30 backdrop-blur-sm"
              size="sm"
            >
              {isScientific ? "Basic Mode" : "Scientific Mode"}
            </Button>
            {isScientific && (
              <Button
                onClick={() => setAngleMode(angleMode === "deg" ? "rad" : "deg")}
                className="bg-white/20 hover:bg-white/30 text-white border-white/30 backdrop-blur-sm"
                size="sm"
              >
                {angleMode.toUpperCase()}
              </Button>
            )}
          </div>
        </div>

        {/* Display */}
        <div className="rounded-2xl border-2 border-white/30 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-md p-6 shadow-2xl">
          {/* Previous operation */}
          {previousValue !== null && operation && (
            <div className="mb-2 text-right text-sm text-white/70 font-medium">
              {formatPreviousOperation()}
            </div>
          )}

          {/* Current display */}
          <div className="min-h-[80px] text-right">
            <div className="break-all text-5xl font-bold tabular-nums text-white drop-shadow-md">
              {formatDisplay(display)}
            </div>
          </div>
        </div>

        {/* Buttons Grid */}
        <div className={`grid gap-3 ${isScientific ? "grid-cols-6" : "grid-cols-4"}`}>
          {/* Scientific Functions Row 1 */}
          {isScientific && (
            <>
              <Button
                onClick={() => handleScientificFunction("sin")}
                className="h-14 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold shadow-lg transition-all hover:scale-105"
              >
                sin
              </Button>
              <Button
                onClick={() => handleScientificFunction("cos")}
                className="h-14 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold shadow-lg transition-all hover:scale-105"
              >
                cos
              </Button>
              <Button
                onClick={() => handleScientificFunction("tan")}
                className="h-14 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold shadow-lg transition-all hover:scale-105"
              >
                tan
              </Button>
              <Button
                onClick={() => handleScientificFunction("log")}
                className="h-14 bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold shadow-lg transition-all hover:scale-105"
              >
                log
              </Button>
              <Button
                onClick={() => handleScientificFunction("ln")}
                className="h-14 bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold shadow-lg transition-all hover:scale-105"
              >
                ln
              </Button>
              <Button
                onClick={() => handleScientificFunction("sqrt")}
                className="h-14 bg-gradient-to-br from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-semibold shadow-lg transition-all hover:scale-105"
              >
                √
              </Button>
            </>
          )}

          {/* Scientific Functions Row 2 */}
          {isScientific && (
            <>
              <Button
                onClick={() => handleScientificFunction("square")}
                className="h-14 bg-gradient-to-br from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-semibold shadow-lg transition-all hover:scale-105"
              >
                x²
              </Button>
              <Button
                onClick={() => handleScientificFunction("power")}
                className="h-14 bg-gradient-to-br from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-semibold shadow-lg transition-all hover:scale-105"
              >
                x^y
              </Button>
              <Button
                onClick={() => handleScientificFunction("pi")}
                className="h-14 bg-gradient-to-br from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-semibold shadow-lg transition-all hover:scale-105"
              >
                π
              </Button>
              <Button
                onClick={() => handleScientificFunction("e")}
                className="h-14 bg-gradient-to-br from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-semibold shadow-lg transition-all hover:scale-105"
              >
                e
              </Button>
              <Button
                onClick={() => handleScientificFunction("factorial")}
                className="h-14 bg-gradient-to-br from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-semibold shadow-lg transition-all hover:scale-105"
              >
                n!
              </Button>
              <Button
                onClick={() => handleScientificFunction("exp")}
                className="h-14 bg-gradient-to-br from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-semibold shadow-lg transition-all hover:scale-105"
              >
                e^x
              </Button>
            </>
          )}

          {/* Row 1 - Clear and Operations */}
          <Button
            variant="destructive"
            size="lg"
            onClick={handleClear}
            className={`h-16 bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold text-lg shadow-lg transition-all hover:scale-105 ${isScientific ? "col-span-2" : "col-span-2"}`}
          >
            Clear
          </Button>
          <Button
            onClick={handleBackspace}
            className="h-16 bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold text-lg shadow-lg transition-all hover:scale-105"
          >
            ⌫
          </Button>
          <Button
            onClick={() => handleOperation("/")}
            className="h-16 bg-gradient-to-br from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            ÷
          </Button>
          {isScientific && (
            <>
              <Button
                onClick={() => {
                  const val = parseFloat(display);
                  setDisplay(String(1 / val));
                }}
                className="h-16 bg-gradient-to-br from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold text-lg shadow-lg transition-all hover:scale-105"
              >
                1/x
              </Button>
              <Button
                onClick={() => {
                  const val = parseFloat(display);
                  setDisplay(String(-val));
                }}
                className="h-16 bg-gradient-to-br from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold text-lg shadow-lg transition-all hover:scale-105"
              >
                ±
              </Button>
            </>
          )}

          {/* Row 2 */}
          <Button
            onClick={() => handleNumberInput("7")}
            className="h-16 bg-gradient-to-br from-white to-gray-100 hover:from-gray-100 hover:to-gray-200 text-gray-800 font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            7
          </Button>
          <Button
            onClick={() => handleNumberInput("8")}
            className="h-16 bg-gradient-to-br from-white to-gray-100 hover:from-gray-100 hover:to-gray-200 text-gray-800 font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            8
          </Button>
          <Button
            onClick={() => handleNumberInput("9")}
            className="h-16 bg-gradient-to-br from-white to-gray-100 hover:from-gray-100 hover:to-gray-200 text-gray-800 font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            9
          </Button>
          <Button
            onClick={() => handleOperation("*")}
            className="h-16 bg-gradient-to-br from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            ×
          </Button>
          {isScientific && (
            <>
              <Button
                onClick={() => {
                  const val = parseFloat(display);
                  setDisplay(String(val / 100));
                }}
                className="h-16 bg-gradient-to-br from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold text-lg shadow-lg transition-all hover:scale-105"
              >
                %
              </Button>
              <Button
                onClick={() => {
                  const val = parseFloat(display);
                  setDisplay(String(Math.abs(val)));
                }}
                className="h-16 bg-gradient-to-br from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold text-lg shadow-lg transition-all hover:scale-105"
              >
                |x|
              </Button>
            </>
          )}

          {/* Row 3 */}
          <Button
            onClick={() => handleNumberInput("4")}
            className="h-16 bg-gradient-to-br from-white to-gray-100 hover:from-gray-100 hover:to-gray-200 text-gray-800 font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            4
          </Button>
          <Button
            onClick={() => handleNumberInput("5")}
            className="h-16 bg-gradient-to-br from-white to-gray-100 hover:from-gray-100 hover:to-gray-200 text-gray-800 font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            5
          </Button>
          <Button
            onClick={() => handleNumberInput("6")}
            className="h-16 bg-gradient-to-br from-white to-gray-100 hover:from-gray-100 hover:to-gray-200 text-gray-800 font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            6
          </Button>
          <Button
            onClick={() => handleOperation("-")}
            className="h-16 bg-gradient-to-br from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            −
          </Button>
          {isScientific && (
            <>
              <Button
                onClick={() => {
                  const val = parseFloat(display);
                  setDisplay(String(Math.floor(val)));
                }}
                className="h-16 bg-gradient-to-br from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold text-lg shadow-lg transition-all hover:scale-105"
              >
                ⌊x⌋
              </Button>
              <Button
                onClick={() => {
                  const val = parseFloat(display);
                  setDisplay(String(Math.ceil(val)));
                }}
                className="h-16 bg-gradient-to-br from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold text-lg shadow-lg transition-all hover:scale-105"
              >
                ⌈x⌉
              </Button>
            </>
          )}

          {/* Row 4 */}
          <Button
            onClick={() => handleNumberInput("1")}
            className="h-16 bg-gradient-to-br from-white to-gray-100 hover:from-gray-100 hover:to-gray-200 text-gray-800 font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            1
          </Button>
          <Button
            onClick={() => handleNumberInput("2")}
            className="h-16 bg-gradient-to-br from-white to-gray-100 hover:from-gray-100 hover:to-gray-200 text-gray-800 font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            2
          </Button>
          <Button
            onClick={() => handleNumberInput("3")}
            className="h-16 bg-gradient-to-br from-white to-gray-100 hover:from-gray-100 hover:to-gray-200 text-gray-800 font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            3
          </Button>
          <Button
            onClick={() => handleOperation("+")}
            className="h-16 bg-gradient-to-br from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            +
          </Button>
          {isScientific && (
            <>
              <Button
                onClick={() => {
                  const val = parseFloat(display);
                  setDisplay(String(Math.round(val)));
                }}
                className="h-16 bg-gradient-to-br from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold text-lg shadow-lg transition-all hover:scale-105"
              >
                round
              </Button>
              <Button
                onClick={() => {
                  const val = parseFloat(display);
                  setDisplay(String(Math.random() * val || Math.random()));
                }}
                className="h-16 bg-gradient-to-br from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold text-lg shadow-lg transition-all hover:scale-105"
              >
                rand
              </Button>
            </>
          )}

          {/* Row 5 */}
          <Button
            onClick={() => handleNumberInput("0")}
            className={`h-16 bg-gradient-to-br from-white to-gray-100 hover:from-gray-100 hover:to-gray-200 text-gray-800 font-bold text-xl shadow-lg transition-all hover:scale-105 ${isScientific ? "col-span-2" : "col-span-2"}`}
          >
            0
          </Button>
          <Button
            onClick={handleDecimal}
            className="h-16 bg-gradient-to-br from-white to-gray-100 hover:from-gray-100 hover:to-gray-200 text-gray-800 font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            .
          </Button>
          <Button
            onClick={handleEquals}
            className="h-16 bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold text-xl shadow-lg transition-all hover:scale-105"
          >
            =
          </Button>
          {isScientific && (
            <>
              <Button
                onClick={() => {
                  const val = parseFloat(display);
                  setDisplay(String(10 ** val));
                }}
                className="h-16 bg-gradient-to-br from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold text-lg shadow-lg transition-all hover:scale-105"
              >
                10^x
              </Button>
              <Button
                onClick={() => {
                  const val = parseFloat(display);
                  setDisplay(String(2 ** val));
                }}
                className="h-16 bg-gradient-to-br from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold text-lg shadow-lg transition-all hover:scale-105"
              >
                2^x
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

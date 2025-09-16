// เครื่องคิดเลขแบบสถานะชัดเจน
(() => {
  const display = document.getElementById("display");
  const history = document.getElementById("history");
  const keys = document.getElementById("keys");

  let current = "0";       // ตัวเลขที่กำลังพิมพ์
  let previous = null;     // ตัวเลขก่อนหน้า
  let operator = null;     // ตัวดำเนินการ (+ − × ÷)
  let overwrite = true;    // เมื่อกดผลลัพธ์แล้ว พิมพ์เลขใหม่จะทับของเดิม

  const MAX_LEN = 16;

  function updateDisplay() {
    display.value = current;
    const hist = (previous !== null && operator)
      ? `${formatNum(previous)} ${operator}`
      : "";
    history.textContent = hist;
  }

  function formatNum(n) {
    // จำกัดความยาวและแก้ปัญหา floating point
    const num = Number(n);
    if (!isFinite(num)) return "Error";
    // ใช้ precision เพื่อไม่ให้ยาวเกิน
    const out = Number.parseFloat(num.toPrecision(12)).toString();
    return out.length > MAX_LEN ? num.toExponential(6) : out;
  }

  function inputDigit(d) {
    if (overwrite) {
      current = d;
      overwrite = false;
    } else {
      if (current.replace("-", "").length >= MAX_LEN) return;
      current = current === "0" ? d : current + d;
    }
    updateDisplay();
  }

  function inputDot() {
    if (overwrite) {
      current = "0.";
      overwrite = false;
    } else if (!current.includes(".")) {
      current += ".";
    }
    updateDisplay();
  }

  function setOperator(op) {
    if (operator && !overwrite) {
      // ถ้ามี operator อยู่แล้วและเพิ่งพิมพ์เลขเสร็จ ให้คำนวณต่อ
      calculate();
    } else {
      previous = Number(current);
    }
    operator = op;
    overwrite = true;
    updateDisplay();
  }

  function calculate() {
    if (operator === null || previous === null) return;
    const a = previous;
    const b = Number(current);
    let result;

    switch (operator) {
      case "+": result = a + b; break;
      case "−": result = a - b; break;
      case "×": result = a * b; break;
      case "÷": result = b === 0 ? NaN : a / b; break;
      default: return;
    }

    current = formatNum(result);
    previous = null;
    operator = null;
    overwrite = true;
    updateDisplay();
  }

  function clearAll() {
    current = "0";
    previous = null;
    operator = null;
    overwrite = true;
    updateDisplay();
  }

  function deleteLast() {
    if (overwrite) return;
    if (current.length <= 1 || (current.length === 2 && current.startsWith("-"))) {
      current = "0";
      overwrite = true;
    } else {
      current = current.slice(0, -1);
    }
    updateDisplay();
  }

  function invertSign() {
    if (current === "0") return;
    current = current.startsWith("-") ? current.slice(1) : "-" + current;
    updateDisplay();
  }

  function percent() {
    const num = Number(current);
    current = formatNum(num / 100);
    overwrite = true;
    updateDisplay();
  }

  // คลิกปุ่ม
  keys.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const d = btn.getAttribute("data-digit");
    const op = btn.getAttribute("data-op");
    const action = btn.getAttribute("data-action");

    if (d !== null) return inputDigit(d);
    if (op !== null) return setOperator(op);

    switch (action) {
      case "dot":     return inputDot();
      case "equals":  return calculate();
      case "clear":   return clearAll();
      case "delete":  return deleteLast();
      case "invert":  return invertSign();
      case "percent": return percent();
      default:        break;
    }
  });

  // รองรับคีย์บอร์ด
  window.addEventListener("keydown", (e) => {
    const k = e.key;

    if (/\d/.test(k)) return inputDigit(k);
    if (k === ".") return inputDot();
    if (k === "Enter" || k === "=") return calculate();
    if (k === "Backspace") return deleteLast();
    if (k.toLowerCase() === "c") return clearAll();

    if (k === "+" || k === "-" || k === "*" || k === "/") {
      const map = { "+": "+", "-": "−", "*": "×", "/": "÷" };
      return setOperator(map[k]);
    }
  });

  // เริ่มต้น
  updateDisplay();
})();

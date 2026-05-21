export type Step = {
  scan: string;
  stack: string;
  output?: string;
  action?: string;
};

const precedence: Record<string, number> = {
  '+': 1,
  '-': 1,
  '*': 2,
  '/': 2,
  '^': 3,
};

const isOperand = (char: string) => /[a-zA-Z0-9]/.test(char);

export function infixToPostfix(expression: string): { steps: Step[]; result: string } {
  const steps: Step[] = [];
  const stack: string[] = [];
  let output = '';

  for (let i = 0; i < expression.length; i++) {
    const char = expression[i];
    
    if (char === ' ') continue;

    if (isOperand(char)) {
      output += char;
      steps.push({ scan: char, stack: stack.join(''), output });
    } else if (char === '(') {
      stack.push(char);
      steps.push({ scan: char, stack: stack.join(''), output });
    } else if (char === ')') {
      while (stack.length && stack[stack.length - 1] !== '(') {
        output += stack.pop();
        steps.push({ scan: char, stack: stack.join(''), output });
      }
      stack.pop(); // Pop '('
      steps.push({ scan: char, stack: stack.join(''), output });
    } else {
      while (
        stack.length &&
        stack[stack.length - 1] !== '(' &&
        precedence[char] <= precedence[stack[stack.length - 1]]
      ) {
        // Right associativity for ^
        if (char === '^' && stack[stack.length - 1] === '^') {
          break;
        }
        output += stack.pop();
        steps.push({ scan: char, stack: stack.join(''), output });
      }
      stack.push(char);
      steps.push({ scan: char, stack: stack.join(''), output });
    }
  }

  while (stack.length) {
    output += stack.pop();
    steps.push({ scan: 'End', stack: stack.join(''), output });
  }

  return { steps, result: output };
}

export function infixToPrefix(expression: string): { steps: Step[]; result: string } {
  // Reverse string and swap brackets
  const reversed = expression.split('').reverse().map(char => {
    if (char === '(') return ')';
    if (char === ')') return '(';
    return char;
  }).join('');

  // Slightly modified postfix logic for prefix (strict greater precedence for popping)
  const steps: Step[] = [];
  const stack: string[] = [];
  let output = '';

  for (let i = 0; i < reversed.length; i++) {
    const char = reversed[i];
    
    if (char === ' ') continue;

    if (isOperand(char)) {
      output += char;
      steps.push({ scan: char, stack: stack.join(''), output });
    } else if (char === '(') {
      stack.push(char);
      steps.push({ scan: char, stack: stack.join(''), output });
    } else if (char === ')') {
      while (stack.length && stack[stack.length - 1] !== '(') {
        output += stack.pop();
        steps.push({ scan: char, stack: stack.join(''), output });
      }
      stack.pop(); // Pop '('
      steps.push({ scan: char, stack: stack.join(''), output });
    } else {
      while (
        stack.length &&
        stack[stack.length - 1] !== '(' &&
        precedence[char] < precedence[stack[stack.length - 1]] // STRICTLY LESS
      ) {
        if (char === '^' && stack[stack.length - 1] === '^') { // Right associativity
            output += stack.pop();
            steps.push({ scan: char, stack: stack.join(''), output });
            continue;
        }
        output += stack.pop();
        steps.push({ scan: char, stack: stack.join(''), output });
      }
      stack.push(char);
      steps.push({ scan: char, stack: stack.join(''), output });
    }
  }

  while (stack.length) {
    output += stack.pop();
    steps.push({ scan: 'End', stack: stack.join(''), output });
  }

  const result = output.split('').reverse().join('');
  return { steps, result };
}

export function evaluatePostfix(expression: string): { steps: Step[]; result: string } {
  const steps: Step[] = [];
  const stack: number[] = [];

  for (let i = 0; i < expression.length; i++) {
    const char = expression[i];
    if (char === ' ') continue;

    if (isOperand(char)) {
      stack.push(Number(char)); // Assuming single digit for simplicity
      steps.push({ scan: char, stack: stack.join(', '), action: `Push ${char}` });
    } else {
      const val1 = stack.pop()!;
      const val2 = stack.pop()!;
      let res = 0;
      switch (char) {
        case '+': res = val2 + val1; break;
        case '-': res = val2 - val1; break;
        case '*': res = val2 * val1; break;
        case '/': res = val2 / val1; break;
        case '^': res = Math.pow(val2, val1); break;
      }
      stack.push(res);
      steps.push({ scan: char, stack: stack.join(', '), action: `Pop ${val1}, ${val2} -> ${val2} ${char} ${val1} = ${res}` });
    }
  }
  if (stack.length > 0) {
    steps.push({ scan: 'End', stack: stack.join(', '), action: `Final Answer: ${stack[0]}` });
  }

  return { steps, result: stack[0]?.toString() || '' };
}

export function evaluatePrefix(expression: string): { steps: Step[]; result: string } {
  const steps: Step[] = [];
  const stack: number[] = [];

  for (let i = expression.length - 1; i >= 0; i--) {
    const char = expression[i];
    if (char === ' ') continue;

    if (isOperand(char)) {
      stack.push(Number(char));
      steps.push({ scan: char, stack: stack.join(', '), action: `Push ${char}` });
    } else {
      const val1 = stack.pop()!;
      const val2 = stack.pop()!;
      let res = 0;
      switch (char) {
        case '+': res = val1 + val2; break;
        case '-': res = val1 - val2; break;
        case '*': res = val1 * val2; break;
        case '/': res = val1 / val2; break;
        case '^': res = Math.pow(val1, val2); break;
      }
      stack.push(res);
      steps.push({ scan: char, stack: stack.join(', '), action: `Pop ${val1}, ${val2} -> ${val1} ${char} ${val2} = ${res}` });
    }
  }
  if (stack.length > 0) {
    steps.push({ scan: 'End', stack: stack.join(', '), action: `Final Answer: ${stack[0]}` });
  }

  return { steps, result: stack[0]?.toString() || '' };
}

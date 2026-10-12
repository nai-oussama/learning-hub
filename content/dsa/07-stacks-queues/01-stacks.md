---
title: Stacks
minutes: 25
---

A **stack** is a pile: you can only add to the top (**push**) and take from the top (**pop**). The last thing in is the first thing out: **LIFO**. It's simple, and it's everywhere: your function calls, your browser's back button, your editor's undo.

## Operations

| Operation | Meaning | Cost |
|---|---|---|
| `push(x)` | Put `x` on top | $O(1)$ amortized |
| `pop()` | Remove and return the top | $O(1)$ |
| `peek()` / `top()` | Look at the top without removing it | $O(1)$ |
| `is_empty()` | Is there anything on it? | $O(1)$ |

A dynamic array makes a perfect stack: push and pop at the **end**, never the front.

:::code
```python
stack = []
stack.append(1)        # push
stack.append(2)
stack.append(3)
print(stack[-1])       # 3: peek
print(stack.pop())     # 3: pop
print(stack.pop())     # 2
print(len(stack) == 0) # False: 1 is still there
```
```c
#include <stdio.h>

#define CAP 100

typedef struct { int data[CAP]; int top; } Stack;   /* top = number of items */

void push(Stack *s, int x) { s->data[s->top++] = x; }   /* check top < CAP in real code */
int pop(Stack *s) { return s->data[--s->top]; }
int peek(const Stack *s) { return s->data[s->top - 1]; }

int main(void) {
    Stack s = {.top = 0};
    push(&s, 1); push(&s, 2); push(&s, 3);
    printf("%d\n", peek(&s));            /* 3 */
    printf("%d\n", pop(&s));             /* 3 */
    printf("%d\n", pop(&s));             /* 2 */
    printf("%d\n", s.top == 0);          /* 0: one item left */
    return 0;
}
```
```cpp
#include <iostream>
#include <stack>
using namespace std;

int main() {
    stack<int> s;            // or use vector<int> with push_back/pop_back/back
    s.push(1); s.push(2); s.push(3);
    cout << s.top() << "\n";             // 3
    s.pop();                             // pop() returns nothing in C++
    cout << s.top() << "\n";             // 2
    cout << s.size() << "\n";            // 2
}
```
```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Deque<Integer> stack = new ArrayDeque<>();   // prefer ArrayDeque over the old Stack class
        stack.push(1); stack.push(2); stack.push(3);
        System.out.println(stack.peek());            // 3
        System.out.println(stack.pop());             // 3
        System.out.println(stack.pop());             // 2
        System.out.println(stack.isEmpty());         // false
    }
}
```
```javascript
const stack = [];
stack.push(1);
stack.push(2);
stack.push(3);
console.log(stack[stack.length - 1]);   // 3: peek (or stack.at(-1))
console.log(stack.pop());               // 3
console.log(stack.pop());               // 2
console.log(stack.length === 0);        // false
```
:::

:::warning Popping an empty stack
Python raises `IndexError`, Java's `ArrayDeque.pop()` throws, JavaScript returns `undefined`, and C++'s `stack::top()` on an empty stack is **undefined behaviour** (anything can happen). In C, reading `data[-1]` silently corrupts memory. Always check for empty first.
:::

## Classic use: matching brackets

Every opening bracket must be closed by the **matching** bracket, in the right order. The most recently opened bracket must close first: exactly LIFO.

:::code
```python
def is_balanced(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack            # leftover openers mean unbalanced

print(is_balanced("{[()()]}"), is_balanced("([)]"), is_balanced("(("))   # True False False
```
```c
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

bool is_balanced(const char *s) {
    char stack[1000];
    int top = 0;
    for (; *s; s++) {
        char ch = *s;
        if (ch == '(' || ch == '[' || ch == '{') stack[top++] = ch;
        else if (ch == ')' || ch == ']' || ch == '}') {
            char want = ch == ')' ? '(' : ch == ']' ? '[' : '{';
            if (top == 0 || stack[--top] != want) return false;
        }
    }
    return top == 0;
}

int main(void) {
    printf("%d %d %d\n", is_balanced("{[()()]}"), is_balanced("([)]"), is_balanced("(("));   /* 1 0 0 */
    return 0;
}
```
```cpp
#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isBalanced(const string& s) {
    stack<char> st;
    for (char ch : s) {
        if (ch == '(' || ch == '[' || ch == '{') st.push(ch);
        else if (ch == ')' || ch == ']' || ch == '}') {
            char want = ch == ')' ? '(' : ch == ']' ? '[' : '{';
            if (st.empty() || st.top() != want) return false;
            st.pop();
        }
    }
    return st.empty();
}

int main() {
    cout << isBalanced("{[()()]}") << " " << isBalanced("([)]") << " " << isBalanced("((") << "\n";   // 1 0 0
}
```
```java
import java.util.*;

public class Main {
    static boolean isBalanced(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char ch : s.toCharArray()) {
            if (ch == '(' || ch == '[' || ch == '{') stack.push(ch);
            else if (ch == ')' || ch == ']' || ch == '}') {
                char want = ch == ')' ? '(' : ch == ']' ? '[' : '{';
                if (stack.isEmpty() || stack.pop() != want) return false;
            }
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        System.out.println(isBalanced("{[()()]}") + " " + isBalanced("([)]") + " " + isBalanced("(("));   // true false false
    }
}
```
```javascript
function isBalanced(s) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of s) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (ch in pairs && stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}

console.log(isBalanced("{[()()]}"), isBalanced("([)]"), isBalanced("(("));   // true false false
```
:::

## More places stacks appear

- **Undo/redo:** each action is pushed; undo pops it (and pushes onto a redo stack).
- **Evaluating expressions:** postfix notation like `3 4 + 2 *` is evaluated with a stack of numbers. This module's project builds a full calculator.
- **Depth-first search:** the explicit-stack version of recursion you saw in module 3.
- **Monotonic stacks:** a powerful pattern for "next greater element" problems, coming in lesson 3.

```playground Evaluate postfix (Reverse Polish) notation
def eval_postfix(tokens):
    stack = []
    for t in tokens:
        if t in {"+", "-", "*", "/"}:
            b, a = stack.pop(), stack.pop()      # note the order: a was pushed first
            if t == "+": stack.append(a + b)
            elif t == "-": stack.append(a - b)
            elif t == "*": stack.append(a * b)
            else: stack.append(int(a / b))       # divide, truncating toward zero
        else:
            stack.append(int(t))
    return stack[0]

print(eval_postfix("3 4 + 2 *".split()))          # 14: (3 + 4) * 2
print(eval_postfix("5 1 2 + 4 * + 3 -".split()))  # 14: 5 + (1 + 2) * 4 - 3
```

```quiz
? Which order does a stack return items in?
+ Last in, first out
- First in, first out
- Sorted order
> LIFO: the most recently pushed item comes out first.

? Why is a dynamic array a good stack, as long as you push and pop at the end?
+ Both operations are O(1) at the end of an array
- Arrays keep items sorted
- Arrays never need to resize
> Pushing/popping at the front would cost O(n) per operation.

? Checking "([)]" with the bracket algorithm fails at which character?
- The first (
- The [
+ The first )
> The top of the stack is [, but ) needs a (.
```

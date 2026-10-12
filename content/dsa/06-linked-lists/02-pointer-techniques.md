---
title: Pointer Techniques
minutes: 35
---

Almost every linked list problem is solved with three tools: a **dummy node**, **reversal**, and **fast and slow pointers**. Master these and you can handle any linked list question.

## Tool 1: the dummy (sentinel) node

Code that edits a list often needs a special case for the head: deleting the first node, inserting before it, or building a new list from nothing. A **dummy node** placed before the head removes the special case: every real node now has a predecessor.

```playground Remove all nodes with a value
class ListNode:
    def __init__(self, val, next=None):
        self.val, self.next = val, next

def build(values):
    dummy = ListNode(0)
    tail = dummy
    for v in values:
        tail.next = ListNode(v)
        tail = tail.next
    return dummy.next

def to_list(head):
    out = []
    while head:
        out.append(head.val); head = head.next
    return out

def remove_value(head, val):
    dummy = ListNode(0, head)        # dummy.next is the real head
    prev = dummy
    while prev.next:
        if prev.next.val == val:
            prev.next = prev.next.next   # unlink, even if it's the first real node
        else:
            prev = prev.next
    return dummy.next                # the (possibly new) head

print(to_list(remove_value(build([6, 1, 6, 2, 6]), 6)))   # [1, 2]
print(to_list(remove_value(build([7, 7, 7]), 7)))         # []
```

Notice `build` also uses a dummy: append to `tail` without worrying whether the list is empty yet.

## Tool 2: reversing a list

Walk the list once, turning each `next` pointer around. Keep three pointers: the previous node, the current one, and the next one (saved before you overwrite `current.next`).

```text
before:  ∅    1 ──► 2 ──► 3 ──► ∅
        prev  cur
step:    ∅ ◄── 1    2 ──► 3 ──► ∅
              prev  cur
end:     ∅ ◄── 1 ◄── 2 ◄── 3
                          prev (the new head)
```

:::code
```python
def reverse(head):
    prev = None
    cur = head
    while cur:
        nxt = cur.next      # 1. save the rest of the list
        cur.next = prev     # 2. turn the pointer around
        prev = cur          # 3. advance both
        cur = nxt
    return prev             # the old tail is the new head
```
```c
#include <stddef.h>

typedef struct ListNode { int val; struct ListNode *next; } ListNode;

ListNode *reverse(ListNode *head) {
    ListNode *prev = NULL, *cur = head;
    while (cur) {
        ListNode *nxt = cur->next;
        cur->next = prev;
        prev = cur;
        cur = nxt;
    }
    return prev;
}
```
```cpp
struct ListNode { int val; ListNode* next; };

ListNode* reverse(ListNode* head) {
    ListNode *prev = nullptr, *cur = head;
    while (cur) {
        ListNode* nxt = cur->next;
        cur->next = prev;
        prev = cur;
        cur = nxt;
    }
    return prev;
}
```
```java
class ListNode { int val; ListNode next; ListNode(int v) { val = v; } }

class Solution {
    static ListNode reverse(ListNode head) {
        ListNode prev = null, cur = head;
        while (cur != null) {
            ListNode nxt = cur.next;
            cur.next = prev;
            prev = cur;
            cur = nxt;
        }
        return prev;
    }
}
```
```javascript
function reverse(head) {
  let prev = null, cur = head;
  while (cur) {
    const nxt = cur.next;
    cur.next = prev;
    prev = cur;
    cur = nxt;
  }
  return prev;
}
```
:::

$O(n)$ time, $O(1)$ space. Draw it on paper the first few times: almost every linked list bug is a lost pointer.

## Tool 3: fast and slow pointers

Move `slow` one step and `fast` two steps at a time.

**Find the middle:** when `fast` reaches the end, `slow` is halfway.

**Detect a cycle (Floyd's algorithm):** if the list loops back on itself, `fast` will eventually lap `slow` and they'll meet. If there's no cycle, `fast` reaches the end.

:::code
```python
def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow                      # for even lengths: the second of the two middles

def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:             # compare nodes, not values
            return True
    return False
```
```c
#include <stdbool.h>

typedef struct ListNode { int val; struct ListNode *next; } ListNode;

ListNode *middle(ListNode *head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) { slow = slow->next; fast = fast->next->next; }
    return slow;
}

bool has_cycle(ListNode *head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}
```
```cpp
struct ListNode { int val; ListNode* next; };

ListNode* middle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) { slow = slow->next; fast = fast->next->next; }
    return slow;
}

bool hasCycle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}
```
```java
class ListNode { int val; ListNode next; ListNode(int v) { val = v; } }

class Solution {
    static ListNode middle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
        return slow;
    }

    static boolean hasCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;   // same node object
        }
        return false;
    }
}
```
```javascript
function middle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) { slow = slow.next; fast = fast.next.next; }
  return slow;
}

function hasCycle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}
```
:::

**Why do they meet?** Once both are inside the cycle, the gap between them shrinks by one node every step (fast gains one step per move), so it must reach zero. That's $O(n)$ time and $O(1)$ space, versus $O(n)$ space for a "seen" set.

:::tip Finding where the cycle starts
After `slow` and `fast` meet, move one pointer back to the head and advance both **one** step at a time. They meet again exactly at the first node of the cycle. (The proof is a nice exercise in counting steps.)
:::

## Tool 4: a gap of k

To find the `k`th node from the end in one pass, move a `lead` pointer `k` steps ahead, then move both pointers together. When `lead` falls off the end, the other pointer is `k` from the end. This module's "Remove Nth Node From End" problem uses it.

```quiz
? Why use a dummy node before the head?
+ So the first real node has a predecessor, removing special cases
- To make the list doubly linked
- To speed up traversal
> Deleting or inserting at the head becomes the same as anywhere else.

? In iterative reversal, why save `nxt = cur.next` first?
- To count the nodes
+ Because the next line overwrites cur.next, and you'd lose the rest of the list
- It's required by the garbage collector
> Without saving it, the remaining nodes become unreachable.

? Fast moves 2 steps and slow moves 1. If there's a cycle…
+ They're guaranteed to meet inside it
- Fast skips over slow forever
- They meet only if the cycle length is even
> The gap closes by one each step, so it eventually reaches zero.
```

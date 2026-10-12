---
title: Problem Set: Linked Lists
minutes: 120
---

Every playground below defines `ListNode`, plus `build(values)` to create a list and `to_list(head)` to read one back. Draw the pointers on paper before coding; most linked list bugs are a lost `next`.

:::easy Merge Two Sorted Lists
*Like LeetCode 21.*

Merge two sorted linked lists into one sorted list by splicing their nodes together, and return its head.

**Example:** `1→2→4` and `1→3→4` → `1→1→2→3→4→4`

```playground Merge Two Sorted Lists
class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def build(values):
    dummy = tail = ListNode()
    for v in values:
        tail.next = ListNode(v); tail = tail.next
    return dummy.next

def to_list(head):
    out = []
    while head:
        out.append(head.val); head = head.next
    return out

def merge_two_lists(a, b):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([1, 2, 4], [1, 3, 4], [1, 1, 2, 3, 4, 4]),
    ([], [], []),
    ([], [0], [0]),
    ([5], [1, 2, 3], [1, 2, 3, 5]),
]
for a, b, want in tests:
    got = to_list(merge_two_lists(build(a), build(b)))
    print("✅" if got == want else "❌", f"merge({a}, {b}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Use a dummy node and a `tail` pointer. Repeatedly attach the smaller front node to `tail`, then attach whatever remains.
:::

:::solution
The dummy node means the first attachment isn't a special case. Each node is attached once: **time** $O(n + m)$, **space** $O(1)$ since we reuse the existing nodes.

:::code
```python
def merge_two_lists(a, b):
    dummy = tail = ListNode()
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next
```
```c
#include <stddef.h>

typedef struct ListNode { int val; struct ListNode *next; } ListNode;

ListNode *merge_two_lists(ListNode *a, ListNode *b) {
    ListNode dummy = {0, NULL}, *tail = &dummy;
    while (a && b) {
        if (a->val <= b->val) { tail->next = a; a = a->next; }
        else { tail->next = b; b = b->next; }
        tail = tail->next;
    }
    tail->next = a ? a : b;
    return dummy.next;
}
```
```cpp
struct ListNode { int val; ListNode* next; };

ListNode* mergeTwoLists(ListNode* a, ListNode* b) {
    ListNode dummy{0, nullptr};
    ListNode* tail = &dummy;
    while (a && b) {
        if (a->val <= b->val) { tail->next = a; a = a->next; }
        else { tail->next = b; b = b->next; }
        tail = tail->next;
    }
    tail->next = a ? a : b;
    return dummy.next;
}
```
```java
class ListNode { int val; ListNode next; ListNode(int v) { val = v; } }

class Solution {
    static ListNode mergeTwoLists(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(0), tail = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { tail.next = a; a = a.next; }
            else { tail.next = b; b = b.next; }
            tail = tail.next;
        }
        tail.next = (a != null) ? a : b;
        return dummy.next;
    }
}
```
```javascript
function mergeTwoLists(a, b) {
  const dummy = { val: 0, next: null };
  let tail = dummy;
  while (a && b) {
    if (a.val <= b.val) { tail.next = a; a = a.next; }
    else { tail.next = b; b = b.next; }
    tail = tail.next;
  }
  tail.next = a ?? b;
  return dummy.next;
}
```
:::
:::
:::

:::easy Palindrome Linked List
*Like LeetCode 234.*

Return whether a linked list reads the same forwards and backwards. Aim for $O(n)$ time and $O(1)$ extra space.

```playground Palindrome Linked List
class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def build(values):
    dummy = tail = ListNode()
    for v in values:
        tail.next = ListNode(v); tail = tail.next
    return dummy.next

def is_palindrome(head):
    # Write your solution here
    pass

# ---- tests ----
tests = [([1, 2, 2, 1], True), ([1, 2], False), ([1], True), ([], True), ([1, 2, 3, 2, 1], True), ([1, 2, 3, 1], False)]
for values, want in tests:
    got = is_palindrome(build(values))
    print("✅" if got == want else "❌", f"is_palindrome({values}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Combine two tools from the lesson: find the middle with fast/slow pointers, then reverse the second half and compare it with the first half node by node.
:::

:::solution
Find the middle, reverse the second half in place, and walk both halves together comparing values. **Time** $O(n)$, **space** $O(1)$. (In production code you'd reverse the half back afterwards, so the caller's list is unchanged.)

:::code
```python
def is_palindrome(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    prev = None                         # reverse from the middle onwards
    while slow:
        slow.next, prev, slow = prev, slow, slow.next
    left, right = head, prev
    while right:
        if left.val != right.val:
            return False
        left, right = left.next, right.next
    return True
```
```c
#include <stdbool.h>
#include <stddef.h>

typedef struct ListNode { int val; struct ListNode *next; } ListNode;

bool is_palindrome(ListNode *head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) { slow = slow->next; fast = fast->next->next; }
    ListNode *prev = NULL;
    while (slow) { ListNode *nxt = slow->next; slow->next = prev; prev = slow; slow = nxt; }
    for (ListNode *l = head, *r = prev; r; l = l->next, r = r->next)
        if (l->val != r->val) return false;
    return true;
}
```
```cpp
struct ListNode { int val; ListNode* next; };

bool isPalindrome(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) { slow = slow->next; fast = fast->next->next; }
    ListNode* prev = nullptr;
    while (slow) { ListNode* nxt = slow->next; slow->next = prev; prev = slow; slow = nxt; }
    for (ListNode *l = head, *r = prev; r; l = l->next, r = r->next)
        if (l->val != r->val) return false;
    return true;
}
```
```java
class ListNode { int val; ListNode next; ListNode(int v) { val = v; } }

class Solution {
    static boolean isPalindrome(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
        ListNode prev = null;
        while (slow != null) { ListNode nxt = slow.next; slow.next = prev; prev = slow; slow = nxt; }
        for (ListNode l = head, r = prev; r != null; l = l.next, r = r.next)
            if (l.val != r.val) return false;
        return true;
    }
}
```
```javascript
function isPalindrome(head) {
  let slow = head, fast = head;
  while (fast && fast.next) { slow = slow.next; fast = fast.next.next; }
  let prev = null;
  while (slow) { const nxt = slow.next; slow.next = prev; prev = slow; slow = nxt; }
  for (let l = head, r = prev; r; l = l.next, r = r.next) if (l.val !== r.val) return false;
  return true;
}
```
:::
:::
:::

:::medium Remove Nth Node From End
*Like LeetCode 19.*

Remove the `n`th node from the **end** of the list and return the head. Do it in one pass. `n` is always valid.

**Example:** `1→2→3→4→5`, `n = 2` → `1→2→3→5`

```playground Remove Nth Node From End
class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def build(values):
    dummy = tail = ListNode()
    for v in values:
        tail.next = ListNode(v); tail = tail.next
    return dummy.next

def to_list(head):
    out = []
    while head:
        out.append(head.val); head = head.next
    return out

def remove_nth_from_end(head, n):
    # Write your solution here
    pass

# ---- tests ----
tests = [([1, 2, 3, 4, 5], 2, [1, 2, 3, 5]), ([1], 1, []), ([1, 2], 1, [1]), ([1, 2], 2, [2]), ([1, 2, 3], 3, [2, 3])]
for values, n, want in tests:
    got = to_list(remove_nth_from_end(build(values), n))
    print("✅" if got == want else "❌", f"remove_nth_from_end({values}, {n}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Start two pointers at a dummy node. Move `lead` `n + 1` steps ahead, then move both until `lead` is `None`. Now `trail.next` is the node to remove. The dummy handles removing the head.
:::

:::solution
Keep a gap of `n + 1` nodes between `lead` and `trail`, so when `lead` runs off the end, `trail` sits just **before** the target. **Time** $O(L)$ in one pass, **space** $O(1)$. (In C/C++, also `free`/`delete` the removed node if you own the memory.)

:::code
```python
def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)
    lead = trail = dummy
    for _ in range(n + 1):
        lead = lead.next
    while lead:
        lead, trail = lead.next, trail.next
    trail.next = trail.next.next
    return dummy.next
```
```c
#include <stddef.h>

typedef struct ListNode { int val; struct ListNode *next; } ListNode;

ListNode *remove_nth_from_end(ListNode *head, int n) {
    ListNode dummy = {0, head}, *lead = &dummy, *trail = &dummy;
    for (int i = 0; i <= n; i++) lead = lead->next;
    while (lead) { lead = lead->next; trail = trail->next; }
    trail->next = trail->next->next;
    return dummy.next;
}
```
```cpp
struct ListNode { int val; ListNode* next; };

ListNode* removeNthFromEnd(ListNode* head, int n) {
    ListNode dummy{0, head};
    ListNode *lead = &dummy, *trail = &dummy;
    for (int i = 0; i <= n; i++) lead = lead->next;
    while (lead) { lead = lead->next; trail = trail->next; }
    trail->next = trail->next->next;
    return dummy.next;
}
```
```java
class ListNode { int val; ListNode next; ListNode(int v) { val = v; } }

class Solution {
    static ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0);
        dummy.next = head;
        ListNode lead = dummy, trail = dummy;
        for (int i = 0; i <= n; i++) lead = lead.next;
        while (lead != null) { lead = lead.next; trail = trail.next; }
        trail.next = trail.next.next;
        return dummy.next;
    }
}
```
```javascript
function removeNthFromEnd(head, n) {
  const dummy = { val: 0, next: head };
  let lead = dummy, trail = dummy;
  for (let i = 0; i <= n; i++) lead = lead.next;
  while (lead) { lead = lead.next; trail = trail.next; }
  trail.next = trail.next.next;
  return dummy.next;
}
```
:::
:::
:::

:::medium Add Two Numbers
*Like LeetCode 2.*

Two non-negative integers are stored as linked lists with their digits in **reverse** order (the ones digit first). Return their sum as a list in the same format.

**Example:** `2→4→3` (342) + `5→6→4` (465) → `7→0→8` (807)

```playground Add Two Numbers
class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def build(values):
    dummy = tail = ListNode()
    for v in values:
        tail.next = ListNode(v); tail = tail.next
    return dummy.next

def to_list(head):
    out = []
    while head:
        out.append(head.val); head = head.next
    return out

def add_two_numbers(a, b):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([2, 4, 3], [5, 6, 4], [7, 0, 8]),
    ([0], [0], [0]),
    ([9, 9, 9, 9, 9, 9, 9], [9, 9, 9, 9], [8, 9, 9, 9, 0, 0, 0, 1]),
    ([5], [5], [0, 1]),
]
for a, b, want in tests:
    got = to_list(add_two_numbers(build(a), build(b)))
    print("✅" if got == want else "❌", f"add({a}, {b}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
It's grade-school addition. Walk both lists together with a `carry`, creating one output node per digit: `(a + b + carry) % 10`. Keep going while either list has digits **or** the carry is non-zero.
:::

:::solution
Digit-by-digit addition with a carry, building the result after a dummy node. Continuing while `carry` is set handles the final extra digit (99 + 1 = 100). **Time** $O(\max(m, n))$, **space** $O(\max(m, n))$ for the result. This is also how big-integer libraries add numbers too large for any built-in type.

:::code
```python
def add_two_numbers(a, b):
    dummy = tail = ListNode()
    carry = 0
    while a or b or carry:
        total = carry + (a.val if a else 0) + (b.val if b else 0)
        carry, digit = divmod(total, 10)
        tail.next = ListNode(digit)
        tail = tail.next
        a = a.next if a else None
        b = b.next if b else None
    return dummy.next
```
```c
#include <stdlib.h>

typedef struct ListNode { int val; struct ListNode *next; } ListNode;

ListNode *add_two_numbers(ListNode *a, ListNode *b) {
    ListNode dummy = {0, NULL}, *tail = &dummy;
    int carry = 0;
    while (a || b || carry) {
        int total = carry + (a ? a->val : 0) + (b ? b->val : 0);
        carry = total / 10;
        tail->next = malloc(sizeof(ListNode));
        tail = tail->next;
        tail->val = total % 10;
        tail->next = NULL;
        if (a) a = a->next;
        if (b) b = b->next;
    }
    return dummy.next;
}
```
```cpp
struct ListNode { int val; ListNode* next; ListNode(int v) : val(v), next(nullptr) {} };

ListNode* addTwoNumbers(ListNode* a, ListNode* b) {
    ListNode dummy(0);
    ListNode* tail = &dummy;
    int carry = 0;
    while (a || b || carry) {
        int total = carry + (a ? a->val : 0) + (b ? b->val : 0);
        carry = total / 10;
        tail->next = new ListNode(total % 10);
        tail = tail->next;
        if (a) a = a->next;
        if (b) b = b->next;
    }
    return dummy.next;
}
```
```java
class ListNode { int val; ListNode next; ListNode(int v) { val = v; } }

class Solution {
    static ListNode addTwoNumbers(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(0), tail = dummy;
        int carry = 0;
        while (a != null || b != null || carry != 0) {
            int total = carry + (a != null ? a.val : 0) + (b != null ? b.val : 0);
            carry = total / 10;
            tail.next = new ListNode(total % 10);
            tail = tail.next;
            if (a != null) a = a.next;
            if (b != null) b = b.next;
        }
        return dummy.next;
    }
}
```
```javascript
function addTwoNumbers(a, b) {
  const dummy = { val: 0, next: null };
  let tail = dummy, carry = 0;
  while (a || b || carry) {
    const total = carry + (a ? a.val : 0) + (b ? b.val : 0);
    carry = Math.floor(total / 10);
    tail.next = { val: total % 10, next: null };
    tail = tail.next;
    a = a ? a.next : null;
    b = b ? b.next : null;
  }
  return dummy.next;
}
```
:::
:::
:::

:::hard Reverse Nodes in k-Group
*Like LeetCode 25.*

Reverse the nodes of the list `k` at a time. If fewer than `k` nodes remain at the end, leave them as they are. Change the links, not the values, using $O(1)$ extra space.

**Example:** `1→2→3→4→5`, `k = 2` → `2→1→4→3→5`; with `k = 3` → `3→2→1→4→5`

```playground Reverse Nodes in k-Group
class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def build(values):
    dummy = tail = ListNode()
    for v in values:
        tail.next = ListNode(v); tail = tail.next
    return dummy.next

def to_list(head):
    out = []
    while head:
        out.append(head.val); head = head.next
    return out

def reverse_k_group(head, k):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([1, 2, 3, 4, 5], 2, [2, 1, 4, 3, 5]),
    ([1, 2, 3, 4, 5], 3, [3, 2, 1, 4, 5]),
    ([1, 2, 3, 4, 5], 1, [1, 2, 3, 4, 5]),
    ([1, 2, 3, 4, 5, 6], 3, [3, 2, 1, 6, 5, 4]),
    ([1], 2, [1]),
]
for values, k, want in tests:
    got = to_list(reverse_k_group(build(values), k))
    print("✅" if got == want else "❌", f"reverse_k_group({values}, {k}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Keep `group_prev`, the node just before the current group (start with a dummy). Check that `k` nodes exist ahead. Reverse exactly those `k` nodes with the usual three-pointer loop, then reconnect: `group_prev.next` becomes the group's new first node, and the group's old first node (now last) points to whatever came after.
:::

:::solution
For each group: find its `k`th node (or stop if the list runs out), remember the node after the group, reverse the group's links so its first node points to that "after" node, then stitch `group_prev` to the new front. The old first node is now the group's tail and becomes the next `group_prev`. Every node is visited a constant number of times: **time** $O(n)$, **space** $O(1)$.

:::code
```python
def reverse_k_group(head, k):
    dummy = ListNode(0, head)
    group_prev = dummy
    while True:
        kth = group_prev
        for _ in range(k):
            kth = kth.next
            if kth is None:
                return dummy.next          # fewer than k nodes left
        group_next = kth.next
        prev, cur = group_next, group_prev.next
        while cur is not group_next:       # reverse the k nodes
            cur.next, prev, cur = prev, cur, cur.next
        first = group_prev.next            # will be the group's last node
        group_prev.next = kth
        group_prev = first
```
```c
#include <stddef.h>

typedef struct ListNode { int val; struct ListNode *next; } ListNode;

ListNode *reverse_k_group(ListNode *head, int k) {
    ListNode dummy = {0, head}, *group_prev = &dummy;
    for (;;) {
        ListNode *kth = group_prev;
        for (int i = 0; i < k && kth; i++) kth = kth->next;
        if (!kth) return dummy.next;
        ListNode *group_next = kth->next, *prev = group_next, *cur = group_prev->next;
        while (cur != group_next) { ListNode *nxt = cur->next; cur->next = prev; prev = cur; cur = nxt; }
        ListNode *first = group_prev->next;
        group_prev->next = kth;
        group_prev = first;
    }
}
```
```cpp
struct ListNode { int val; ListNode* next; };

ListNode* reverseKGroup(ListNode* head, int k) {
    ListNode dummy{0, head};
    ListNode* groupPrev = &dummy;
    while (true) {
        ListNode* kth = groupPrev;
        for (int i = 0; i < k && kth; i++) kth = kth->next;
        if (!kth) return dummy.next;
        ListNode *groupNext = kth->next, *prev = groupNext, *cur = groupPrev->next;
        while (cur != groupNext) { ListNode* nxt = cur->next; cur->next = prev; prev = cur; cur = nxt; }
        ListNode* first = groupPrev->next;
        groupPrev->next = kth;
        groupPrev = first;
    }
}
```
```java
class ListNode { int val; ListNode next; ListNode(int v) { val = v; } }

class Solution {
    static ListNode reverseKGroup(ListNode head, int k) {
        ListNode dummy = new ListNode(0);
        dummy.next = head;
        ListNode groupPrev = dummy;
        while (true) {
            ListNode kth = groupPrev;
            for (int i = 0; i < k && kth != null; i++) kth = kth.next;
            if (kth == null) return dummy.next;
            ListNode groupNext = kth.next, prev = groupNext, cur = groupPrev.next;
            while (cur != groupNext) { ListNode nxt = cur.next; cur.next = prev; prev = cur; cur = nxt; }
            ListNode first = groupPrev.next;
            groupPrev.next = kth;
            groupPrev = first;
        }
    }
}
```
```javascript
function reverseKGroup(head, k) {
  const dummy = { val: 0, next: head };
  let groupPrev = dummy;
  while (true) {
    let kth = groupPrev;
    for (let i = 0; i < k && kth; i++) kth = kth.next;
    if (!kth) return dummy.next;
    const groupNext = kth.next;
    let prev = groupNext, cur = groupPrev.next;
    while (cur !== groupNext) { const nxt = cur.next; cur.next = prev; prev = cur; cur = nxt; }
    const first = groupPrev.next;
    groupPrev.next = kth;
    groupPrev = first;
  }
}
```
:::
:::
:::

:::hard Merge k Sorted Lists
*Like LeetCode 23.*

Merge `k` sorted linked lists into one sorted list. With `N` nodes in total, do better than merging them one after another ($O(N \cdot k)$).

**Example:** `[1→4→5, 1→3→4, 2→6]` → `1→1→2→3→4→4→5→6`

```playground Merge k Sorted Lists
class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def build(values):
    dummy = tail = ListNode()
    for v in values:
        tail.next = ListNode(v); tail = tail.next
    return dummy.next

def to_list(head):
    out = []
    while head:
        out.append(head.val); head = head.next
    return out

def merge_k_lists(lists):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(9)
many = [sorted(random.randint(0, 10**6) for _ in range(20)) for _ in range(2000)]
tests = [
    ([[1, 4, 5], [1, 3, 4], [2, 6]], [1, 1, 2, 3, 4, 4, 5, 6]),
    ([], []),
    ([[]], []),
    ([[], [1], []], [1]),
    (many, sorted(x for l in many for x in l)),
]
for lists, want in tests:
    got = to_list(merge_k_lists([build(l) for l in lists]))
    label = lists if len(lists) < 10 else f"[{len(lists)} lists]"
    print("✅" if got == want else "❌", f"merge_k_lists({label}) -> {got if len(got) < 20 else str(len(got)) + ' nodes'}")
```

- [ ] I solved it

:::hint
Divide and conquer: merge the lists in **pairs** (list 0 with 1, 2 with 3, …), halving the number of lists each round, using your Merge Two Sorted Lists function. How many rounds are there, and how much work is each round?
:::

:::solution
Merging in pairs takes $\log k$ rounds, and every round touches each of the $N$ nodes once: **time** $O(N \log k)$, **space** $O(1)$ extra (iterative pairing). A min-heap of the `k` front nodes gives the same complexity; you'll see that version in module 10.

:::code
```python
def merge_k_lists(lists):
    def merge_two(a, b):
        dummy = tail = ListNode()
        while a and b:
            if a.val <= b.val:
                tail.next, a = a, a.next
            else:
                tail.next, b = b, b.next
            tail = tail.next
        tail.next = a or b
        return dummy.next

    if not lists:
        return None
    step = 1
    while step < len(lists):
        for i in range(0, len(lists) - step, 2 * step):
            lists[i] = merge_two(lists[i], lists[i + step])
        step *= 2
    return lists[0]
```
```c
#include <stddef.h>

typedef struct ListNode { int val; struct ListNode *next; } ListNode;

static ListNode *merge_two(ListNode *a, ListNode *b) {
    ListNode dummy = {0, NULL}, *tail = &dummy;
    while (a && b) {
        if (a->val <= b->val) { tail->next = a; a = a->next; }
        else { tail->next = b; b = b->next; }
        tail = tail->next;
    }
    tail->next = a ? a : b;
    return dummy.next;
}

ListNode *merge_k_lists(ListNode **lists, int k) {
    if (k == 0) return NULL;
    for (int step = 1; step < k; step *= 2)
        for (int i = 0; i + step < k; i += 2 * step)
            lists[i] = merge_two(lists[i], lists[i + step]);
    return lists[0];
}
```
```cpp
#include <vector>
using namespace std;

struct ListNode { int val; ListNode* next; };

ListNode* mergeTwo(ListNode* a, ListNode* b) {
    ListNode dummy{0, nullptr};
    ListNode* tail = &dummy;
    while (a && b) {
        if (a->val <= b->val) { tail->next = a; a = a->next; }
        else { tail->next = b; b = b->next; }
        tail = tail->next;
    }
    tail->next = a ? a : b;
    return dummy.next;
}

ListNode* mergeKLists(vector<ListNode*>& lists) {
    int k = lists.size();
    if (k == 0) return nullptr;
    for (int step = 1; step < k; step *= 2)
        for (int i = 0; i + step < k; i += 2 * step)
            lists[i] = mergeTwo(lists[i], lists[i + step]);
    return lists[0];
}
```
```java
class ListNode { int val; ListNode next; ListNode(int v) { val = v; } }

class Solution {
    static ListNode mergeKLists(ListNode[] lists) {
        int k = lists.length;
        if (k == 0) return null;
        for (int step = 1; step < k; step *= 2)
            for (int i = 0; i + step < k; i += 2 * step)
                lists[i] = mergeTwo(lists[i], lists[i + step]);
        return lists[0];
    }

    static ListNode mergeTwo(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(0), tail = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { tail.next = a; a = a.next; }
            else { tail.next = b; b = b.next; }
            tail = tail.next;
        }
        tail.next = (a != null) ? a : b;
        return dummy.next;
    }
}
```
```javascript
function mergeKLists(lists) {
  const mergeTwo = (a, b) => {
    const dummy = { val: 0, next: null };
    let tail = dummy;
    while (a && b) {
      if (a.val <= b.val) { tail.next = a; a = a.next; }
      else { tail.next = b; b = b.next; }
      tail = tail.next;
    }
    tail.next = a ?? b;
    return dummy.next;
  };
  const k = lists.length;
  if (k === 0) return null;
  for (let step = 1; step < k; step *= 2)
    for (let i = 0; i + step < k; i += 2 * step) lists[i] = mergeTwo(lists[i], lists[i + step]);
  return lists[0];
}
```
:::
:::
:::

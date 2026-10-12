"""C solutions rewritten to the course's C calling convention (LeetCode style):
arrays come with their sizes, returned arrays are malloc'd and sized through returnSize
(and returnColumnSizes for 2D), and design problems use xxxCreate / xxxMethod / xxxFree.

    python3 tools/dsa/c_solutions.py     # writes these into the problems' solution tabs
"""
import pathlib, re, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from gen_judge import problem_blocks  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2] / "content" / "dsa"

C = {}

C[("01-getting-started", "Running Sum")] = r"""
#include <stdlib.h>

int* running_sum(int* nums, int numsSize, int* returnSize) {
    int* out = malloc(numsSize * sizeof(int));
    int total = 0;
    for (int i = 0; i < numsSize; i++) {
        total += nums[i];
        out[i] = total;
    }
    *returnSize = numsSize;
    return out;
}
"""

C[("01-getting-started", "FizzBuzz")] = r"""
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char** fizz_buzz(int n, int* returnSize) {
    char** out = malloc(n * sizeof(char*));
    for (int i = 1; i <= n; i++) {
        char buf[16];
        if (i % 15 == 0) strcpy(buf, "FizzBuzz");
        else if (i % 3 == 0) strcpy(buf, "Fizz");
        else if (i % 5 == 0) strcpy(buf, "Buzz");
        else snprintf(buf, sizeof buf, "%d", i);
        out[i - 1] = strdup(buf);
    }
    *returnSize = n;
    return out;
}
"""

C[("01-getting-started", "Product of Array Except Self")] = r"""
#include <stdlib.h>

int* product_except_self(int* nums, int numsSize, int* returnSize) {
    int* answer = malloc(numsSize * sizeof(int));
    int left = 1;
    for (int i = 0; i < numsSize; i++) {
        answer[i] = left;
        left *= nums[i];
    }
    int right = 1;
    for (int i = numsSize - 1; i >= 0; i--) {
        answer[i] *= right;
        right *= nums[i];
    }
    *returnSize = numsSize;
    return answer;
}
"""

C[("03-recursion", "Subsets")] = r"""
#include <stdlib.h>
#include <string.h>

static void go(int* nums, int n, int i, int* current, int size, int** out, int* cols, int* count) {
    if (i == n) {
        out[*count] = malloc((size ? size : 1) * sizeof(int));
        memcpy(out[*count], current, size * sizeof(int));
        cols[(*count)++] = size;
        return;
    }
    go(nums, n, i + 1, current, size, out, cols, count);       /* skip nums[i] */
    current[size] = nums[i];                                     /* take nums[i] */
    go(nums, n, i + 1, current, size + 1, out, cols, count);
}

int** subsets(int* nums, int numsSize, int* returnSize, int** returnColumnSizes) {
    int total = 1 << numsSize;
    int** out = malloc(total * sizeof(int*));
    *returnColumnSizes = malloc(total * sizeof(int));
    int current[32];
    *returnSize = 0;
    go(nums, numsSize, 0, current, 0, out, *returnColumnSizes, returnSize);
    return out;
}
"""

C[("03-recursion", "Generate Parentheses")] = r"""
#include <stdlib.h>
#include <string.h>

static void go(char* buf, int pos, int n, int open, int close, char*** out, int* count, int* cap) {
    if (pos == 2 * n) {
        if (*count == *cap) { *cap *= 2; *out = realloc(*out, *cap * sizeof(char*)); }
        buf[pos] = '\0';
        (*out)[(*count)++] = strdup(buf);
        return;
    }
    if (open < n) { buf[pos] = '('; go(buf, pos + 1, n, open + 1, close, out, count, cap); }
    if (close < open) { buf[pos] = ')'; go(buf, pos + 1, n, open, close + 1, out, count, cap); }
}

char** generate_parentheses(int n, int* returnSize) {
    int cap = 16;
    char** out = malloc(cap * sizeof(char*));
    char buf[64];
    *returnSize = 0;
    go(buf, 0, n, 0, 0, &out, returnSize, &cap);
    return out;
}
"""

C[("05-hashing", "Group Anagrams")] = r"""
#include <stdlib.h>
#include <string.h>

typedef struct { char* key; char* word; } Entry;

static int cmp_char(const void* a, const void* b) { return *(const char*)a - *(const char*)b; }
static int cmp_entry(const void* a, const void* b) { return strcmp(((const Entry*)a)->key, ((const Entry*)b)->key); }

/* Sort (canonical key, word) pairs so anagrams become neighbours, then cut the groups. */
char*** group_anagrams(char** words, int wordsSize, int* returnSize, int** returnColumnSizes) {
    Entry* e = malloc((wordsSize ? wordsSize : 1) * sizeof(Entry));
    for (int i = 0; i < wordsSize; i++) {
        e[i].key = strdup(words[i]);
        qsort(e[i].key, strlen(e[i].key), 1, cmp_char);
        e[i].word = words[i];
    }
    qsort(e, wordsSize, sizeof(Entry), cmp_entry);
    char*** groups = malloc((wordsSize ? wordsSize : 1) * sizeof(char**));
    *returnColumnSizes = malloc((wordsSize ? wordsSize : 1) * sizeof(int));
    int g = 0;
    for (int i = 0; i < wordsSize; ) {
        int j = i;
        while (j < wordsSize && strcmp(e[j].key, e[i].key) == 0) j++;
        groups[g] = malloc((j - i) * sizeof(char*));
        for (int k = i; k < j; k++) groups[g][k - i] = e[k].word;
        (*returnColumnSizes)[g++] = j - i;
        i = j;
    }
    for (int i = 0; i < wordsSize; i++) free(e[i].key);
    free(e);
    *returnSize = g;
    return groups;
}
"""

C[("07-stacks-queues", "Queue Using Two Stacks")] = r"""
#include <stdbool.h>
#include <stdlib.h>

typedef struct {
    int *in, *out;
    int inTop, outTop, cap;
} MyQueue;

MyQueue* myQueueCreate(void) {
    MyQueue* q = malloc(sizeof(MyQueue));
    q->cap = 1024;
    q->in = malloc(q->cap * sizeof(int));
    q->out = malloc(q->cap * sizeof(int));
    q->inTop = q->outTop = 0;
    return q;
}

void myQueuePush(MyQueue* q, int x) {
    if (q->inTop == q->cap || q->outTop == q->cap) {        /* grow both stacks together */
        q->cap *= 2;
        q->in = realloc(q->in, q->cap * sizeof(int));
        q->out = realloc(q->out, q->cap * sizeof(int));
    }
    q->in[q->inTop++] = x;
}

static void shift(MyQueue* q) {
    if (q->outTop == 0)
        while (q->inTop > 0) q->out[q->outTop++] = q->in[--q->inTop];
}

int myQueuePop(MyQueue* q) { shift(q); return q->out[--q->outTop]; }
int myQueuePeek(MyQueue* q) { shift(q); return q->out[q->outTop - 1]; }
bool myQueueEmpty(MyQueue* q) { return q->inTop == 0 && q->outTop == 0; }

void myQueueFree(MyQueue* q) {
    free(q->in);
    free(q->out);
    free(q);
}
"""

C[("07-stacks-queues", "Min Stack")] = r"""
#include <stdlib.h>

typedef struct {
    int *val, *min;          /* min[i] = smallest value among val[0..i] */
    int top, cap;
} MinStack;

MinStack* minStackCreate(void) {
    MinStack* s = malloc(sizeof(MinStack));
    s->cap = 1024;
    s->val = malloc(s->cap * sizeof(int));
    s->min = malloc(s->cap * sizeof(int));
    s->top = 0;
    return s;
}

void minStackPush(MinStack* s, int x) {
    if (s->top == s->cap) {
        s->cap *= 2;
        s->val = realloc(s->val, s->cap * sizeof(int));
        s->min = realloc(s->min, s->cap * sizeof(int));
    }
    s->val[s->top] = x;
    s->min[s->top] = (s->top > 0 && s->min[s->top - 1] < x) ? s->min[s->top - 1] : x;
    s->top++;
}

void minStackPop(MinStack* s) { s->top--; }
int minStackTop(MinStack* s) { return s->val[s->top - 1]; }
int minStackGetMin(MinStack* s) { return s->min[s->top - 1]; }

void minStackFree(MinStack* s) {
    free(s->val);
    free(s->min);
    free(s);
}
"""

C[("07-stacks-queues", "Daily Temperatures")] = r"""
#include <stdlib.h>

int* daily_temperatures(int* temps, int tempsSize, int* returnSize) {
    int* answer = calloc(tempsSize ? tempsSize : 1, sizeof(int));
    int* stack = malloc((tempsSize ? tempsSize : 1) * sizeof(int));
    int top = 0;
    for (int i = 0; i < tempsSize; i++) {
        while (top > 0 && temps[stack[top - 1]] < temps[i]) {
            int j = stack[--top];
            answer[j] = i - j;
        }
        stack[top++] = i;
    }
    free(stack);
    *returnSize = tempsSize;
    return answer;
}
"""

C[("07-stacks-queues", "Sliding Window Maximum")] = r"""
#include <stdlib.h>

int* max_sliding_window(int* nums, int numsSize, int k, int* returnSize) {
    int* out = malloc((numsSize - k + 1) * sizeof(int));
    int* dq = malloc(numsSize * sizeof(int));      /* indexes; values decrease from head to tail */
    int head = 0, tail = 0, w = 0;
    for (int i = 0; i < numsSize; i++) {
        while (tail > head && nums[dq[tail - 1]] <= nums[i]) tail--;
        dq[tail++] = i;
        if (dq[head] <= i - k) head++;
        if (i >= k - 1) out[w++] = nums[dq[head]];
    }
    free(dq);
    *returnSize = w;
    return out;
}
"""

C[("08-sorting-searching", "Merge Sorted Array")] = r"""
void merge(int* a, int aSize, int m, int* b, int bSize, int n) {
    int i = m - 1, j = n - 1, k = m + n - 1;
    while (j >= 0) a[k--] = (i >= 0 && a[i] > b[j]) ? a[i--] : b[j--];
}
"""

C[("09-trees", "Binary Tree Right Side View")] = r"""
#include <stdlib.h>

/* struct TreeNode (typedef TreeNode) is already defined: { int val; struct TreeNode *left, *right; } */

int* right_side_view(struct TreeNode* root, int* returnSize) {
    int* view = malloc(1001 * sizeof(int));
    *returnSize = 0;
    if (!root) return view;
    struct TreeNode* queue[10000];
    int head = 0, tail = 0;
    queue[tail++] = root;
    while (head < tail) {
        int end = tail;
        struct TreeNode* last = NULL;
        while (head < end) {
            last = queue[head++];
            if (last->left) queue[tail++] = last->left;
            if (last->right) queue[tail++] = last->right;
        }
        view[(*returnSize)++] = last->val;
    }
    return view;
}
"""

C[("09-trees", "Serialize and Deserialize a Binary Tree")] = r"""
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* struct TreeNode (typedef TreeNode) is already defined: { int val; struct TreeNode *left, *right; } */

typedef struct { char* s; size_t len, cap; } Buffer;

static void append(Buffer* b, const char* text) {
    size_t k = strlen(text);
    if (b->len + k + 1 > b->cap) { b->cap = (b->len + k + 1) * 2; b->s = realloc(b->s, b->cap); }
    memcpy(b->s + b->len, text, k + 1);
    b->len += k;
}

static void ser(struct TreeNode* t, Buffer* b) {
    if (!t) { append(b, "#,"); return; }
    char num[16];
    snprintf(num, sizeof num, "%d,", t->val);
    append(b, num);
    ser(t->left, b);
    ser(t->right, b);
}

char* serialize(struct TreeNode* root) {
    Buffer b = {malloc(16), 0, 16};
    b.s[0] = '\0';
    ser(root, &b);
    return b.s;                                     /* preorder with "#" for empty children */
}

static struct TreeNode* read_node(const char** p) {
    if (**p == '#') { *p += 2; return NULL; }       /* skip "#," */
    char* end;
    int v = (int)strtol(*p, &end, 10);
    *p = end + 1;                                   /* skip the comma */
    struct TreeNode* t = malloc(sizeof(struct TreeNode));
    t->val = v;
    t->left = read_node(p);
    t->right = read_node(p);
    return t;
}

struct TreeNode* deserialize(char* data) {
    const char* p = data;
    return read_node(&p);
}
"""

C[("10-heaps-tries", "Kth Largest in a Stream")] = r"""
#include <stdlib.h>

typedef struct {
    int* heap;      /* a min-heap holding the k largest values seen so far */
    int size, k;
} KthLargest;

static void swap(int* h, int i, int j) { int t = h[i]; h[i] = h[j]; h[j] = t; }

int kthLargestAdd(KthLargest* obj, int x) {
    int* h = obj->heap;
    if (obj->size < obj->k) {                          /* push and sift up */
        int i = obj->size++;
        h[i] = x;
        while (i > 0 && h[(i - 1) / 2] > h[i]) { swap(h, i, (i - 1) / 2); i = (i - 1) / 2; }
    } else if (x > h[0]) {                             /* replace the root and sift down */
        h[0] = x;
        for (int i = 0;;) {
            int s = i, l = 2 * i + 1, r = l + 1;
            if (l < obj->size && h[l] < h[s]) s = l;
            if (r < obj->size && h[r] < h[s]) s = r;
            if (s == i) break;
            swap(h, i, s);
            i = s;
        }
    }
    return h[0];
}

KthLargest* kthLargestCreate(int k, int* nums, int numsSize) {
    KthLargest* obj = malloc(sizeof(KthLargest));
    obj->heap = malloc(k * sizeof(int));
    obj->size = 0;
    obj->k = k;
    for (int i = 0; i < numsSize; i++) kthLargestAdd(obj, nums[i]);
    return obj;
}

void kthLargestFree(KthLargest* obj) {
    free(obj->heap);
    free(obj);
}
"""

C[("10-heaps-tries", "Top K Frequent Elements")] = r"""
#include <stdlib.h>

typedef struct { int value, count; } Pair;

static int cmp_int(const void* a, const void* b) {
    int x = *(const int*)a, y = *(const int*)b;
    return (x > y) - (x < y);
}
static int by_count_desc(const void* a, const void* b) {
    const Pair *x = a, *y = b;
    return (y->count > x->count) - (y->count < x->count);
}

/* Without a built-in hash map: sort, count runs, then sort the (value, count) pairs. O(n log n). */
int* top_k_frequent(int* nums, int numsSize, int k, int* returnSize) {
    int* sorted = malloc(numsSize * sizeof(int));
    for (int i = 0; i < numsSize; i++) sorted[i] = nums[i];
    qsort(sorted, numsSize, sizeof(int), cmp_int);
    Pair* pairs = malloc(numsSize * sizeof(Pair));
    int m = 0;
    for (int i = 0; i < numsSize; ) {
        int j = i;
        while (j < numsSize && sorted[j] == sorted[i]) j++;
        pairs[m++] = (Pair){sorted[i], j - i};
        i = j;
    }
    qsort(pairs, m, sizeof(Pair), by_count_desc);
    int* out = malloc(k * sizeof(int));
    for (int i = 0; i < k; i++) out[i] = pairs[i].value;
    free(sorted);
    free(pairs);
    *returnSize = k;
    return out;
}
"""

C[("10-heaps-tries", "Word Dictionary with Wildcards")] = r"""
#include <stdbool.h>
#include <stdlib.h>

typedef struct Node { struct Node* child[26]; bool end; } Node;
typedef struct { Node* root; } WordDictionary;

WordDictionary* wordDictionaryCreate(void) {
    WordDictionary* d = malloc(sizeof(WordDictionary));
    d->root = calloc(1, sizeof(Node));
    return d;
}

void wordDictionaryAddWord(WordDictionary* d, char* word) {
    Node* node = d->root;
    for (; *word; word++) {
        int c = *word - 'a';
        if (!node->child[c]) node->child[c] = calloc(1, sizeof(Node));
        node = node->child[c];
    }
    node->end = true;
}

static bool search_from(const Node* node, const char* p) {
    if (!node) return false;
    if (!*p) return node->end;
    if (*p == '.') {
        for (int c = 0; c < 26; c++)
            if (search_from(node->child[c], p + 1)) return true;
        return false;
    }
    return search_from(node->child[*p - 'a'], p + 1);
}

bool wordDictionarySearch(WordDictionary* d, char* pattern) { return search_from(d->root, pattern); }

static void free_node(Node* n) {
    if (!n) return;
    for (int c = 0; c < 26; c++) free_node(n->child[c]);
    free(n);
}

void wordDictionaryFree(WordDictionary* d) {
    free_node(d->root);
    free(d);
}
"""

C[("10-heaps-tries", "Running Median")] = r"""
#include <stdlib.h>

/* Two array heaps: low is a max-heap (sign = 1), high is a min-heap (sign = -1). */
typedef struct { int* a; int size, cap, sign; } Heap;
typedef struct { Heap low, high; } MedianFinder;

static int better(const Heap* h, int i, int j) { return h->sign * (h->a[i] > h->a[j] ? 1 : h->a[i] < h->a[j] ? -1 : 0) > 0; }
static void hswap(Heap* h, int i, int j) { int t = h->a[i]; h->a[i] = h->a[j]; h->a[j] = t; }

static void hpush(Heap* h, int x) {
    if (h->size == h->cap) { h->cap *= 2; h->a = realloc(h->a, h->cap * sizeof(int)); }
    int i = h->size++;
    h->a[i] = x;
    while (i > 0 && better(h, i, (i - 1) / 2)) { hswap(h, i, (i - 1) / 2); i = (i - 1) / 2; }
}

static int hpop(Heap* h) {
    int top = h->a[0];
    h->a[0] = h->a[--h->size];
    for (int i = 0;;) {
        int b = i, l = 2 * i + 1, r = l + 1;
        if (l < h->size && better(h, l, b)) b = l;
        if (r < h->size && better(h, r, b)) b = r;
        if (b == i) break;
        hswap(h, i, b);
        i = b;
    }
    return top;
}

MedianFinder* medianFinderCreate(void) {
    MedianFinder* m = malloc(sizeof(MedianFinder));
    m->low = (Heap){malloc(64 * sizeof(int)), 0, 64, 1};
    m->high = (Heap){malloc(64 * sizeof(int)), 0, 64, -1};
    return m;
}

void medianFinderAddNum(MedianFinder* m, int x) {
    hpush(&m->low, x);
    hpush(&m->high, hpop(&m->low));
    if (m->high.size > m->low.size) hpush(&m->low, hpop(&m->high));
}

double medianFinderFindMedian(MedianFinder* m) {
    if (m->low.size > m->high.size) return m->low.a[0];
    return ((double)m->low.a[0] + m->high.a[0]) / 2;
}

void medianFinderFree(MedianFinder* m) {
    free(m->low.a);
    free(m->high.a);
    free(m);
}
"""

C[("10-heaps-tries", "Word Search in a Grid")] = r"""
#include <stdlib.h>

typedef struct Node { struct Node* child[26]; char* word; } Node;

static void dfs(char** board, int rows, int cols, int r, int c, Node* parent, char** found, int* count) {
    char ch = board[r][c];
    if (ch == '#') return;
    Node* node = parent->child[ch - 'a'];
    if (!node) return;
    if (node->word) { found[(*count)++] = node->word; node->word = NULL; }   /* report each word once */
    board[r][c] = '#';                                                        /* mark visited */
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int d = 0; d < 4; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) dfs(board, rows, cols, nr, nc, node, found, count);
    }
    board[r][c] = ch;                                                         /* unmark */
}

char** find_words(char** board, int boardSize, int* boardColSize, char** words, int wordsSize, int* returnSize) {
    Node* root = calloc(1, sizeof(Node));
    for (int i = 0; i < wordsSize; i++) {
        Node* node = root;
        for (char* p = words[i]; *p; p++) {
            if (!node->child[*p - 'a']) node->child[*p - 'a'] = calloc(1, sizeof(Node));
            node = node->child[*p - 'a'];
        }
        node->word = words[i];
    }
    char** found = malloc((wordsSize ? wordsSize : 1) * sizeof(char*));
    *returnSize = 0;
    for (int r = 0; r < boardSize; r++)
        for (int c = 0; c < boardColSize[r]; c++) dfs(board, boardSize, boardColSize[0], r, c, root, found, returnSize);
    return found;   /* (freeing the trie is left out for brevity) */
}
"""

C[("11-graphs", "Flood Fill")] = r"""
#include <stdlib.h>

static void fill(int** image, int rows, int cols, int r, int c, int old, int color) {
    if (r < 0 || r >= rows || c < 0 || c >= cols || image[r][c] != old) return;
    image[r][c] = color;
    fill(image, rows, cols, r + 1, c, old, color);
    fill(image, rows, cols, r - 1, c, old, color);
    fill(image, rows, cols, r, c + 1, old, color);
    fill(image, rows, cols, r, c - 1, old, color);
}

/* Fills the image in place and returns it. */
int** flood_fill(int** image, int imageSize, int* imageColSize, int sr, int sc, int color,
                 int* returnSize, int** returnColumnSizes) {
    int old = image[sr][sc];
    if (old != color) fill(image, imageSize, imageColSize[0], sr, sc, old, color);
    *returnSize = imageSize;
    *returnColumnSizes = malloc(imageSize * sizeof(int));
    for (int i = 0; i < imageSize; i++) (*returnColumnSizes)[i] = imageColSize[i];
    return image;
}
"""

C[("11-graphs", "Does a Path Exist?")] = r"""
#include <stdbool.h>
#include <stdlib.h>

static int find(int* parent, int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

bool valid_path(int n, int** edges, int edgesSize, int* edgesColSize, int source, int destination) {
    int* parent = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) parent[i] = i;
    for (int i = 0; i < edgesSize; i++) parent[find(parent, edges[i][0])] = find(parent, edges[i][1]);
    bool ok = find(parent, source) == find(parent, destination);
    free(parent);
    return ok;
}
"""

C[("11-graphs", "Number of Islands")] = r"""
#include <stdlib.h>

int num_islands(char** grid, int gridSize, int* gridColSize) {
    int rows = gridSize, cols = gridColSize[0], count = 0;
    int* queue = malloc(rows * cols * sizeof(int));
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] != '1') continue;
            count++;                                    /* new island: sink all of it with BFS */
            int head = 0, tail = 0;
            grid[r][c] = '0';
            queue[tail++] = r * cols + c;
            while (head < tail) {
                int cell = queue[head++], cr = cell / cols, cc = cell % cols;
                for (int d = 0; d < 4; d++) {
                    int nr = cr + dr[d], nc = cc + dc[d];
                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == '1') {
                        grid[nr][nc] = '0';
                        queue[tail++] = nr * cols + nc;
                    }
                }
            }
        }
    free(queue);
    return count;
}
"""

C[("11-graphs", "Course Schedule")] = r"""
#include <stdlib.h>

/* Kahn's algorithm with compressed adjacency lists. Returns an empty array if there's a cycle. */
int* find_order(int n, int** prerequisites, int prerequisitesSize, int* prerequisitesColSize, int* returnSize) {
    int m = prerequisitesSize;
    int* indeg = calloc(n, sizeof(int));
    int* start = calloc(n + 1, sizeof(int));
    int* adj = malloc((m ? m : 1) * sizeof(int));
    int* fill = calloc(n, sizeof(int));
    for (int i = 0; i < m; i++) { indeg[prerequisites[i][0]]++; start[prerequisites[i][1] + 1]++; }
    for (int i = 0; i < n; i++) start[i + 1] += start[i];
    for (int i = 0; i < m; i++) { int b = prerequisites[i][1]; adj[start[b] + fill[b]++] = prerequisites[i][0]; }
    int* order = malloc(n * sizeof(int));                        /* doubles as the queue */
    int head = 0, tail = 0;
    for (int c = 0; c < n; c++) if (indeg[c] == 0) order[tail++] = c;
    while (head < tail) {
        int c = order[head++];
        for (int i = start[c]; i < start[c + 1]; i++)
            if (--indeg[adj[i]] == 0) order[tail++] = adj[i];
    }
    free(indeg); free(start); free(adj); free(fill);
    *returnSize = tail == n ? n : 0;
    return order;
}
"""

C[("11-graphs", "Network Delay Time")] = r"""
#include <limits.h>
#include <stdlib.h>

/* O(n^2) Dijkstra on an adjacency matrix: simple and fine for n <= 100. */
int network_delay_time(int** times, int timesSize, int* timesColSize, int n, int k) {
    int* w = malloc((n + 1) * (n + 1) * sizeof(int));
    int* dist = malloc((n + 1) * sizeof(int));
    int* done = calloc(n + 1, sizeof(int));
    for (int i = 0; i <= n; i++) { dist[i] = INT_MAX; for (int j = 0; j <= n; j++) w[i * (n + 1) + j] = -1; }
    for (int i = 0; i < timesSize; i++) w[times[i][0] * (n + 1) + times[i][1]] = times[i][2];
    dist[k] = 0;
    int worst = 0;
    for (int step = 0; step < n; step++) {
        int u = -1;
        for (int i = 1; i <= n; i++)
            if (!done[i] && dist[i] != INT_MAX && (u == -1 || dist[i] < dist[u])) u = i;
        if (u == -1) { worst = -1; break; }               /* some node is unreachable */
        done[u] = 1;
        if (dist[u] > worst) worst = dist[u];
        for (int v = 1; v <= n; v++) {
            int wt = w[u * (n + 1) + v];
            if (wt >= 0 && dist[u] + wt < dist[v]) dist[v] = dist[u] + wt;
        }
    }
    free(w); free(dist); free(done);
    return worst;
}
"""

C[("11-graphs", "Redundant Connection")] = r"""
#include <stdlib.h>

static int find(int* parent, int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

int* find_redundant_connection(int** edges, int edgesSize, int* edgesColSize, int* returnSize) {
    int* parent = malloc((edgesSize + 1) * sizeof(int));
    for (int i = 0; i <= edgesSize; i++) parent[i] = i;
    int* answer = malloc(2 * sizeof(int));
    *returnSize = 0;
    for (int i = 0; i < edgesSize; i++) {
        int ru = find(parent, edges[i][0]), rv = find(parent, edges[i][1]);
        if (ru == rv) {                                    /* already connected: this edge closes the cycle */
            answer[0] = edges[i][0];
            answer[1] = edges[i][1];
            *returnSize = 2;
            break;
        }
        parent[ru] = rv;
    }
    free(parent);
    return answer;
}
"""

C[("11-graphs", "Swim in Rising Water")] = r"""
#include <stdlib.h>

/* Binary search on the time t, checking each t with a flood fill. */
static int reachable(int** grid, int n, int t, char* seen, int* stack) {
    if (grid[0][0] > t) return 0;
    int top = 0;
    for (int i = 0; i < n * n; i++) seen[i] = 0;
    seen[0] = 1;
    stack[top++] = 0;
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (top) {
        int cell = stack[--top], r = cell / n, c = cell % n;
        if (cell == n * n - 1) return 1;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && !seen[nr * n + nc] && grid[nr][nc] <= t) {
                seen[nr * n + nc] = 1;
                stack[top++] = nr * n + nc;
            }
        }
    }
    return 0;
}

int swim_in_water(int** grid, int gridSize, int* gridColSize) {
    int n = gridSize;
    char* seen = malloc(n * n);
    int* stack = malloc(n * n * sizeof(int));
    int lo = 0, hi = n * n - 1;                       /* elevations are 0 .. n*n-1 */
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (reachable(grid, n, mid, seen, stack)) hi = mid;
        else lo = mid + 1;
    }
    free(seen);
    free(stack);
    return lo;
}
"""

C[("12-dynamic-programming", "Pascal's Triangle")] = r"""
#include <stdlib.h>

int** generate(int n, int* returnSize, int** returnColumnSizes) {
    int** rows = malloc(n * sizeof(int*));
    *returnColumnSizes = malloc(n * sizeof(int));
    for (int r = 0; r < n; r++) {
        rows[r] = malloc((r + 1) * sizeof(int));
        (*returnColumnSizes)[r] = r + 1;
        rows[r][0] = rows[r][r] = 1;
        for (int j = 1; j < r; j++) rows[r][j] = rows[r - 1][j - 1] + rows[r - 1][j];
    }
    *returnSize = n;
    return rows;
}
"""

C[("12-dynamic-programming", "Counting Bits")] = r"""
#include <stdlib.h>

int* count_bits(int n, int* returnSize) {
    int* bits = malloc((n + 1) * sizeof(int));
    bits[0] = 0;
    for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
    *returnSize = n + 1;
    return bits;
}
"""

C[("13-greedy-backtracking", "Merge Intervals")] = r"""
#include <stdlib.h>

static int by_start(const void* a, const void* b) {
    const int *x = *(int* const*)a, *y = *(int* const*)b;
    return (x[0] > y[0]) - (x[0] < y[0]);
}

int** merge(int** intervals, int intervalsSize, int* intervalsColSize, int* returnSize, int** returnColumnSizes) {
    qsort(intervals, intervalsSize, sizeof(int*), by_start);
    int** out = malloc(intervalsSize * sizeof(int*));
    *returnColumnSizes = malloc(intervalsSize * sizeof(int));
    int k = 0;
    for (int i = 0; i < intervalsSize; i++) {
        if (k > 0 && intervals[i][0] <= out[k - 1][1]) {
            if (intervals[i][1] > out[k - 1][1]) out[k - 1][1] = intervals[i][1];
        } else {
            out[k] = malloc(2 * sizeof(int));
            out[k][0] = intervals[i][0];
            out[k][1] = intervals[i][1];
            (*returnColumnSizes)[k++] = 2;
        }
    }
    *returnSize = k;
    return out;
}
"""

C[("13-greedy-backtracking", "Permutations Without Duplicates")] = r"""
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

typedef struct { int** rows; int count, cap, n; } Result;

static int cmp(const void* a, const void* b) {
    int x = *(const int*)a, y = *(const int*)b;
    return (x > y) - (x < y);
}

static void backtrack(int* nums, int n, int* current, int depth, bool* used, Result* res) {
    if (depth == n) {
        if (res->count == res->cap) { res->cap *= 2; res->rows = realloc(res->rows, res->cap * sizeof(int*)); }
        res->rows[res->count] = malloc(n * sizeof(int));
        memcpy(res->rows[res->count++], current, n * sizeof(int));
        return;
    }
    for (int i = 0; i < n; i++) {
        if (used[i] || (i > 0 && nums[i] == nums[i - 1] && !used[i - 1])) continue;   /* skip duplicates */
        used[i] = true;
        current[depth] = nums[i];
        backtrack(nums, n, current, depth + 1, used, res);
        used[i] = false;
    }
}

int** permute_unique(int* nums, int numsSize, int* returnSize, int** returnColumnSizes) {
    qsort(nums, numsSize, sizeof(int), cmp);
    Result res = {malloc(16 * sizeof(int*)), 0, 16, numsSize};
    int current[16];
    bool used[16] = {false};
    backtrack(nums, numsSize, current, 0, used, &res);
    *returnSize = res.count;
    *returnColumnSizes = malloc((res.count ? res.count : 1) * sizeof(int));
    for (int i = 0; i < res.count; i++) (*returnColumnSizes)[i] = numsSize;
    return res.rows;
}
"""

C[("13-greedy-backtracking", "Combination Sum")] = r"""
#include <stdlib.h>
#include <string.h>

typedef struct { int** rows; int* cols; int count, cap; } Result;

static int cmp(const void* a, const void* b) {
    int x = *(const int*)a, y = *(const int*)b;
    return (x > y) - (x < y);
}

static void backtrack(int* c, int n, int start, int remaining, int* cur, int depth, Result* res) {
    if (remaining == 0) {
        if (res->count == res->cap) {
            res->cap *= 2;
            res->rows = realloc(res->rows, res->cap * sizeof(int*));
            res->cols = realloc(res->cols, res->cap * sizeof(int));
        }
        res->rows[res->count] = malloc((depth ? depth : 1) * sizeof(int));
        memcpy(res->rows[res->count], cur, depth * sizeof(int));
        res->cols[res->count++] = depth;
        return;
    }
    for (int i = start; i < n && c[i] <= remaining; i++) {   /* sorted: stop once too big */
        cur[depth] = c[i];
        backtrack(c, n, i, remaining - c[i], cur, depth + 1, res);   /* i, not i + 1: reuse allowed */
    }
}

int** combination_sum(int* candidates, int candidatesSize, int target, int* returnSize, int** returnColumnSizes) {
    qsort(candidates, candidatesSize, sizeof(int), cmp);
    Result res = {malloc(16 * sizeof(int*)), malloc(16 * sizeof(int)), 0, 16};
    int cur[512];
    backtrack(candidates, candidatesSize, 0, target, cur, 0, &res);
    *returnSize = res.count;
    *returnColumnSizes = res.cols;
    return res.rows;
}
"""

C[("13-greedy-backtracking", "Sudoku Solver")] = r"""
#include <stdbool.h>

static int rows[9], cols[9], boxes[9];       /* bit d set = digit d already used */

static int popcount(int x) { int n = 0; for (; x; x &= x - 1) n++; return n; }

static bool solve(char** board) {
    int best_r = -1, best_c = -1, best_count = 10, best_free = 0;
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++) {
            if (board[r][c] != '.') continue;
            int free_digits = ~(rows[r] | cols[c] | boxes[r / 3 * 3 + c / 3]) & 0x3FE;   /* bits 1..9 */
            int count = popcount(free_digits);
            if (count < best_count) { best_count = count; best_r = r; best_c = c; best_free = free_digits; }
        }
    if (best_r < 0) return true;                       /* no empty cells left */
    int b = best_r / 3 * 3 + best_c / 3;
    for (int d = 1; d <= 9; d++) {
        if (!(best_free >> d & 1)) continue;
        int bit = 1 << d;
        rows[best_r] |= bit; cols[best_c] |= bit; boxes[b] |= bit; board[best_r][best_c] = '0' + d;
        if (solve(board)) return true;
        rows[best_r] ^= bit; cols[best_c] ^= bit; boxes[b] ^= bit; board[best_r][best_c] = '.';
    }
    return false;
}

void solve_sudoku(char** board, int boardSize, int* boardColSize) {
    for (int i = 0; i < 9; i++) rows[i] = cols[i] = boxes[i] = 0;
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++)
            if (board[r][c] != '.') {
                int bit = 1 << (board[r][c] - '0');
                rows[r] |= bit; cols[c] |= bit; boxes[r / 3 * 3 + c / 3] |= bit;
            }
    solve(board);
}
"""

C[("14-interview-prep", "Squares of a Sorted Array")] = r"""
#include <stdlib.h>

int* sorted_squares(int* nums, int numsSize, int* returnSize) {
    int* out = malloc(numsSize * sizeof(int));
    int lo = 0, hi = numsSize - 1;
    for (int k = numsSize - 1; k >= 0; k--) {
        if (abs(nums[lo]) > abs(nums[hi])) { out[k] = nums[lo] * nums[lo]; lo++; }
        else { out[k] = nums[hi] * nums[hi]; hi--; }
    }
    *returnSize = numsSize;
    return out;
}
"""

C[("14-interview-prep", "Find the Duplicate Number")] = r"""
int find_duplicate(int* nums, int numsSize) {
    int slow = nums[0], fast = nums[0];
    do {                                  /* phase 1: meet inside the cycle */
        slow = nums[slow];
        fast = nums[nums[fast]];
    } while (slow != fast);
    slow = nums[0];                       /* phase 2: meet at the cycle's entrance */
    while (slow != fast) { slow = nums[slow]; fast = nums[fast]; }
    return slow;
}
"""

C[("14-interview-prep", "Minimum Arrows to Burst Balloons")] = r"""
#include <stdlib.h>

static int by_end(const void* a, const void* b) {
    const int *x = *(int* const*)a, *y = *(int* const*)b;
    return (x[1] > y[1]) - (x[1] < y[1]);          /* no subtraction: avoids overflow */
}

int find_min_arrow_shots(int** points, int pointsSize, int* pointsColSize) {
    if (pointsSize == 0) return 0;
    qsort(points, pointsSize, sizeof(int*), by_end);
    int arrows = 1;
    long long last = points[0][1];
    for (int i = 1; i < pointsSize; i++)
        if (points[i][0] > last) { arrows++; last = points[i][1]; }
    return arrows;
}
"""

C[("14-interview-prep", "Range Sums with Updates")] = r"""
#include <stdlib.h>

typedef struct { int n; long long* tree; int* nums; } NumArray;   /* a Fenwick tree */

void numArrayUpdate(NumArray* a, int i, int value) {
    long long delta = value - a->nums[i];
    a->nums[i] = value;
    for (i++; i <= a->n; i += i & -i) a->tree[i] += delta;
}

static long long prefix(const NumArray* a, int i) {   /* sum of nums[0..i-1] */
    long long total = 0;
    for (; i > 0; i -= i & -i) total += a->tree[i];
    return total;
}

long long numArraySumRange(NumArray* a, int left, int right) { return prefix(a, right + 1) - prefix(a, left); }

NumArray* numArrayCreate(int* nums, int numsSize) {
    NumArray* a = malloc(sizeof(NumArray));
    a->n = numsSize;
    a->tree = calloc(numsSize + 1, sizeof(long long));
    a->nums = calloc(numsSize ? numsSize : 1, sizeof(int));
    for (int i = 0; i < numsSize; i++) numArrayUpdate(a, i, nums[i]);
    return a;
}

void numArrayFree(NumArray* a) {
    free(a->tree);
    free(a->nums);
    free(a);
}
"""

C[("14-interview-prep", "Count of Smaller Numbers After Self")] = r"""
#include <stdlib.h>

static int cmp(const void* a, const void* b) {
    int x = *(const int*)a, y = *(const int*)b;
    return (x > y) - (x < y);
}

static int rank_of(const int* sorted, int m, int x) {   /* 1-based rank by binary search */
    int lo = 0, hi = m;
    while (lo < hi) { int mid = (lo + hi) / 2; if (sorted[mid] < x) lo = mid + 1; else hi = mid; }
    return lo + 1;
}

int* count_smaller(int* nums, int numsSize, int* returnSize) {
    int n = numsSize, m = 0;
    int* sorted = malloc((n ? n : 1) * sizeof(int));
    for (int i = 0; i < n; i++) sorted[i] = nums[i];
    qsort(sorted, n, sizeof(int), cmp);
    for (int i = 0; i < n; i++) if (i == 0 || sorted[i] != sorted[i - 1]) sorted[m++] = sorted[i];
    int* tree = calloc(m + 1, sizeof(int));
    int* out = malloc((n ? n : 1) * sizeof(int));
    for (int i = n - 1; i >= 0; i--) {
        int r = rank_of(sorted, m, nums[i]), smaller = 0;
        for (int j = r - 1; j > 0; j -= j & -j) smaller += tree[j];   /* Fenwick prefix sum */
        out[i] = smaller;
        for (int j = r; j <= m; j += j & -j) tree[j]++;
    }
    free(sorted);
    free(tree);
    *returnSize = n;
    return out;
}
"""


def main():
    done = set()
    for path in sorted(ROOT.glob("*/*problems.md")):
        text = path.read_text()
        edits = []
        for title, start, end in problem_blocks(text):
            key = (path.parent.name, title)
            if key not in C:
                continue
            body = text[start:end]
            sol = re.search(r":::solution.*?:::code\n", body, re.S)
            m = re.compile(r"^```c\n.*?^```", re.S | re.M).search(body, sol.end())
            body = body[: m.start()] + "```c\n" + C[key].strip() + "\n```" + body[m.end():]
            edits.append((start, end, body))
            done.add(key)
        for start, end, body in reversed(edits):
            text = text[:start] + body + text[end:]
        path.write_text(text)
    missing = set(C) - done
    print(f"replaced {len(done)} C solutions" + (f"; not found: {missing}" if missing else ""))


if __name__ == "__main__":
    main()

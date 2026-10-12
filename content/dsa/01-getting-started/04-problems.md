---
title: Problem Set: Warm-Up
minutes: 60
---

Time to practise the six-step method. Each problem has a **playground with tests**: pick your language from its tabs (Python, JavaScript, C, C++ or Java), write your solution, press Run, and aim for all ✅. Python and JavaScript run in your browser; C, C++ and Java are compiled on our server, so you need to be signed in.

- Read the problem, then do steps 1–4 on paper before coding.
- Open the **hint** only after a real attempt, and the **solution** only after trying again.
- Tick **I solved it** when you can solve it from scratch without help.

:::easy Running Sum
*Like LeetCode 1480.*

Given an array `nums`, return a new array where element `i` is the sum of `nums[0]` through `nums[i]`.

**Example:** `[1, 2, 3, 4]` → `[1, 3, 6, 10]`

**Constraints:** $1 \le n \le 1000$, values between $-10^6$ and $10^6$.

```playground Running Sum
def running_sum(nums):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([1, 2, 3, 4], [1, 3, 6, 10]),
    ([1, 1, 1, 1, 1], [1, 2, 3, 4, 5]),
    ([3, -1, 2], [3, 2, 4]),
    ([5], [5]),
]
for nums, want in tests:
    got = running_sum(list(nums))
    print("✅" if got == want else "❌", f"running_sum({nums}) = {got}, expected {want}")
```



```judge
{"py":"running_sum","params":[["nums","int[]"]],"returns":"int[]","cases":[{"args":[[1,2,3,4]],"expected":"[1,3,6,10]","label":"nums=[1,2,3,4]"},{"args":[[1,1,1,1,1]],"expected":"[1,2,3,4,5]","label":"nums=[1,1,1,1,1]"},{"args":[[3,-1,2]],"expected":"[3,2,4]","label":"nums=[3,-1,2]"},{"args":[[5]],"expected":"[5]","label":"nums=[5]"},{"args":[[-725,165,735,643,564,-871,-478,-759,14,558,-80,-33,334,-223,615,-571,-808,-1,-942,829,711,-202,-114,244,561,571,-996,425,-88,-455,477,642,-532,210,935,-791,846,-350,-938,-955,-948,330,108,-982,923,804,-220,405,-557,984,-136,486,-941,80,-546,564,-104,923,15,132,-523,-293,-528,386,-552,558,-59,950,-407,897,-956,-148,715,876,139,888,315,-796,-620,288,482,761,-393,-753,521,-319,834,477,993,456,25,917,980,-136,39,699,864,372,-612,-379,-419,203,993,807,22,733,926,34,-195,206,747,-930,-17,-503,523,633,-173,-152,361,-646,-249,123,807,439,588,381,511,-233,-823,-102,359,41,-779,594,-665,66,720,-195,-242,2,500,-940,-39,-911,-369,440,737,259,214,184,-194,325,-652,-655,28,-536,-975,578,-592,105,884,761,122,-525,-172,52,-296,950,735,183,-277,-60,863,-449,350,122,247,960,493,-989,-215,604,755,680,955,814,921,516,49,657,-736,62,592,149,-580,-128,945,-886,-15,781,-254,167,135,-591,927,33,-154,-7,665,-270,-152,-292,-997,102,106,276,610,254,-322,-62,228,-943,647,-530,301,-638,127,196,-630,763,-813,635,128,632,743,672,906,-478,-934,723,932,378,-856,-830,777,-966,-73,-971,544,547,-425,-489,-450,-776,632,279,-622,-295,-406,-858,-658,-674,-478,80,949,-656,344,-442,327,457,-397,-69,438,-341,16,-30,-767,-952,-362,-209,-297,-138,630,-615,-471,-778,-481,842,495,44,1000,-572,977,240,-116,673,997,-958,-539,-964,-187,-701,-928,472,965,-672,-88,443,36,388,-127,115,704,-549,1000,998,291,633,423,57,-77,-543,72,328,-938,-192,382,179,645,-343,351,292,-127,-880,510,-389,-743,982,-566,793,-903,-373,-856,758,-844,-365,878,923,-390,523,-676,-148,156,-484,-733,-983,148,799,741,-923,209,678,-555,970,844,167,-57,-649,695,777,781,994,597,441,275,42,-924,-226,-590,-290,-798,-579,174,380,836,-114,211,-603,8,-787,920,363,-202,-394,32,23,-965,-334,253,785,-177,842,-424,-963,-679,-589,756,-329,661,153,602,-724,-306,-121,-564,-455,381,-803,715,-224,909,121,-296,872,807,715,407,94,-8,572,90,-520,-867,485,-918,-827,-728,-653,-659,865,102,-564,-452,554,-320,229,36,722,-478,-247,-307,-304,-767,-404,-519,776,933,236,596,954,464,817,1,-723,187,128,577,-787,-344,-920,-168,-851,-222,773,614,-699,696,-744,-302,-766,259,203,601,896,-226,-844,168,126,-542,159,-833,950,-454,-253,824,-395,155,94,894,-766]],"expected":"[-725,-560,175,818,1382,511,33,-726,-712,-154,-234,-267,67,-156,459,-112,-920,-921,-1863,-1034,-323,-525,-639,-395,166,737,-259,166,78,-377,100,742,210,420,1355,564,1410,1060,122,-833,-1781,-1451,-1343,-2325,-1402,-598,-818,-413,-970,14,-122,364,-577,-497,-1043,-479,-583,340,355,487,-36,-329,-857,-471,-1023,-465,-524,426,19,916,-40,-188,527,1403,1542,2430,2745,1949,1329,1617,2099,2860,2467,1714,2235,1916,2750,3227,4220,4676,4701,5618,6598,6462,6501,7200,8064,8436,7824,7445,7026,7229,8222,9029,9051,9784,10710,10744,10549,10755,11502,10572,10555,10052,10575,11208,11035,10883,11244,10598,10349,10472,11279,11718,12306,12687,13198,12965,12142,12040,12399,12440,11661,12255,11590,11656,12376,12181,11939,11941,12441,11501,11462,10551,10182,10622,11359,11618,11832,12016,11822,12147,11495,10840,10868,10332,9357,9935,9343,9448,10332,11093,11215,10690,10518,10570,10274,11224,11959,12142,11865,11805,12668,12219,12569,12691,12938,13898,14391,13402,13187,13791,14546,15226,16181,16995,17916,18432,18481,19138,18402,18464,19056,19205,18625,18497,19442,18556,18541,19322,19068,19235,19370,18779,19706,19739,19585,19578,20243,19973,19821,19529,18532,18634,18740,19016,19626,19880,19558,19496,19724,18781,19428,18898,19199,18561,18688,18884,18254,19017,18204,18839,18967,19599,20342,21014,21920,21442,20508,21231,22163,22541,21685,20855,21632,20666,20593,19622,20166,20713,20288,19799,19349,18573,19205,19484,18862,18567,18161,17303,16645,15971,15493,15573,16522,15866,16210,15768,16095,16552,16155,16086,16524,16183,16199,16169,15402,14450,14088,13879,13582,13444,14074,13459,12988,12210,11729,12571,13066,13110,14110,13538,14515,14755,14639,15312,16309,15351,14812,13848,13661,12960,12032,12504,13469,12797,12709,13152,13188,13576,13449,13564,14268,13719,14719,15717,16008,16641,17064,17121,17044,16501,16573,16901,15963,15771,16153,16332,16977,16634,16985,17277,17150,16270,16780,16391,15648,16630,16064,16857,15954,15581,14725,15483,14639,14274,15152,16075,15685,16208,15532,15384,15540,15056,14323,13340,13488,14287,15028,14105,14314,14992,14437,15407,16251,16418,16361,15712,16407,17184,17965,18959,19556,19997,20272,20314,19390,19164,18574,18284,17486,16907,17081,17461,18297,18183,18394,17791,17799,17012,17932,18295,18093,17699,17731,17754,16789,16455,16708,17493,17316,18158,17734,16771,16092,15503,16259,15930,16591,16744,17346,16622,16316,16195,15631,15176,15557,14754,15469,15245,16154,16275,15979,16851,17658,18373,18780,18874,18866,19438,19528,19008,18141,18626,17708,16881,16153,15500,14841,15706,15808,15244,14792,15346,15026,15255,15291,16013,15535,15288,14981,14677,13910,13506,12987,13763,14696,14932,15528,16482,16946,17763,17764,17041,17228,17356,17933,17146,16802,15882,15714,14863,14641,15414,16028,15329,16025,15281,14979,14213,14472,14675,15276,16172,15946,15102,15270,15396,14854,15013,14180,15130,14676,14423,15247,14852,15007,15101,15995,15229]","label":"nums=[-725,165,735,643,564,-871,-478,-759,14,558,-80…"}]}
```
- [ ] I solved it

:::hint
Each answer is the previous answer plus one new number. Keep a running total as you loop.
:::

:::solution
Keep a running `total`, add each number to it, and record the total after each step. One pass: **time** $O(n)$, **space** $O(n)$ for the output.

:::code
```python
def running_sum(nums):
    result, total = [], 0
    for x in nums:
        total += x
        result.append(total)
    return result
```
```c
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
```
```cpp
#include <vector>
using namespace std;

vector<int> runningSum(const vector<int>& nums) {
    vector<int> result;
    int total = 0;
    for (int x : nums) {
        total += x;
        result.push_back(total);
    }
    return result;
}
```
```java
class Solution {
    static int[] runningSum(int[] nums) {
        int[] result = new int[nums.length];
        int total = 0;
        for (int i = 0; i < nums.length; i++) {
            total += nums[i];
            result[i] = total;
        }
        return result;
    }
}
```
```javascript
function runningSum(nums) {
  const result = [];
  let total = 0;
  for (const x of nums) {
    total += x;
    result.push(total);
  }
  return result;
}
```
:::
:::
:::

:::easy FizzBuzz
*Like LeetCode 412.*

Return a list of strings for the numbers 1 to `n`. For multiples of 3 use `"Fizz"`, for multiples of 5 use `"Buzz"`, for multiples of both use `"FizzBuzz"`, and otherwise the number itself as a string.

**Example:** `n = 5` → `["1", "2", "Fizz", "4", "Buzz"]`

```playground FizzBuzz
def fizz_buzz(n):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    (3, ["1", "2", "Fizz"]),
    (5, ["1", "2", "Fizz", "4", "Buzz"]),
    (15, ["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"]),
    (1, ["1"]),
]
for n, want in tests:
    got = fizz_buzz(n)
    print("✅" if got == want else "❌", f"fizz_buzz({n}) = {got}")
```



```judge
{"py":"fizz_buzz","params":[["n","int"]],"returns":"string[]","cases":[{"args":[3],"expected":"[\"1\",\"2\",\"Fizz\"]","label":"n=3"},{"args":[5],"expected":"[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\"]","label":"n=5"},{"args":[15],"expected":"[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\",\"Fizz\",\"7\",\"8\",\"Fizz\",\"Buzz\",\"11\",\"Fizz\",\"13\",\"14\",\"FizzBuzz\"]","label":"n=15"},{"args":[1],"expected":"[\"1\"]","label":"n=1"},{"args":[31],"expected":"[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\",\"Fizz\",\"7\",\"8\",\"Fizz\",\"Buzz\",\"11\",\"Fizz\",\"13\",\"14\",\"FizzBuzz\",\"16\",\"17\",\"Fizz\",\"19\",\"Buzz\",\"Fizz\",\"22\",\"23\",\"Fizz\",\"Buzz\",\"26\",\"Fizz\",\"28\",\"29\",\"FizzBuzz\",\"31\"]","label":"n=31"}]}
```
- [ ] I solved it

:::hint
Check "divisible by both" **first**. If you check 3 first, 15 will become "Fizz".
:::

:::solution
Test divisibility by 15 (both) before 3 and 5. **Time** $O(n)$.

:::code
```python
def fizz_buzz(n):
    out = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            out.append("FizzBuzz")
        elif i % 3 == 0:
            out.append("Fizz")
        elif i % 5 == 0:
            out.append("Buzz")
        else:
            out.append(str(i))
    return out
```
```c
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
```
```cpp
#include <string>
#include <vector>
using namespace std;

vector<string> fizzBuzz(int n) {
    vector<string> out;
    for (int i = 1; i <= n; i++) {
        if (i % 15 == 0) out.push_back("FizzBuzz");
        else if (i % 3 == 0) out.push_back("Fizz");
        else if (i % 5 == 0) out.push_back("Buzz");
        else out.push_back(to_string(i));
    }
    return out;
}
```
```java
import java.util.*;

class Solution {
    static List<String> fizzBuzz(int n) {
        List<String> out = new ArrayList<>();
        for (int i = 1; i <= n; i++) {
            if (i % 15 == 0) out.add("FizzBuzz");
            else if (i % 3 == 0) out.add("Fizz");
            else if (i % 5 == 0) out.add("Buzz");
            else out.add(String.valueOf(i));
        }
        return out;
    }
}
```
```javascript
function fizzBuzz(n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) out.push("FizzBuzz");
    else if (i % 3 === 0) out.push("Fizz");
    else if (i % 5 === 0) out.push("Buzz");
    else out.push(String(i));
  }
  return out;
}
```
:::
:::
:::

:::medium Product of Array Except Self
*Like LeetCode 238.*

Given `nums`, return an array `answer` where `answer[i]` is the product of every element **except** `nums[i]`. Do it in $O(n)$ time and **without using division**.

**Example:** `[1, 2, 3, 4]` → `[24, 12, 8, 6]`

**Constraints:** $2 \le n \le 10^5$. The product of any prefix or suffix fits in a 32-bit integer.

```playground Product of Array Except Self
def product_except_self(nums):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([1, 2, 3, 4], [24, 12, 8, 6]),
    ([-1, 1, 0, -3, 3], [0, 0, 9, 0, 0]),
    ([2, 3], [3, 2]),
    ([0, 0], [0, 0]),
]
for nums, want in tests:
    got = product_except_self(list(nums))
    print("✅" if got == want else "❌", f"product_except_self({nums}) = {got}, expected {want}")
```



```judge
{"py":"product_except_self","params":[["nums","int[]"]],"returns":"int[]","cases":[{"args":[[1,2,3,4]],"expected":"[24,12,8,6]","label":"nums=[1,2,3,4]"},{"args":[[-1,1,0,-3,3]],"expected":"[0,0,9,0,0]","label":"nums=[-1,1,0,-3,3]"},{"args":[[2,3]],"expected":"[3,2]","label":"nums=[2,3]"},{"args":[[0,0]],"expected":"[0,0]","label":"nums=[0,0]"},{"args":[[2,3,4,5,6]],"expected":"[360,240,180,144,120]","label":"nums=[2,3,4,5,6]"}]}
```
- [ ] I solved it

:::hint
`answer[i]` = (product of everything **left** of `i`) × (product of everything **right** of `i`). Can you compute all the left products in one pass, and all the right products in another?
:::

:::solution
First pass, left to right: store in `answer[i]` the product of everything before `i`. Second pass, right to left: keep a running product of everything after `i` and multiply it in. No division needed, so zeros are handled naturally. **Time** $O(n)$, **space** $O(1)$ besides the output.

:::code
```python
def product_except_self(nums):
    n = len(nums)
    answer = [1] * n
    left = 1
    for i in range(n):
        answer[i] = left
        left *= nums[i]
    right = 1
    for i in range(n - 1, -1, -1):
        answer[i] *= right
        right *= nums[i]
    return answer
```
```c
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
```
```cpp
#include <vector>
using namespace std;

vector<int> productExceptSelf(const vector<int>& nums) {
    int n = nums.size();
    vector<int> answer(n, 1);
    int left = 1;
    for (int i = 0; i < n; i++) {
        answer[i] = left;
        left *= nums[i];
    }
    int right = 1;
    for (int i = n - 1; i >= 0; i--) {
        answer[i] *= right;
        right *= nums[i];
    }
    return answer;
}
```
```java
class Solution {
    static int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] answer = new int[n];
        int left = 1;
        for (int i = 0; i < n; i++) {
            answer[i] = left;
            left *= nums[i];
        }
        int right = 1;
        for (int i = n - 1; i >= 0; i--) {
            answer[i] *= right;
            right *= nums[i];
        }
        return answer;
    }
}
```
```javascript
function productExceptSelf(nums) {
  const n = nums.length;
  const answer = new Array(n).fill(1);
  let left = 1;
  for (let i = 0; i < n; i++) {
    answer[i] = left;
    left *= nums[i];
  }
  let right = 1;
  for (let i = n - 1; i >= 0; i--) {
    answer[i] *= right;
    right *= nums[i];
  }
  return answer;
}
```
:::
:::
:::

:::medium Rotate Array
*Like LeetCode 189.*

Rotate `nums` to the right by `k` steps, **in place** (change the list itself, don't return a new one). `k` may be larger than the length.

**Example:** `nums = [1, 2, 3, 4, 5, 6, 7], k = 3` → `[5, 6, 7, 1, 2, 3, 4]`

```playground Rotate Array
def rotate(nums, k):
    # Modify nums in place. Write your solution here
    pass

# ---- tests ----
tests = [
    ([1, 2, 3, 4, 5, 6, 7], 3, [5, 6, 7, 1, 2, 3, 4]),
    ([-1, -100, 3, 99], 2, [3, 99, -1, -100]),
    ([1, 2], 5, [2, 1]),
    ([1], 0, [1]),
]
for nums, k, want in tests:
    got = list(nums)
    rotate(got, k)
    print("✅" if got == want else "❌", f"rotate({nums}, {k}) -> {got}, expected {want}")
```



```judge
{"py":"rotate","params":[["nums","int[]"],["k","int"]],"returns":"void","inplace":0,"cases":[{"args":[[1,2,3,4,5,6,7],3],"expected":"[5,6,7,1,2,3,4]","label":"nums=[1,2,3,4,5,6,7], k=3"},{"args":[[-1,-100,3,99],2],"expected":"[3,99,-1,-100]","label":"nums=[-1,-100,3,99], k=2"},{"args":[[1,2],5],"expected":"[2,1]","label":"nums=[1,2], k=5"},{"args":[[1],0],"expected":"[1]","label":"nums=[1], k=0"},{"args":[[1,2,3],3],"expected":"[1,2,3]","label":"nums=[1,2,3], k=3"}]}
```
- [ ] I solved it

:::hint
First, `k = k % n`. Then a neat trick: reverse the **whole** array, then reverse the first `k` elements, then reverse the rest. Try it on paper with `[1..7]` and `k = 3`.
:::

:::solution
Reversing everything puts the last `k` elements at the front, but backwards; reversing each part fixes their order. **Time** $O(n)$, **space** $O(1)$.

:::code
```python
def rotate(nums, k):
    n = len(nums)
    k %= n

    def reverse(lo, hi):
        while lo < hi:
            nums[lo], nums[hi] = nums[hi], nums[lo]
            lo, hi = lo + 1, hi - 1

    reverse(0, n - 1)
    reverse(0, k - 1)
    reverse(k, n - 1)
```
```c
static void reverse(int *a, int lo, int hi) {
    while (lo < hi) {
        int t = a[lo];
        a[lo++] = a[hi];
        a[hi--] = t;
    }
}

void rotate(int *nums, int n, int k) {
    k %= n;
    reverse(nums, 0, n - 1);
    reverse(nums, 0, k - 1);
    reverse(nums, k, n - 1);
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

void rotate(vector<int>& nums, int k) {
    int n = nums.size();
    k %= n;
    reverse(nums.begin(), nums.end());
    reverse(nums.begin(), nums.begin() + k);
    reverse(nums.begin() + k, nums.end());
}
```
```java
class Solution {
    static void rotate(int[] nums, int k) {
        int n = nums.length;
        k %= n;
        reverse(nums, 0, n - 1);
        reverse(nums, 0, k - 1);
        reverse(nums, k, n - 1);
    }

    static void reverse(int[] a, int lo, int hi) {
        while (lo < hi) {
            int t = a[lo];
            a[lo++] = a[hi];
            a[hi--] = t;
        }
    }
}
```
```javascript
function rotate(nums, k) {
  const n = nums.length;
  k %= n;
  const reverse = (lo, hi) => {
    while (lo < hi) {
      [nums[lo], nums[hi]] = [nums[hi], nums[lo]];
      lo++;
      hi--;
    }
  };
  reverse(0, n - 1);
  reverse(0, k - 1);
  reverse(k, n - 1);
}
```
:::
:::
:::

:::hard First Missing Positive
*Like LeetCode 41.*

Given an unsorted array of integers, return the **smallest positive integer** that does not appear in it. You must use $O(n)$ time and $O(1)$ extra space (you may modify the array).

**Examples:** `[1, 2, 0]` → `3`, `[3, 4, -1, 1]` → `2`, `[7, 8, 9, 11, 12]` → `1`

```playground First Missing Positive
def first_missing_positive(nums):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([1, 2, 0], 3),
    ([3, 4, -1, 1], 2),
    ([7, 8, 9, 11, 12], 1),
    ([1], 2),
    ([2, 2, 1, 1], 3),
    ([], 1),
]
for nums, want in tests:
    got = first_missing_positive(list(nums))
    print("✅" if got == want else "❌", f"first_missing_positive({nums}) = {got}, expected {want}")
```



```judge
{"py":"first_missing_positive","params":[["nums","int[]"]],"returns":"int","cases":[{"args":[[1,2,0]],"expected":"3","label":"nums=[1,2,0]"},{"args":[[3,4,-1,1]],"expected":"2","label":"nums=[3,4,-1,1]"},{"args":[[7,8,9,11,12]],"expected":"1","label":"nums=[7,8,9,11,12]"},{"args":[[1]],"expected":"2","label":"nums=[1]"},{"args":[[2,2,1,1]],"expected":"3","label":"nums=[2,2,1,1]"},{"args":[[]],"expected":"1","label":"nums=[]"}]}
```
- [ ] I solved it

:::hint
The answer is always between 1 and `n + 1`. So you only care about values `1..n`, and there are exactly `n` slots in the array. What if value `v` lived at index `v - 1`?
:::

:::solution
Treat the array as its own hash table: swap each value `v` in `1..n` into index `v - 1`, until every slot holds its "own" value or something useless. Then the first index `i` where `nums[i] != i + 1` gives the answer `i + 1`. If all slots are correct, the answer is `n + 1`.

Each swap puts at least one value in its final place, so there are at most `n` swaps in total: **time** $O(n)$, **space** $O(1)$. The check `nums[v - 1] != v` also stops infinite loops on duplicates.

:::code
```python
def first_missing_positive(nums):
    n = len(nums)
    for i in range(n):
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            v = nums[i]
            nums[i], nums[v - 1] = nums[v - 1], nums[i]
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1
    return n + 1
```
```c
int first_missing_positive(int *nums, int n) {
    for (int i = 0; i < n; i++) {
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
            int v = nums[i];
            nums[i] = nums[v - 1];
            nums[v - 1] = v;
        }
    }
    for (int i = 0; i < n; i++)
        if (nums[i] != i + 1) return i + 1;
    return n + 1;
}
```
```cpp
#include <utility>
#include <vector>
using namespace std;

int firstMissingPositive(vector<int>& nums) {
    int n = nums.size();
    for (int i = 0; i < n; i++)
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i])
            swap(nums[i], nums[nums[i] - 1]);
    for (int i = 0; i < n; i++)
        if (nums[i] != i + 1) return i + 1;
    return n + 1;
}
```
```java
class Solution {
    static int firstMissingPositive(int[] nums) {
        int n = nums.length;
        for (int i = 0; i < n; i++) {
            while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
                int v = nums[i];
                nums[i] = nums[v - 1];
                nums[v - 1] = v;
            }
        }
        for (int i = 0; i < n; i++)
            if (nums[i] != i + 1) return i + 1;
        return n + 1;
    }
}
```
```javascript
function firstMissingPositive(nums) {
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const v = nums[i];
      [nums[i], nums[v - 1]] = [nums[v - 1], v];
    }
  }
  for (let i = 0; i < n; i++) if (nums[i] !== i + 1) return i + 1;
  return n + 1;
}
```
:::

:::warning A classic C++ trap
`swap(nums[i], nums[nums[i] - 1])` is safe in C++ because both references are computed before swapping. In Python and JavaScript, the tuple swap `nums[i], nums[nums[i] - 1] = …` assigns `nums[i]` **first**, which changes the index used on the right. That's why the Python and JavaScript versions save `v` first.
:::
:::
:::
